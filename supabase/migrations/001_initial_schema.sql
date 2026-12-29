-- =============================================================================
-- Gabriel Lamptey Portfolio — Initial Supabase Schema, RLS & Storage Buckets
-- =============================================================================
-- Run this once in the Supabase Dashboard -> SQL Editor (or via Supabase CLI).
-- Security model:
--   1. Only TWO authorized admin accounts are permitted:
--        gabriellamptey116@gmail.com, dogbatseyfredrick@gmail.com
--   2. Every write (INSERT/UPDATE/DELETE) and every draft/private read requires:
--        - Authenticated user in public.admin_users matching auth.uid()
--        - Email matches one of the two authorized admin emails
--        - Session passed TOTP two-factor authentication (JWT claim aal = 'aal2')
--   3. Public/anon visitors can read ONLY published content and public assets.
--   4. No anonymous writes, no self-registration, no service role key in browser.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Admin allowlist table (authorized accounts only)
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (
    lower(email) in ('gabriellamptey116@gmail.com', 'dogbatseyfredrick@gmail.com')
  ),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Authenticated user can only check their own membership row (never list others)
drop policy if exists "admin_users_self_select" on public.admin_users;
create policy "admin_users_self_select"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Explicitly NO insert / update / delete policies for anon or authenticated.
-- Only the Supabase Dashboard / SQL Editor (postgres role) or CLI seed script
-- (service role) can add the single admin user row.

-- Helper function: true ONLY when caller is an authorized admin AND has passed 2FA (aal2)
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

-- Helper trigger function to maintain updated_at automatically
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Safe URL validation helper (allows https://, mailto:, tel:, or relative / paths only)
create or replace function public.is_safe_url(u text)
returns boolean
language sql
immutable
as $$
  select
    u is null
    or u = ''
    or u ~ '^https://[^\s]+$'
    or u ~ '^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$'
    or u ~ '^tel:\+?[0-9][0-9\s\-()]{5,25}$'
    or u ~ '^/[A-Za-z0-9/_\.\-%]+$';
$$;

-- -----------------------------------------------------------------------------
-- 2. Singleton site profile
-- -----------------------------------------------------------------------------
create table if not exists public.site_profile (
  id integer primary key check (id = 1),
  full_name text not null check (char_length(full_name) between 1 and 140),
  short_name text not null check (char_length(short_name) between 1 and 80),
  title text not null check (char_length(title) between 1 and 200),
  tagline text not null check (char_length(tagline) between 1 and 400),
  badges jsonb not null default '[]'::jsonb check (jsonb_typeof(badges) = 'array'),
  about_paragraphs jsonb not null default '[]'::jsonb check (jsonb_typeof(about_paragraphs) = 'array'),
  target_roles jsonb not null default '[]'::jsonb check (jsonb_typeof(target_roles) = 'array'),
  hero_image_path text check (hero_image_path is null or char_length(hero_image_path) <= 500),
  hero_image_url text check (public.is_safe_url(hero_image_url) and (hero_image_url is null or char_length(hero_image_url) <= 1000)),
  hero_image_alt text not null default '' check (char_length(hero_image_alt) <= 300),
  about_image_path text check (about_image_path is null or char_length(about_image_path) <= 500),
  about_image_url text check (public.is_safe_url(about_image_url) and (about_image_url is null or char_length(about_image_url) <= 1000)),
  about_image_alt text not null default '' check (char_length(about_image_alt) <= 300),
  contact_email text not null check (contact_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' and char_length(contact_email) <= 200),
  contact_phones jsonb not null default '[]'::jsonb check (jsonb_typeof(contact_phones) = 'array'),
  contact_linkedin text not null check (public.is_safe_url(contact_linkedin) and char_length(contact_linkedin) <= 300),
  contact_location text not null check (char_length(contact_location) between 1 and 200),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_profile_updated_at on public.site_profile;
create trigger trg_site_profile_updated_at
  before update on public.site_profile
  for each row execute function public.set_updated_at();

alter table public.site_profile enable row level security;

drop policy if exists "site_profile_public_read" on public.site_profile;
create policy "site_profile_public_read"
  on public.site_profile for select
  to anon, authenticated
  using (true);

drop policy if exists "site_profile_admin_insert" on public.site_profile;
create policy "site_profile_admin_insert"
  on public.site_profile for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "site_profile_admin_update" on public.site_profile;
create policy "site_profile_admin_update"
  on public.site_profile for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "site_profile_admin_delete" on public.site_profile;
create policy "site_profile_admin_delete"
  on public.site_profile for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 3. Experience summary rows
-- -----------------------------------------------------------------------------
create table if not exists public.experience_items (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  label text not null check (char_length(label) between 1 and 120),
  value text not null check (char_length(value) between 1 and 600),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_experience_items_updated_at on public.experience_items;
create trigger trg_experience_items_updated_at
  before update on public.experience_items
  for each row execute function public.set_updated_at();

alter table public.experience_items enable row level security;

drop policy if exists "experience_public_read" on public.experience_items;
create policy "experience_public_read"
  on public.experience_items for select
  to anon, authenticated
  using (true);

drop policy if exists "experience_admin_insert" on public.experience_items;
create policy "experience_admin_insert"
  on public.experience_items for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "experience_admin_update" on public.experience_items;
create policy "experience_admin_update"
  on public.experience_items for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "experience_admin_delete" on public.experience_items;
create policy "experience_admin_delete"
  on public.experience_items for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 4. Tools & platforms
-- -----------------------------------------------------------------------------
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  name text not null check (char_length(name) between 1 and 80),
  logo_url text not null default '' check (public.is_safe_url(logo_url) and char_length(logo_url) <= 1000),
  fallback_initials text not null default 'PM' check (char_length(fallback_initials) between 1 and 4),
  color text not null default '#0E1424' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_tools_updated_at on public.tools;
create trigger trg_tools_updated_at
  before update on public.tools
  for each row execute function public.set_updated_at();

alter table public.tools enable row level security;

drop policy if exists "tools_public_read" on public.tools;
create policy "tools_public_read"
  on public.tools for select
  to anon, authenticated
  using (true);

drop policy if exists "tools_admin_insert" on public.tools;
create policy "tools_admin_insert"
  on public.tools for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "tools_admin_update" on public.tools;
create policy "tools_admin_update"
  on public.tools for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "tools_admin_delete" on public.tools;
create policy "tools_admin_delete"
  on public.tools for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 5. Downloadable documents (CVs & PMP certificate)
-- -----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  doc_key text not null unique check (doc_key ~ '^[a-z0-9\-]+$' and char_length(doc_key) between 1 and 80),
  sort_order integer not null default 0 check (sort_order between 0 and 100),
  title text not null check (char_length(title) between 1 and 160),
  format text not null check (char_length(format) between 1 and 80),
  description text not null check (char_length(description) between 1 and 400),
  file_path text check (file_path is null or char_length(file_path) <= 500),
  file_url text not null check (public.is_safe_url(file_url) and char_length(file_url) <= 1000),
  download_filename text not null check (char_length(download_filename) between 1 and 180),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

alter table public.documents enable row level security;

drop policy if exists "documents_public_read" on public.documents;
create policy "documents_public_read"
  on public.documents for select
  to anon, authenticated
  using (true);

drop policy if exists "documents_admin_insert" on public.documents;
create policy "documents_admin_insert"
  on public.documents for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "documents_admin_update" on public.documents;
create policy "documents_admin_update"
  on public.documents for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "documents_admin_delete" on public.documents;
create policy "documents_admin_delete"
  on public.documents for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 6. Projects (drafts stay strictly private!)
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 2 and 80),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  is_published boolean not null default false,
  label text not null check (label in ('Self-directed portfolio project', 'Portfolio case study', 'Client project')),
  date_label text not null check (char_length(date_label) between 1 and 60),
  title text not null check (char_length(title) between 1 and 200),
  short_title text not null check (char_length(short_title) between 1 and 120),
  one_line_summary text not null check (char_length(one_line_summary) between 1 and 300),
  tool_tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tool_tags) = 'array'),
  categories jsonb not null default '[]'::jsonb check (jsonb_typeof(categories) = 'array'),
  cover_variant text not null default 'image' check (cover_variant in ('image', 'summit-graphic')),
  cover_image_path text check (cover_image_path is null or char_length(cover_image_path) <= 500),
  cover_image_url text check (public.is_safe_url(cover_image_url) and (cover_image_url is null or char_length(cover_image_url) <= 1000)),
  cover_image_alt text not null default '' check (char_length(cover_image_alt) <= 300),
  role text not null default '' check (char_length(role) <= 240),
  tools jsonb not null default '[]'::jsonb check (jsonb_typeof(tools) = 'array'),
  objective text not null default '' check (char_length(objective) <= 1500),
  challenge text not null default '' check (char_length(challenge) <= 1500),
  biggest_challenge_overcome text not null default '' check (char_length(biggest_challenge_overcome) <= 600),
  approach text not null default '' check (char_length(approach) <= 2500),
  key_figures jsonb not null default '[]'::jsonb check (jsonb_typeof(key_figures) = 'array'),
  key_figures_note text not null default '' check (char_length(key_figures_note) <= 600),
  responsibilities jsonb not null default '[]'::jsonb check (jsonb_typeof(responsibilities) = 'array'),
  deliverables_heading text not null default 'Deliverables' check (char_length(deliverables_heading) between 1 and 120),
  deliverables jsonb not null default '[]'::jsonb check (jsonb_typeof(deliverables) = 'array'),
  limits jsonb not null default '[]'::jsonb check (jsonb_typeof(limits) = 'array'),
  case_study_pdf_path text check (case_study_pdf_path is null or char_length(case_study_pdf_path) <= 500),
  case_study_pdf_url text check (public.is_safe_url(case_study_pdf_url) and (case_study_pdf_url is null or char_length(case_study_pdf_url) <= 1000)),
  case_study_pdf_filename text check (case_study_pdf_filename is null or char_length(case_study_pdf_filename) <= 180),
  walkthrough_title text not null default 'Visual walkthrough' check (char_length(walkthrough_title) <= 160),
  walkthrough_subtitle text not null default '' check (char_length(walkthrough_subtitle) <= 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

-- Public sees ONLY published projects; verified aal2 admin sees published AND drafts
drop policy if exists "projects_select_published_or_admin" on public.projects;
create policy "projects_select_published_or_admin"
  on public.projects for select
  to anon, authenticated
  using (is_published = true or public.is_verified_admin());

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert"
  on public.projects for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update"
  on public.projects for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete"
  on public.projects for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 7. Project screenshots (draft screenshots stay strictly private!)
-- -----------------------------------------------------------------------------
create table if not exists public.project_screenshots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  section_key text not null default 'general' check (char_length(section_key) between 1 and 80),
  file_path text check (file_path is null or char_length(file_path) <= 500),
  image_url text not null check (public.is_safe_url(image_url) and char_length(image_url) <= 1000),
  alt text not null check (char_length(alt) between 1 and 400),
  caption text not null check (char_length(caption) between 1 and 600),
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);

create index if not exists idx_project_screenshots_project_id
  on public.project_screenshots(project_id, sort_order);

alter table public.project_screenshots enable row level security;

drop policy if exists "screenshots_select_published_or_admin" on public.project_screenshots;
create policy "screenshots_select_published_or_admin"
  on public.project_screenshots for select
  to anon, authenticated
  using (
    public.is_verified_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_screenshots.project_id
        and p.is_published = true
    )
  );

drop policy if exists "screenshots_admin_insert" on public.project_screenshots;
create policy "screenshots_admin_insert"
  on public.project_screenshots for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "screenshots_admin_update" on public.project_screenshots;
create policy "screenshots_admin_update"
  on public.project_screenshots for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "screenshots_admin_delete" on public.project_screenshots;
create policy "screenshots_admin_delete"
  on public.project_screenshots for delete
  to authenticated
  using (public.is_verified_admin());

-- -----------------------------------------------------------------------------
-- 8. Storage buckets & strict RLS (no SVG, no HTML, capped sizes)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-public',
  'portfolio-public',
  true,
  15728640, -- 15 MB max (PDFs up to 15 MB; images capped at 5 MB in app + policy below)
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 15728640,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-drafts',
  'portfolio-drafts',
  false, -- Strictly private bucket for draft project files
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

-- Storage RLS policies for portfolio-public
drop policy if exists "public_bucket_read" on storage.objects;
create policy "public_bucket_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-public');

drop policy if exists "public_bucket_admin_insert" on storage.objects;
create policy "public_bucket_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-public'
    and public.is_verified_admin()
    and (
      lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'pdf')
    )
  );

drop policy if exists "public_bucket_admin_update" on storage.objects;
create policy "public_bucket_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-public' and public.is_verified_admin())
  with check (
    bucket_id = 'portfolio-public'
    and public.is_verified_admin()
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'pdf')
  );

drop policy if exists "public_bucket_admin_delete" on storage.objects;
create policy "public_bucket_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-public' and public.is_verified_admin());

-- Storage RLS policies for portfolio-drafts (PRIVATE: admin + aal2 ONLY even for SELECT!)
drop policy if exists "drafts_bucket_admin_select" on storage.objects;
create policy "drafts_bucket_admin_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'portfolio-drafts' and public.is_verified_admin());

drop policy if exists "drafts_bucket_admin_insert" on storage.objects;
create policy "drafts_bucket_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-drafts'
    and public.is_verified_admin()
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'pdf')
  );

drop policy if exists "drafts_bucket_admin_update" on storage.objects;
create policy "drafts_bucket_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-drafts' and public.is_verified_admin())
  with check (
    bucket_id = 'portfolio-drafts'
    and public.is_verified_admin()
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'pdf')
  );

drop policy if exists "drafts_bucket_admin_delete" on storage.objects;
create policy "drafts_bucket_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-drafts' and public.is_verified_admin());
