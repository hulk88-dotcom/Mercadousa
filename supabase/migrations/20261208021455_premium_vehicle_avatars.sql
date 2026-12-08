-- Keep existing preset IDs valid and gate new vehicle presets with the same Premium check.
create or replace function mercadousa_private.is_premium_profile_preset(preset text) returns boolean
language sql immutable strict set search_path = '' as $$
  select preset ~ '^premium-(abstract|portrait)-(0[1-9]|1[0-9]|2[0-5])$'
    or preset ~ '^premium-vehicle-(0[1-9]|1[0-5])$'
$$;
