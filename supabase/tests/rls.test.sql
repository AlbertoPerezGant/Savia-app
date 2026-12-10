-- Row level security and the household functions, checked as real users.
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Three people: Ana creates a household and invites Luis; Eva has her own.
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-00000000000a', 'rls-ana@example.test', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-00000000000b', 'rls-luis@example.test', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-00000000000e', 'rls-eva@example.test', 'authenticated', 'authenticated');

create function pg_temp.sign_in(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
  set local role authenticated;
$$;

-- Ana's household and one farm.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select isnt(public.create_household('Casa de ejemplo', 'Ana'), null, 'anyone signed in can create a household');
select throws_ok(
  $$ select public.create_household('Otra', 'Ana') $$, 'P0001', 'already a member of a household',
  'a person belongs to one household'
);
create temp table ana_household on commit drop as select public.my_household_id() as id;
insert into public.farms (id, household_id, name, created_at, updated_at)
  values ('10000000-0000-4000-8000-000000000001', public.my_household_id(), 'Finca de ejemplo', now(), now());
select is((select count(*)::int from public.farms), 1, 'a member reads the household''s farms');
create temp table ana_invite on commit drop as select * from public.create_invite();
select is((select char_length(code) from ana_invite), 8, 'an admin creates an 8-character invitation code');
select ok((select expires_at > now() + interval '6 days' from ana_invite), 'an invitation lasts a week');

-- Eva has her own household and cannot see Ana's.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000e');
select isnt(public.create_household('Casa de Eva', 'Eva'), null, 'Eva creates her household');
select is((select count(*)::int from public.farms), 0, 'nobody reads another household''s farms');
select is((select count(*)::int from public.households), 1, 'nobody reads another household');
select is((select count(*)::int from public.members), 1, 'nobody sees another household''s members');
select is((select count(*)::int from public.invites), 0, 'nobody sees another household''s invitations');
select throws_ok(
  $$ insert into public.farms (id, household_id, name, created_at, updated_at)
     select '10000000-0000-4000-8000-000000000002', id, 'Intrusa', now(), now() from ana_household $$,
  '42501', null, 'nobody adds rows to another household'
);
insert into public.farms (id, household_id, name, created_at, updated_at)
  values ('10000000-0000-4000-8000-000000000003', public.my_household_id(), 'Finca de Eva', now(), now());
select throws_ok(
  $$ update public.farms set household_id = (select id from ana_household)
     where id = '10000000-0000-4000-8000-000000000003' $$,
  '42501', null, 'nobody moves rows to another household'
);
update public.farms set name = 'Cambiada' where id = '10000000-0000-4000-8000-000000000001';
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select is(
  (select name from public.farms where id = '10000000-0000-4000-8000-000000000001'), 'Finca de ejemplo',
  'nobody changes another household''s rows'
);

-- Luis joins Ana's household with the code.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select throws_ok(
  $$ select public.join_household('NOPE2345', 'Luis') $$, 'P0001', 'invalid invitation code',
  'a wrong code does not join'
);
select is(
  public.join_household(lower((select code from ana_invite)), 'Luis'),
  (select id from ana_household),
  'a valid code joins its household, whatever the case'
);
select is((select count(*)::int from public.farms), 1, 'a new member reads the household''s farms');
select is((select role from public.members where user_id = auth.uid()), 'member', 'people who join are members');
select throws_ok($$ select public.create_invite() $$, '42501', 'only admins invite', 'members cannot invite');
select throws_ok(
  $$ select public.remove_member('00000000-0000-4000-8000-00000000000a') $$, '42501', 'only admins remove members',
  'members cannot remove anyone'
);

-- The code was single-use.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000e');
select throws_ok(
  format('select public.join_household(%L, %L)', (select code from ana_invite), 'Eva'), 'P0001',
  'already a member of a household', 'a member of a household cannot join another'
);

-- Last write wins.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
update public.farms set name = 'Antigua', updated_at = now() - interval '1 day'
  where id = '10000000-0000-4000-8000-000000000001';
select is(
  (select name from public.farms where id = '10000000-0000-4000-8000-000000000001'), 'Finca de ejemplo',
  'an older write does not overwrite a newer one'
);
update public.farms set name = 'Nueva', updated_at = now() + interval '1 second'
  where id = '10000000-0000-4000-8000-000000000001';
select is(
  (select name from public.farms where id = '10000000-0000-4000-8000-000000000001'), 'Nueva',
  'a newer write wins'
);

-- Roles: Ana is the only admin, so she cannot step down; she can promote Luis.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select throws_ok(
  $$ select public.set_member_role('00000000-0000-4000-8000-00000000000a', 'member') $$, 'P0001',
  'a household needs an admin', 'the last admin cannot step down'
);
select public.set_member_role('00000000-0000-4000-8000-00000000000b', 'admin');
select is(
  (select role from public.members where user_id = '00000000-0000-4000-8000-00000000000b'), 'admin',
  'an admin promotes a member'
);

select * from finish();
rollback;
