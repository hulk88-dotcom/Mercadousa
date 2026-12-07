-- The public share endpoint retains its existing, explicitly filtered product
-- projection after direct access to seller profiles and review rows is removed.
alter function public.mercadousa_public_listing(uuid) set schema mercadousa_private;
alter function mercadousa_private.mercadousa_public_listing(uuid) security definer;

create function public.mercadousa_public_listing(listing_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select mercadousa_private.mercadousa_public_listing(listing_id);
$$;
revoke all on function public.mercadousa_public_listing(uuid) from public, anon, authenticated;
grant usage on schema mercadousa_private to anon, authenticated;
grant execute on function public.mercadousa_public_listing(uuid) to anon, authenticated;

revoke all on public.profiles, public.seller_reviews from public, anon;
revoke select (id, display_name, avatar_url, city, state, created_at, avatar_preset)
  on public.profiles from public, anon;
revoke execute on function public.mercadousa_seller_stats(uuid) from public, anon;
revoke execute on function mercadousa_private.seller_follow_stats(uuid) from public, anon;
revoke insert, update, delete on public.listings from public, anon;

-- Anonymous Supabase Auth sessions use the authenticated SQL role. These
-- restrictive policies preserve each existing membership and ownership check.
do $$
declare
  private_table text;
begin
  foreach private_table in array array[
    'profiles', 'favorites', 'conversations', 'messages', 'reports',
    'seller_follows', 'seller_reviews', 'conversation_preferences',
    'scenery_preferences', 'scenery_account_rotation', 'marketplace_memberships',
    'marketplace_orders', 'marketplace_seller_payments'
  ]
  loop
    execute format(
      'create policy registered_account on public.%I as restrictive for all to authenticated
       using ((select auth.jwt()->>''is_anonymous'') is distinct from ''true'')
       with check ((select auth.jwt()->>''is_anonymous'') is distinct from ''true'')',
      private_table
    );
  end loop;
end
$$;

create policy guest_listings_active_only on public.listings as restrictive for select to authenticated
  using ((select auth.jwt()->>'is_anonymous') is distinct from 'true' or status = 'active');

create policy registered_listing_insert on public.listings as restrictive for insert to authenticated
  with check ((select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy registered_listing_update on public.listings as restrictive for update to authenticated
  using ((select auth.jwt()->>'is_anonymous') is distinct from 'true')
  with check ((select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy registered_listing_delete on public.listings as restrictive for delete to authenticated
  using ((select auth.jwt()->>'is_anonymous') is distinct from 'true');

create policy registered_rotation_admin on public.scenery_global_rotation as restrictive for update to authenticated
  using ((select auth.jwt()->>'is_anonymous') is distinct from 'true')
  with check ((select auth.jwt()->>'is_anonymous') is distinct from 'true');

create policy registered_marketplace_storage on storage.objects as restrictive for all to authenticated
  using (bucket_id not in ('Listing-photos', 'Conversation-media') or
    (select auth.jwt()->>'is_anonymous') is distinct from 'true')
  with check (bucket_id not in ('Listing-photos', 'Conversation-media') or
    (select auth.jwt()->>'is_anonymous') is distinct from 'true');

notify pgrst, 'reload schema';
