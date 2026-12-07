create table public.conversation_preferences (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  state text not null check (state in ('active', 'archived', 'deleted')),
  primary key (user_id, conversation_id)
);

alter table public.conversation_preferences enable row level security;
revoke all on public.conversation_preferences from public, anon, authenticated;
grant select, insert, update on public.conversation_preferences to authenticated;

create policy conversation_preferences_participant on public.conversation_preferences
  for all to authenticated
  using (
    user_id = (select auth.uid()) and exists (
      select 1 from public.conversations c where c.id = conversation_id
        and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid()))
    )
  )
  with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.conversations c where c.id = conversation_id
        and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid()))
    )
  );

create table public.scenery_preferences (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  rotation boolean not null default true,
  country text not null default 'both' check (country in ('both', 'mx', 'us')),
  mode text not null default 'auto' check (mode in ('auto', 'manual', 'pinned')),
  photo_id text check (photo_id ~ '^(mx|us)-[0-9]{2}$'),
  color text check (color ~ '^#[0-9A-F]{6}$')
);

alter table public.scenery_preferences enable row level security;
revoke all on public.scenery_preferences from public, anon, authenticated;
grant select, insert, update on public.scenery_preferences to authenticated;
create policy scenery_preferences_self on public.scenery_preferences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.scenery_global_rotation (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default true
);
insert into public.scenery_global_rotation default values;

alter table public.scenery_global_rotation enable row level security;
revoke all on public.scenery_global_rotation from public, anon, authenticated;
grant select on public.scenery_global_rotation to anon, authenticated;
grant update (enabled) on public.scenery_global_rotation to authenticated;
create policy scenery_global_read on public.scenery_global_rotation for select to anon, authenticated using (true);
create policy scenery_global_owner on public.scenery_global_rotation for update to authenticated
  using (((select public.marketplace_benefits())->>'owner')::boolean)
  with check (((select public.marketplace_benefits())->>'owner')::boolean);

create table public.scenery_account_rotation (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null
);
alter table public.scenery_account_rotation enable row level security;
revoke all on public.scenery_account_rotation from public, anon, authenticated;
grant select, insert, update on public.scenery_account_rotation to authenticated;
create policy scenery_account_read on public.scenery_account_rotation for select to authenticated
  using (user_id = (select auth.uid()) or ((select public.marketplace_benefits())->>'owner')::boolean);
create policy scenery_account_owner on public.scenery_account_rotation for all to authenticated
  using (((select public.marketplace_benefits())->>'owner')::boolean)
  with check (((select public.marketplace_benefits())->>'owner')::boolean);
