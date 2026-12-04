alter table public.messages add column media_kind text, add column media_path text;
alter table public.messages add constraint messages_media_valid check (
  (media_kind is null and media_path is null) or
  (media_kind is not null and media_path is not null and (
    (media_kind = 'image' and media_path ~ ('^' || conversation_id || '/' || sender_id || '/[a-z0-9-]+[.]jpg$')) or
    (media_kind = 'audio' and media_path ~ ('^' || conversation_id || '/' || sender_id || '/[a-z0-9-]+[.]m4a$'))
  ))
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('Conversation-media', 'Conversation-media', false, 10485760, array['image/jpeg','audio/mp4']);

create policy chat_media_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'Conversation-media'
  and split_part(name, '/', 2) = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 2
  and exists (
    select 1 from public.conversations c
    where c.id::text = split_part(name, '/', 1)
      and (select auth.uid()) in (c.buyer_id, c.seller_id)
  )
);

create policy chat_media_read on storage.objects for select to authenticated using (
  bucket_id = 'Conversation-media'
  and exists (
    select 1 from public.conversations c
    where c.id::text = split_part(name, '/', 1)
      and (select auth.uid()) in (c.buyer_id, c.seller_id)
  )
);

create table public.marketplace_memberships (
  source_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  benefit text not null check (benefit in ('premium','professional')),
  expires_at timestamptz,
  provider_updated_at bigint not null default 0,
  constraint permanent_owner_only check (
    (source_id = 'verified-owner' and benefit = 'premium' and expires_at is null) or
    (source_id like 'sub_%' and expires_at is not null)
  )
);
create index marketplace_memberships_user_benefit_idx on public.marketplace_memberships(user_id, benefit);
alter table public.marketplace_memberships enable row level security;
revoke all on public.marketplace_memberships from anon, authenticated;
grant select on public.marketplace_memberships to authenticated;
grant select, insert, update, delete on public.marketplace_memberships to service_role;
create policy membership_read_self on public.marketplace_memberships for select to authenticated
  using (user_id = (select auth.uid()));

create function public.marketplace_benefits() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'premium', coalesce(bool_or(benefit = 'premium'), false),
    'professional', coalesce(bool_or(benefit = 'professional'), false),
    'owner', coalesce(bool_or(source_id = 'verified-owner'), false)
  )
  from public.marketplace_memberships
  where user_id = (select auth.uid()) and (expires_at is null or expires_at > now())
$$;
revoke execute on function public.marketplace_benefits() from public, anon;
grant execute on function public.marketplace_benefits() to authenticated;

create function mercadousa_private.limit_listing_photos() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  quota integer := 11;
begin
  if tg_op = 'UPDATE' then
    if new.image_urls is not distinct from old.image_urls then return new; end if;
  end if;
  if cardinality(new.image_urls) > quota and (public.marketplace_benefits()->>'premium')::boolean then
    quota := 25;
  end if;
  if cardinality(new.image_urls) > quota then
    raise exception 'Listing photo limit is %', quota using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke execute on function mercadousa_private.limit_listing_photos() from public, anon, authenticated;
create trigger limit_listing_photos before insert or update of image_urls on public.listings
for each row execute function mercadousa_private.limit_listing_photos();

create table public.marketplace_seller_payments (
  seller_id uuid primary key references auth.users(id) on delete cascade,
  stripe_account text not null unique check (stripe_account ~ '^acct_[A-Za-z0-9]+$')
);
alter table public.marketplace_seller_payments enable row level security;
revoke all on public.marketplace_seller_payments from anon, authenticated;
grant select, insert, update, delete on public.marketplace_seller_payments to service_role;

create table public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  buyer_id uuid references auth.users(id) on delete set null,
  seller_id uuid references auth.users(id) on delete set null,
  title text not null,
  amount_cents integer not null check (amount_cents > 0),
  status text not null default 'pending' check (status in ('pending','paid','expired','refunded')),
  checkout_id text unique,
  stripe_payment_intent text unique,
  created_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create unique index marketplace_order_reservation on public.marketplace_orders(listing_id)
  where status in ('pending','paid');
create index marketplace_orders_buyer_idx on public.marketplace_orders(buyer_id);
create index marketplace_orders_seller_idx on public.marketplace_orders(seller_id);
alter table public.marketplace_orders enable row level security;
revoke all on public.marketplace_orders from anon, authenticated;
grant select (id, listing_id, buyer_id, seller_id, title, amount_cents, status, created_at)
  on public.marketplace_orders to authenticated;
grant select, insert, update, delete on public.marketplace_orders to service_role;
create policy orders_participant_read on public.marketplace_orders for select to authenticated
  using ((select auth.uid()) in (buyer_id, seller_id));

create function public.marketplace_reserve_order(listing uuid, buyer uuid) returns public.marketplace_orders
language plpgsql security invoker set search_path = '' as $$
declare
  item public.listings;
  reservation public.marketplace_orders;
begin
  select * into item from public.listings where id = listing for update;
  if item.id is null or item.status <> 'active' or item.seller_id = buyer
     or item.price < 0.50 or item.price > 999999.99 or item.price * 100 <> trunc(item.price * 100) then
    raise exception 'Listing unavailable for checkout';
  end if;
  if not exists (select 1 from public.marketplace_seller_payments where seller_id = item.seller_id) then
    raise exception 'Seller checkout unavailable';
  end if;
  select * into reservation from public.marketplace_orders
  where listing_id = listing and status in ('pending','paid');
  if found then
    if reservation.status = 'pending' and reservation.buyer_id = buyer then return reservation; end if;
    raise exception 'Listing already reserved';
  end if;
  insert into public.marketplace_orders (listing_id, buyer_id, seller_id, title, amount_cents)
  values (item.id, buyer, item.seller_id, item.title, (item.price * 100)::integer)
  returning * into reservation;
  return reservation;
end;
$$;
revoke execute on function public.marketplace_reserve_order(uuid,uuid) from public, anon, authenticated;
grant execute on function public.marketplace_reserve_order(uuid,uuid) to service_role;

create function public.marketplace_sync_subscription(
  source text, member uuid, membership text, expiry timestamptz, observed bigint
) returns void language sql security invoker set search_path = '' as $$
  insert into public.marketplace_memberships(source_id, user_id, benefit, expires_at, provider_updated_at)
  values (source, member, membership, expiry, observed)
  on conflict (source_id) do update set
    expires_at = excluded.expires_at, provider_updated_at = excluded.provider_updated_at
  where public.marketplace_memberships.user_id = excluded.user_id
    and public.marketplace_memberships.benefit = excluded.benefit
    and public.marketplace_memberships.provider_updated_at <= excluded.provider_updated_at;
$$;
revoke execute on function public.marketplace_sync_subscription(text,uuid,text,timestamptz,bigint)
  from public, anon, authenticated;
grant execute on function public.marketplace_sync_subscription(text,uuid,text,timestamptz,bigint) to service_role;

create function mercadousa_private.allow_professional_listing(owner_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.marketplace_memberships
    where user_id = owner_id and benefit = 'professional' and expires_at > now()
  );
$$;
revoke execute on function mercadousa_private.allow_professional_listing(uuid) from public;
grant execute on function mercadousa_private.allow_professional_listing(uuid) to anon, authenticated;
create policy professional_listings_visibility on public.listings as restrictive for select to anon, authenticated
  using (category is distinct from 'Professional Services' or seller_id = (select auth.uid())
    or mercadousa_private.allow_professional_listing(seller_id));
create policy professional_listings_create on public.listings as restrictive for insert to authenticated
  with check (category is distinct from 'Professional Services' or mercadousa_private.allow_professional_listing(seller_id));
create policy professional_listings_edit on public.listings as restrictive for update to authenticated
  with check (category is distinct from 'Professional Services' or status is distinct from 'active'
    or mercadousa_private.allow_professional_listing(seller_id));

create function public.marketplace_settle_order(order_id uuid, session_id text, intent_id text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  item_id uuid;
begin
  update public.marketplace_orders set status = 'paid', checkout_id = session_id, stripe_payment_intent = intent_id
  where id = order_id and status = 'pending' and (checkout_id is null or checkout_id = session_id)
  returning listing_id into item_id;
  if item_id is not null then
    update public.listings set status = 'sold' where id = item_id and status = 'active';
  end if;
end;
$$;
revoke execute on function public.marketplace_settle_order(uuid,text,text) from public, anon, authenticated;
grant execute on function public.marketplace_settle_order(uuid,text,text) to service_role;

create function mercadousa_private.protect_reserved_listing() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if current_user = 'authenticated' and exists (
    select 1 from public.marketplace_orders where listing_id = old.id and status = 'pending'
  ) then
    if tg_op = 'DELETE' then raise exception 'Listing has an open checkout'; end if;
    if new.status is distinct from old.status or new.price is distinct from old.price then
      raise exception 'Listing has an open checkout';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke execute on function mercadousa_private.protect_reserved_listing() from public, anon, authenticated;
create trigger protect_reserved_listing before update of price, status or delete on public.listings
for each row execute function mercadousa_private.protect_reserved_listing();
