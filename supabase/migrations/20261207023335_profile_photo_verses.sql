-- Allow the new free verse cards through the existing public avatar sync.
create or replace function mercadousa_private.sync_seller_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  preset text := new.raw_user_meta_data->>'avatar_preset';
begin
  if tg_op = 'UPDATE' and new.raw_user_meta_data is not distinct from old.raw_user_meta_data
    and new.email is not distinct from old.email and new.phone is not distinct from old.phone then
    return new;
  end if;

  insert into public.profiles (id, display_name, avatar_url, avatar_preset, city, state, created_at)
  values (
    new.id,
    mercadousa_private.public_profile_text(new.raw_user_meta_data->>'display_name', new.email, new.phone, new.raw_user_meta_data->>'contact_phone'),
    case when new.raw_user_meta_data->>'avatar_url' like
      'https://itglmzknizotwwmqiyyn.supabase.co/storage/v1/object/public/Listing-photos/' || new.id::text || '/%'
      and split_part(new.raw_user_meta_data->>'avatar_url', '/', 10) ~ '^avatar-[0-9]+[.]jpg$'
      and split_part(new.raw_user_meta_data->>'avatar_url', '/', 11) = ''
      and new.raw_user_meta_data->>'avatar_url' ~ '/avatar-[0-9]+[.]jpg$'
    then new.raw_user_meta_data->>'avatar_url' end,
    case
      when preset in (
        'bible-phil413', 'bible-prov35', 'bible-jer2911', 'bible-matt1128', 'bible-ps231',
        'bible-1john48', 'bible-ps271', 'bible-matt77', 'bible-ps375', 'bible-jer333',
        'jesus', 'guadalupe', 'michael', 'cross', 'prayer', 'ps23', 'phil413', 'john146', 'ps912', 'luke137',
        'landscape-cancun', 'landscape-yosemite', 'landscape-grand-canyon', 'landscape-banff', 'landscape-patagonia',
        'landscape-dolomites', 'landscape-fuji', 'landscape-iceland', 'landscape-new-zealand', 'landscape-oaxaca'
      ) then preset
      when mercadousa_private.is_premium_profile_preset(preset) and exists (
        select 1 from public.marketplace_memberships
        where user_id = new.id and benefit = 'premium'
          and (expires_at is null or expires_at > now())
      ) then preset
    end,
    mercadousa_private.public_profile_text(new.raw_user_meta_data->>'city', new.email, new.phone, new.raw_user_meta_data->>'contact_phone'),
    mercadousa_private.public_profile_text(new.raw_user_meta_data->>'state', new.email, new.phone, new.raw_user_meta_data->>'contact_phone'),
    new.created_at
  )
  on conflict (id) do update set
    display_name = excluded.display_name, avatar_url = excluded.avatar_url,
    avatar_preset = excluded.avatar_preset, city = excluded.city, state = excluded.state,
    created_at = excluded.created_at;
  return new;
end;
$$;

-- Limit access for Storage removal to the current user's personal avatar files.
create policy "Read own profile photo objects" on storage.objects
  for select to authenticated
  using (bucket_id = 'Listing-photos' and name ~
    ('^' || (select auth.uid())::text || '/avatar-[0-9]+[.]jpg$'));
create policy "Delete own profile photo objects" on storage.objects
  for delete to authenticated
  using (bucket_id = 'Listing-photos' and name ~
    ('^' || (select auth.uid())::text || '/avatar-[0-9]+[.]jpg$'));
