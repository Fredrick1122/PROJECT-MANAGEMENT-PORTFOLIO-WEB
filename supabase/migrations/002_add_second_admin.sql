-- =============================================================================
-- Upgrade Migration: Add dogbatseyfredrick@gmail.com as a second admin
-- =============================================================================
-- Run this in Supabase SQL Editor ONLY if you already ran 001_initial_schema.sql.
-- Both accounts still require TOTP 2FA (aal2) and membership in public.admin_users.
-- =============================================================================

alter table public.admin_users
  drop constraint if exists admin_users_email_check;

alter table public.admin_users
  add constraint admin_users_email_check check (
    lower(email) in ('gabriellamptey116@gmail.com', 'dogbatseyfredrick@gmail.com')
  );

create or replace function public.is_verified_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.uid() is not null
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    and exists (
      select 1
      from public.admin_users a
      where a.user_id = auth.uid()
        and lower(a.email) in ('gabriellamptey116@gmail.com', 'dogbatseyfredrick@gmail.com')
    );
$$;

revoke all on function public.is_verified_admin() from public;
grant execute on function public.is_verified_admin() to anon, authenticated;

-- Register dogbatseyfredrick@gmail.com automatically if the Auth user already exists
insert into public.admin_users (user_id, email)
select id, lower(email)
from auth.users
where lower(email) in ('gabriellamptey116@gmail.com', 'dogbatseyfredrick@gmail.com')
on conflict (user_id) do update set email = excluded.email;
