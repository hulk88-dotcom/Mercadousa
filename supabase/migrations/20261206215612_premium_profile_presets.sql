-- The Auth hook gates changes made through both the app and the Auth API.
create function mercadousa_private.is_premium_profile_preset(preset text) returns boolean
language sql immutable strict set search_path = '' as $$
  select preset ~ '^premium-(abstract|portrait)-(0[1-9]|1[0-9]|2[0-5])$'
$$;

create function mercadousa_private.require_premium_profile_preset() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  preset text := new.raw_user_meta_data->>'avatar_preset';
begin
  if not coalesce(mercadousa_private.is_premium_profile_preset(preset), false) then
    return new;
  end if;
  if tg_op = 'UPDATE' and preset is not distinct from (old.raw_user_meta_data->>'avatar_preset')
    and (new.raw_user_meta_data->>'avatar_url') is not distinct from (old.raw_user_meta_data->>'avatar_url') then
    return new;
  end if;
  if not exists (
    select 1 from public.marketplace_memberships
    where user_id = new.id and benefit = 'premium'
      and (expires_at is null or expires_at > now())
  ) then
    raise exception 'Premium membership required for this avatar' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function mercadousa_private.require_premium_profile_preset() from public, anon, authenticated;
create trigger require_premium_profile_preset
before insert or update of raw_user_meta_data on auth.users
for each row execute function mercadousa_private.require_premium_profile_preset();

-- Preserve the existing profile synchronization and extend its allowlist.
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
