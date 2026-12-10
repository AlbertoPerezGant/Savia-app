-- Local development only: two made-up people in one household, so the app can be
-- tried on two browsers at once. Never real family data here.
--   ana@example.test / savia-ejemplo  (admin)
--   luis@example.test / savia-ejemplo (member)

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('savia-ejemplo', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('00000000-0000-4000-8000-0000000000a1'::uuid, 'ana@example.test'),
  ('00000000-0000-4000-8000-0000000000b2'::uuid, 'luis@example.test')
) as people (id, email);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
select gen_random_uuid(), id, id::text, json_build_object('sub', id::text, 'email', email), 'email', now(), now()
from auth.users where email in ('ana@example.test', 'luis@example.test');

insert into public.households (id, name) values ('00000000-0000-4000-8000-0000000000f1', 'Familia de ejemplo');

insert into public.members (household_id, user_id, role, display_name) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-0000000000a1', 'admin', 'Ana'),
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-0000000000b2', 'member', 'Luis');
