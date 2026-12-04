import { createClient } from 'npm:@supabase/supabase-js@2.49.1';
import Stripe from 'npm:stripe@17.7.0';

const env = (name: string) => Deno.env.get(name) ?? '';
const plans = {
  monthly: { price: 'STRIPE_PREMIUM_MONTHLY_PRICE', amount: 299, interval: 'month', benefit: 'premium' },
  annual: { price: 'STRIPE_PREMIUM_ANNUAL_PRICE', amount: 999, interval: 'year', benefit: 'premium' },
  professional: { price: 'STRIPE_PROFESSIONAL_PRICE', amount: 499, interval: 'month', benefit: 'professional' },
} as const;
type Plan = keyof typeof plans;
const json = (data: unknown, status = 200) => Response.json(data, {status});
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

Deno.serve(async request => {
  if (request.method !== 'POST') return json({error: 'Method unavailable'}, 405);
  const secret = env('STRIPE_SECRET_KEY');
  const signingSecret = env('STRIPE_WEBHOOK_SECRET');
  const returnUrl = env('STRIPE_RETURN_URL');
  if (!secret || !signingSecret || !returnUrl.startsWith('https://')) {
    return json({error: 'Payment configuration required'}, 503);
  }
  const stripe = new Stripe(secret, {httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2});
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: {persistSession: false, autoRefreshToken: false},
  });
  function unwrap<T>(result: {data: T; error: unknown}): T {
    if (result.error) throw result.error;
    return result.data;
  }

  async function verifyPrice(plan: Plan) {
    const expected = plans[plan];
    const id = env(expected.price);
    if (!id) throw Error('Missing Stripe Price ID');
    const price = await stripe.prices.retrieve(id);
    if (!price.active || price.currency !== 'usd' || price.unit_amount !== expected.amount ||
        price.recurring?.interval !== expected.interval || price.recurring.interval_count !== 1) {
      throw Error('Unexpected Stripe Price configuration');
    }
    return price;
  }

  const signature = request.headers.get('stripe-signature');
  if (signature) {
    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(await request.text(), signature, signingSecret,
        undefined, Stripe.createSubtleCryptoProvider());
    } catch {
      return json({error: 'Invalid webhook signature'}, 400);
    }
    try {
      if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated' ||
          event.type === 'customer.subscription.deleted') {
        const snapshot = event.data.object;
        const subscription = await stripe.subscriptions.retrieve(snapshot.id);
        const plan = subscription.metadata.marketplace_plan as Plan;
        const user = subscription.metadata.marketplace_user;
        if (Object.hasOwn(plans, plan) && uuid.test(user ?? '')) {
          const expected = plans[plan];
          const item = subscription.items.data[0];
          const valid = subscription.items.data.length === 1 && item?.quantity === 1 &&
            item.price.id === env(expected.price) && item.price.currency === 'usd' &&
            item.price.unit_amount === expected.amount && item.price.recurring?.interval === expected.interval &&
            ['active', 'trialing'].includes(subscription.status);
          unwrap(await db.rpc('marketplace_sync_subscription', {
            source: subscription.id, member: user, membership: expected.benefit,
            expiry: new Date(valid ? subscription.current_period_end * 1000 : 0).toISOString(),
            observed: event.created,
          }));
        }
      } else if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.expired') {
        const session = event.data.object;
        const orderId = session.metadata?.marketplace_order;
        if (orderId && uuid.test(orderId) && session.mode === 'payment') {
          const order = unwrap(await db.from('marketplace_orders').select('*').eq('id', orderId).single());
          if (session.client_reference_id !== order.buyer_id || session.currency !== 'usd' ||
              session.amount_total !== order.amount_cents || (order.checkout_id && order.checkout_id !== session.id)) {
            throw Error('Unexpected order checkout session');
          }
          if (event.type === 'checkout.session.expired') {
            unwrap(await db.from('marketplace_orders').update({status: 'expired', checkout_id: session.id})
              .eq('id', orderId).eq('status', 'pending'));
          } else if (session.payment_status === 'paid' && typeof session.payment_intent === 'string') {
            unwrap(await db.rpc('marketplace_settle_order', {
              order_id: orderId, session_id: session.id, intent_id: session.payment_intent,
            }));
          }
        }
      } else if (event.type === 'charge.refunded') {
        const charge = event.data.object;
        if (charge.refunded && typeof charge.payment_intent === 'string') {
          unwrap(await db.from('marketplace_orders').update({status: 'refunded'})
            .eq('stripe_payment_intent', charge.payment_intent).eq('status', 'paid'));
        }
      }
      return json({received: true});
    } catch (error) {
      console.error('Stripe event failed', event.id, error instanceof Error ? error.message : 'database error');
      return json({error: 'Webhook processing failed'}, 500);
    }
  }

  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return json({error: 'Authentication required'}, 401);
  const {data: {user}, error: authError} = await db.auth.getUser(token);
  if (authError || !user || !user.email_confirmed_at) return json({error: 'Verified email required'}, 403);
  try {
    const body = await request.json();
    const plan = body.plan as Plan;
    const options = { success_url: returnUrl, cancel_url: returnUrl, client_reference_id: user.id };
    if (body.portal === true) {
      const subscriptions = unwrap(await db.from('marketplace_memberships').select('source_id')
        .eq('user_id', user.id).like('source_id', 'sub_%').order('expires_at', {ascending: false}).limit(1));
      if (!subscriptions?.length) return json({error: 'No paid subscription'}, 404);
      const subscription = await stripe.subscriptions.retrieve(subscriptions[0].source_id);
      const customer = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
      const session = await stripe.billingPortal.sessions.create({customer, return_url: returnUrl});
      return json({url: session.url});
    }
    if (Object.hasOwn(plans, plan)) {
      const expected = plans[plan];
      const active = unwrap(await db.from('marketplace_memberships').select('source_id').eq('user_id', user.id)
        .eq('benefit', expected.benefit).or('expires_at.is.null,expires_at.gt.' + new Date().toISOString()).limit(1));
      if (active?.length) return json({error: 'Membership already active'}, 409);
      const price = await verifyPrice(plan);
      const prior = unwrap(await db.from('marketplace_memberships').select('source_id')
        .eq('user_id', user.id).like('source_id', 'sub_%').limit(1));
      const previous = prior?.length ? await stripe.subscriptions.retrieve(prior[0].source_id) : null;
      const customer = previous
        ? typeof previous.customer === 'string' ? previous.customer : previous.customer.id
        : (await stripe.customers.create({email:user.email, metadata:{marketplace_user:user.id}},
          {idempotencyKey:'marketplace-customer-'+user.id})).id;
      const openSessions = await stripe.checkout.sessions.list({customer, status:'open', limit: 20});
      const open = openSessions.data.find(session =>
        session.mode === 'subscription' && session.metadata?.marketplace_benefit === expected.benefit);
      if (open) {
        if (open.metadata?.marketplace_plan === plan) return json({url: open.url});
        await stripe.checkout.sessions.expire(open.id);
      }
      const session = await stripe.checkout.sessions.create({
        ...options, mode: 'subscription', customer, payment_method_types: ['card'],
        line_items: [{price: price.id, quantity: 1}],
        metadata:{marketplace_benefit:expected.benefit, marketplace_plan:plan},
        subscription_data: {metadata: {marketplace_plan: plan, marketplace_user: user.id}},
      }, {idempotencyKey: 'membership-' + user.id + '-' + plan + '-' + Math.floor(Date.now() / 1800000)});
      return json({url: session.url});
    }
    if (typeof body.listingId !== 'string' || !uuid.test(body.listingId)) {
      return json({error: 'Invalid listing'}, 400);
    }
    const {data: order, error: reserveError} = await db.rpc('marketplace_reserve_order', {
      listing: body.listingId, buyer: user.id,
    });
    if (reserveError || !order) return json({error: 'Seller checkout or listing unavailable'}, 409);
    if (order.checkout_id) {
      const session = await stripe.checkout.sessions.retrieve(order.checkout_id);
      return session.url && session.status === 'open' ? json({url: session.url}) : json({error: 'Checkout closed'}, 409);
    }
    const account = unwrap(await db.from('marketplace_seller_payments').select('stripe_account')
      .eq('seller_id', order.seller_id).single())?.stripe_account;
    if (!account) return json({error: 'Seller checkout unavailable'}, 409);
    const session = await stripe.checkout.sessions.create({
      ...options, mode: 'payment', payment_method_types: ['card'], customer_email: user.email,
      line_items: [{price_data: {currency: 'usd', product_data: {name: order.title},
        unit_amount: order.amount_cents}, quantity: 1}],
      payment_intent_data: {transfer_data: {destination: account}},
      metadata: {marketplace_order: order.id},
    }, {idempotencyKey: 'order-' + order.id});
    unwrap(await db.from('marketplace_orders').update({checkout_id: session.id}).eq('id', order.id));
    return json({url: session.url});
  } catch (error) {
    console.error('Checkout failed', error instanceof Error ? error.message : 'database error');
    return json({error: 'Checkout unavailable'}, 503);
  }
});
