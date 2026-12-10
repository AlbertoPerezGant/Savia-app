-- Savia v0.4: households, members, invitations and the synced tables.
--
-- Every synced table has the same columns: a client-made uuid `id`, `household_id`,
-- `created_at`, `updated_at` and `deleted_at` (deletes are logical), plus
-- `synced_at`, set by the server on every accepted write and used by phones as
-- the cursor to pull changes. Row level security limits every row to the members
-- of its household.

-- ───────── Households and members ─────────

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.members (
  household_id uuid not null references public.households on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('admin', 'member')),
  display_name text not null check (char_length(display_name) between 1 and 60),
  created_at timestamptz not null default now(),
  primary key (household_id, user_id),
  -- One household per person, for now.
  unique (user_id)
);

create table public.invites (
  code text primary key,
  household_id uuid not null references public.households on delete cascade,
  created_by uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_by uuid references auth.users on delete set null,
  used_at timestamptz
);

create index invites_household_id_idx on public.invites (household_id);

-- The caller's household, or null. Security definer, so policies can use it
-- without the members policy recursing into itself.
create function public.my_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id from public.members where user_id = (select auth.uid())
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.members where user_id = (select auth.uid()) and role = 'admin')
$$;

alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;

create policy "Members read their household"
  on public.households for select to authenticated
  using (id = (select public.my_household_id()));

create policy "Admins rename their household"
  on public.households for update to authenticated
  using (id = (select public.my_household_id()) and (select public.is_admin()))
  with check (id = (select public.my_household_id()));

create policy "Members see who else is in their household"
  on public.members for select to authenticated
  using (household_id = (select public.my_household_id()));

create policy "Admins see their household's invitations"
  on public.invites for select to authenticated
  using (household_id = (select public.my_household_id()) and (select public.is_admin()));

-- Memberships and invitations change only through the functions below.

-- ───────── Synced tables ─────────

create table public.farms (
  id uuid primary key,
  household_id uuid not null references public.households on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  tree_status_counts jsonb,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default clock_timestamp(),
  unique (id, household_id)
);

create table public.parcels (
  id uuid primary key,
  household_id uuid not null references public.households on delete cascade,
  farm_id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  area_m2 integer not null check (area_m2 > 0),
  tree_count integer not null check (tree_count >= 0),
  variety text check (char_length(variety) <= 40),
  irrigation text check (irrigation in ('dry', 'irrigated')),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default clock_timestamp(),
  unique (id, household_id),
  -- A parcel belongs to a farm of the same household.
  foreign key (farm_id, household_id) references public.farms (id, household_id) on delete cascade
);

create table public.works (
  id uuid primary key,
  household_id uuid not null references public.households on delete cascade,
  farm_id uuid not null,
  parcel_id uuid not null,
  title text not null check (char_length(title) between 1 and 80),
  type text not null check (type in ('pruning', 'fertilizing', 'treatment', 'irrigation', 'harvest')),
  date date not null,
  rows_from integer,
  rows_to integer,
  cost_cents integer not null check (cost_cents >= 0),
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default clock_timestamp(),
  unique (id, household_id),
  foreign key (farm_id, household_id) references public.farms (id, household_id) on delete cascade,
  foreign key (parcel_id, household_id) references public.parcels (id, household_id) on delete cascade
);

create table public.photos (
  id uuid primary key,
  household_id uuid not null references public.households on delete cascade,
  work_id uuid not null,
  -- "<household_id>/<id>" in the private "photos" bucket.
  storage_path text not null,
  content_type text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default clock_timestamp(),
  foreign key (work_id, household_id) references public.works (id, household_id) on delete cascade
);

create index farms_household_synced_idx on public.farms (household_id, synced_at);
create index parcels_household_synced_idx on public.parcels (household_id, synced_at);
create index works_household_synced_idx on public.works (household_id, synced_at);
create index photos_household_synced_idx on public.photos (household_id, synced_at);
create index parcels_farm_id_idx on public.parcels (farm_id, household_id);
create index works_farm_id_idx on public.works (farm_id, household_id);
create index works_parcel_id_idx on public.works (parcel_id, household_id);
create index photos_work_id_idx on public.photos (work_id, household_id);

-- Last write wins, row by row: an update older than the stored row is skipped.
-- Every accepted write gets a new synced_at, from the server's clock.
create function public.accept_synced_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.household_id <> old.household_id then
      raise exception 'household_id cannot change' using errcode = '42501';
    end if;
    if new.updated_at < old.updated_at then
      return null;
    end if;
  end if;
  new.synced_at := clock_timestamp();
  return new;
end
$$;

create trigger accept_synced_write before insert or update on public.farms
  for each row execute function public.accept_synced_write();
create trigger accept_synced_write before insert or update on public.parcels
  for each row execute function public.accept_synced_write();
create trigger accept_synced_write before insert or update on public.works
  for each row execute function public.accept_synced_write();
create trigger accept_synced_write before insert or update on public.photos
  for each row execute function public.accept_synced_write();

-- Members read and write their household's rows. There is no delete policy:
-- deleting is setting deleted_at.
do $$
declare
  synced text;
begin
  foreach synced in array array['farms', 'parcels', 'works', 'photos'] loop
    execute format('alter table public.%I enable row level security', synced);
    execute format(
      'create policy "Members read their household''s rows" on public.%I for select to authenticated
         using (household_id = (select public.my_household_id()))', synced);
    execute format(
      'create policy "Members add rows to their household" on public.%I for insert to authenticated
         with check (household_id = (select public.my_household_id()))', synced);
    execute format(
      'create policy "Members change their household''s rows" on public.%I for update to authenticated
         using (household_id = (select public.my_household_id()))
         with check (household_id = (select public.my_household_id()))', synced);
  end loop;
end
$$;

-- ───────── Functions for households, invitations and roles ─────────

create function public.create_household(household_name text, display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if exists (select 1 from public.members where user_id = (select auth.uid())) then
    raise exception 'already a member of a household' using errcode = 'P0001', hint = 'already_member';
  end if;
  insert into public.households (name) values (trim(household_name)) returning id into new_id;
  insert into public.members (household_id, user_id, role, display_name)
    values (new_id, (select auth.uid()), 'admin', trim(display_name));
  return new_id;
end
$$;

create function public.create_invite()
returns table (code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  new_code text;
  bytes bytea;
  household uuid := public.my_household_id();
begin
  if not public.is_admin() then
    raise exception 'only admins invite' using errcode = '42501';
  end if;
  loop
    bytes := extensions.gen_random_bytes(8);
    new_code := '';
    for i in 0..7 loop
      new_code := new_code || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.invites i where i.code = new_code);
  end loop;
  insert into public.invites (code, household_id, created_by, expires_at)
    values (new_code, household, (select auth.uid()), now() + interval '7 days');
  return query select new_code, now() + interval '7 days';
end
$$;

create function public.join_household(invite_code text, display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  invite public.invites;
begin
  if (select auth.uid()) is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if exists (select 1 from public.members where user_id = (select auth.uid())) then
    raise exception 'already a member of a household' using errcode = 'P0001', hint = 'already_member';
  end if;
  select * into invite from public.invites
    where code = upper(regexp_replace(invite_code, '[^A-Za-z0-9]', '', 'g'))
    for update;
  if invite.code is null or invite.used_at is not null or invite.expires_at < now() then
    raise exception 'invalid invitation code' using errcode = 'P0001', hint = 'invalid_invite';
  end if;
  insert into public.members (household_id, user_id, role, display_name)
    values (invite.household_id, (select auth.uid()), 'member', trim(display_name));
  update public.invites set used_by = (select auth.uid()), used_at = now() where code = invite.code;
  return invite.household_id;
end
$$;

create function public.set_member_role(member_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'only admins change roles' using errcode = '42501';
  end if;
  if new_role not in ('admin', 'member') then
    raise exception 'unknown role %', new_role using errcode = '22023';
  end if;
  if new_role = 'member' and (
    select count(*) from public.members
    where household_id = public.my_household_id() and role = 'admin' and user_id <> member_user_id
  ) = 0 then
    raise exception 'a household needs an admin' using errcode = 'P0001', hint = 'last_admin';
  end if;
  update public.members set role = new_role
    where household_id = public.my_household_id() and user_id = member_user_id;
end
$$;

create function public.remove_member(member_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'only admins remove members' using errcode = '42501';
  end if;
  if (
    select count(*) from public.members
    where household_id = public.my_household_id() and role = 'admin' and user_id <> member_user_id
  ) = 0 then
    raise exception 'a household needs an admin' using errcode = 'P0001', hint = 'last_admin';
  end if;
  delete from public.members
    where household_id = public.my_household_id() and user_id = member_user_id;
end
$$;

revoke execute on function
  public.my_household_id(), public.is_admin(), public.create_household(text, text), public.create_invite(),
  public.join_household(text, text), public.set_member_role(uuid, text), public.remove_member(uuid)
  from public, anon;
grant execute on function
  public.my_household_id(), public.is_admin(), public.create_household(text, text), public.create_invite(),
  public.join_household(text, text), public.set_member_role(uuid, text), public.remove_member(uuid)
  to authenticated;

-- ───────── Photos in Storage ─────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 10485760, array['image/*']);

create policy "Members read their household's photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select public.my_household_id())::text);

create policy "Members upload photos to their household"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select public.my_household_id())::text);

create policy "Members replace their household's photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select public.my_household_id())::text);
