-- Return the membership badge for a visible listing without exposing billing records.
create function mercadousa_private.public_listing_premium(listing_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.listings l
    join public.marketplace_memberships m on m.user_id = l.seller_id
    where l.id = listing_id and l.status = 'active'
      and (l.category is distinct from 'Professional Services'
        or mercadousa_private.allow_professional_listing(l.seller_id))
      and m.benefit = 'premium' and (m.expires_at is null or m.expires_at > now())
  );
$$;

revoke execute on function mercadousa_private.public_listing_premium(uuid) from public;
grant execute on function mercadousa_private.public_listing_premium(uuid) to anon, authenticated;

-- Keep the listing and profile reads subject to the existing RLS policies.
create function public.mercadousa_public_listing(listing_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'title', l.title,
    'description', l.description,
    'price', l.price,
    'city', l.city,
    'state', l.state,
    'photos', array(
      select photo from unnest(l.image_urls) with ordinality as p(photo, position)
      where left(photo, length(paths.folder)) = paths.folder
        and substr(photo, length(paths.folder) + 1) ~ '^[A-Za-z0-9_-]+[.](jpg|jpeg|png|webp)$'
      order by position
    ),
    'seller_name', case
      when p.display_name !~ '[[:space:]]*[@]' and p.display_name !~ '([0-9][ .()+-]*){7,}'
      then nullif(btrim(p.display_name), '') end,
    'avatar_url', case
      when left(p.avatar_url, length(paths.folder)) = paths.folder
        and substr(p.avatar_url, length(paths.folder) + 1) ~ '^avatar-[0-9]+[.]jpg$'
      then p.avatar_url end,
    'avatar_preset', p.avatar_preset,
    'rating_average', r.rating_average,
    'rating_count', r.rating_count,
    'premium', mercadousa_private.public_listing_premium(l.id)
  )
  from public.listings l
  left join public.profiles p on p.id = l.seller_id
  cross join lateral (
    select 'https://itglmzknizotwwmqiyyn.supabase.co/storage/v1/object/public/Listing-photos/' || l.seller_id || '/' as folder
  ) paths
  cross join lateral (
    select avg(rating) as rating_average, count(*) as rating_count
    from public.seller_reviews where seller_id = l.seller_id
  ) r
  where l.id = listing_id and l.status = 'active'
    and (l.category is distinct from 'Professional Services'
      or mercadousa_private.allow_professional_listing(l.seller_id));
$$;

revoke execute on function public.mercadousa_public_listing(uuid) from public;
grant execute on function public.mercadousa_public_listing(uuid) to anon, authenticated;
