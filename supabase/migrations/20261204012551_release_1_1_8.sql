create extension if not exists pg_net with schema extensions;

alter table public.listings add column featured_until timestamptz;

create schema if not exists mercadousa_private;
revoke all on schema mercadousa_private from public;

create function mercadousa_private.protect_featured_until()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.featured_until is not null then
      raise exception 'Only the server can activate a featured listing' using errcode = '42501';
    end if;
    if tg_op = 'UPDATE' and new.featured_until is distinct from old.featured_until then
      raise exception 'Only the server can change a featured listing' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger mercadousa_protect_featured_until
before insert or update of featured_until on public.listings
for each row execute function mercadousa_private.protect_featured_until();

create table mercadousa_private.push_devices (
  expo_token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid not null references auth.sessions (id) on delete cascade
);
alter table mercadousa_private.push_devices enable row level security;
create index push_devices_user_id_idx on mercadousa_private.push_devices (user_id);
create index push_devices_session_id_idx on mercadousa_private.push_devices (session_id);

create function mercadousa_private.register_push(expo_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
  active_session uuid := (auth.jwt()->>'session_id')::uuid;
begin
  if account_id is null or not exists (
    select 1 from auth.sessions s where s.id = active_session and s.user_id = account_id
  ) then
    raise exception 'An active session is required' using errcode = '42501';
  end if;
  if expo_token is null or expo_token !~ '^(Expo|Exponent)PushToken\[[A-Za-z0-9_-]{10,120}\]$' then
    raise exception 'Invalid Expo push token' using errcode = '22023';
  end if;
  insert into mercadousa_private.push_devices as device (expo_token, user_id, session_id)
    values (register_push.expo_token, account_id, active_session)
    on conflict on constraint push_devices_pkey do update
      set user_id = excluded.user_id, session_id = excluded.session_id
      where (device.user_id, device.session_id) is distinct from (excluded.user_id, excluded.session_id);
end;
$$;

create function public.mercadousa_register_push(expo_token text)
returns void
language sql
security invoker
set search_path = ''
as $$ select mercadousa_private.register_push(expo_token); $$;

revoke all on function mercadousa_private.register_push(text) from public, anon, authenticated;
revoke all on function public.mercadousa_register_push(text) from public, anon, authenticated;
grant usage on schema mercadousa_private to authenticated;
grant execute on function mercadousa_private.register_push(text) to authenticated;
grant execute on function public.mercadousa_register_push(text) to authenticated;

create function mercadousa_private.deliver_message_push()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient uuid;
  expo_access_token text;
  destination record;
begin
  select case when c.buyer_id = new.sender_id then c.seller_id else c.buyer_id end
    into recipient from public.conversations c
    where c.id = new.conversation_id and new.sender_id in (c.buyer_id, c.seller_id);
  if recipient is null then return new; end if;

  select decrypted_secret into expo_access_token from vault.decrypted_secrets
    where name = 'mercadousa_expo_push_access_token';
  if nullif(expo_access_token, '') is null then return new; end if;

  for destination in
    select d.expo_token from mercadousa_private.push_devices d
    join auth.sessions s on s.id = d.session_id and s.user_id = d.user_id
    where d.user_id = recipient and (s.not_after is null or s.not_after > now())
  loop
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || expo_access_token),
      body := jsonb_build_object(
        'to', destination.expo_token, 'title', 'MercadoUSA', 'body', 'Nuevo mensaje / New message',
        'channelId', 'mercadousa-messages', 'sound', 'default', 'priority', 'high', 'ttl', 86400,
        'data', jsonb_build_object('conversationId', new.conversation_id, 'messageId', new.id, 'recipientId', recipient)
      )
    );
  end loop;
  return new;
exception when others then
  raise warning 'MercadoUSA push enqueue failed (SQLSTATE %)', sqlstate;
  return new;
end;
$$;

revoke all on function mercadousa_private.deliver_message_push() from public, anon, authenticated;

create trigger mercadousa_deliver_message_push
after insert on public.messages
for each row execute function mercadousa_private.deliver_message_push();
