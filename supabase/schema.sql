-- ============================================================================
-- SHREE VAKRTHONDA FOUNDATION — SUPABASE DATABASE SCHEMA & ZERO-TRUST RLS
-- ============================================================================
-- Fresh, standalone schema for Shree Vakrthonda Foundation (Kadgaon, Maharashtra).
-- Notice: This is an individual social-service initiative, not a registered NGO.
--
-- SECURITY MODEL:
--   • EXACTLY TWO authorized Super Admin accounts:
--       1. varadrajpatil77@gmail.com        (Varadraj Patil — Website Manager)
--       2. shrivakrthondafoundation@gmail.com (Kiran Jotiram Patil — Founder)
--   • Public signup is blocked at BOTH the Auth settings level (recommended)
--     AND via a database trigger on auth.users.
--   • Row Level Security (RLS) is enabled on EVERY table and storage object.
--   • Private applicant data (assistance_applications) and internal donor notes
--     can NEVER be read by anonymous visitors.
--   • Service-role keys are NEVER placed in frontend code.
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. AUTHORIZED SUPER ADMINS (EXACTLY TWO ACCOUNTS — IMMUTABLE ALLOWLIST)
-- ----------------------------------------------------------------------------
create table if not exists public.authorized_admins (
  email text primary key,
  full_name text not null,
  title text not null,
  role text not null default 'super_admin' check (role = 'super_admin'),
  user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint only_two_authorized_emails check (
    lower(email) in (
      'varadrajpatil77@gmail.com',
      'shrivakrthondafoundation@gmail.com'
    )
  )
);

-- Seed the exact two authorized Super Admins (idempotent)
insert into public.authorized_admins (email, full_name, title, role)
values
  ('varadrajpatil77@gmail.com', 'Varadraj Patil', 'Website Manager', 'super_admin'),
  ('shrivakrthondafoundation@gmail.com', 'Kiran Jotiram Patil', 'Founder', 'super_admin')
on conflict (email) do nothing;

-- Automatically link auth.users.id when either authorized admin is created
create or replace function public.enforce_authorized_admin_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) not in (
    'varadrajpatil77@gmail.com',
    'shrivakrthondafoundation@gmail.com'
  ) then
    raise exception 'Public administrator registration is disabled for Shree Vakrthonda Foundation.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_authorized_admin_signup on auth.users;
create trigger trg_enforce_authorized_admin_signup
  before insert on auth.users
  for each row execute function public.enforce_authorized_admin_signup();

create or replace function public.link_authorized_admin_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.authorized_admins
  set user_id = new.id
  where lower(email) = lower(new.email);
  return new;
end;
$$;

drop trigger if exists trg_link_authorized_admin_user on auth.users;
create trigger trg_link_authorized_admin_user
  after insert on auth.users
  for each row execute function public.link_authorized_admin_user();

-- Link any already-existing auth.users rows if SQL is re-run after inviting admins
update public.authorized_admins a
set user_id = u.id
from auth.users u
where lower(a.email) = lower(u.email)
  and a.user_id is null;

-- Helper function used across ALL RLS policies
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.authorized_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and a.role = 'super_admin'
      and auth.role() = 'authenticated'
      and (a.user_id is null or a.user_id = auth.uid())
  );
$$;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. ACTIVITIES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(trim(title_en)) >= 2),
  title_mr text not null default '',
  description_en text not null check (char_length(trim(description_en)) >= 5),
  description_mr text not null default '',
  activity_date date not null default current_date,
  location text not null default 'Kadgaon, Maharashtra',
  image_urls text[] not null default '{}',
  is_published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at
  before update on public.activities
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. GALLERY IMAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(trim(title_en)) >= 2),
  title_mr text not null default '',
  caption_en text not null default '',
  caption_mr text not null default '',
  image_url text not null check (char_length(trim(image_url)) >= 8),
  activity_id uuid references public.activities(id) on delete set null,
  is_published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. DONATIONS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text not null default 'Well-Wisher',
  is_anonymous boolean not null default false,
  amount numeric(12, 2) not null check (amount > 0),
  donation_date date not null default current_date,
  payment_method text not null default 'UPI' check (
    payment_method in ('UPI', 'Bank Transfer', 'Cash', 'Cheque', 'In-Kind Value', 'Other')
  ),
  reference_note text not null default '',
  is_public boolean not null default true,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_donations_updated_at on public.donations;
create trigger trg_donations_updated_at
  before update on public.donations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. EXPENSES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  description_en text not null check (char_length(trim(description_en)) >= 2),
  description_mr text not null default '',
  category text not null default 'Community Support' check (
    category in (
      'Senior Citizen Care',
      'Community Support',
      'Food & Essentials',
      'Medical Assistance',
      'Event Logistics',
      'Operations',
      'Other'
    )
  ),
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null default current_date,
  reference_note text not null default '',
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_expenses_updated_at on public.expenses;
create trigger trg_expenses_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. SENIOR CITIZEN ASSISTANCE APPLICATIONS (PRIVATE — NO PUBLIC READ!)
-- ----------------------------------------------------------------------------
create table if not exists public.assistance_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  age integer not null check (age >= 18 and age <= 125),
  mobile text not null check (char_length(regexp_replace(mobile, '[^0-9]', '', 'g')) >= 10),
  village text not null check (char_length(trim(village)) >= 2),
  address text not null check (char_length(trim(address)) >= 5),
  assistance_required text not null check (char_length(trim(assistance_required)) >= 2),
  additional_info text not null default '',
  status text not null default 'pending' check (
    status in ('pending', 'under_review', 'approved', 'assisted', 'closed')
  ),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_assistance_applications_updated_at on public.assistance_applications;
create trigger trg_assistance_applications_updated_at
  before update on public.assistance_applications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. ANNOUNCEMENTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(trim(title_en)) >= 2),
  title_mr text not null default '',
  body_en text not null default '',
  body_mr text not null default '',
  is_active boolean not null default true,
  priority integer not null default 1,
  published_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. SITE SETTINGS / EDITABLE WEBSITE CONTENT TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value)
values
  ('founder_profile', jsonb_build_object(
    'photo_url', '',
    'bio_en', '',
    'bio_mr', ''
  )),
  ('donation_details', jsonb_build_object(
    'upi_id', '',
    'upi_name', '',
    'qr_image_url', '',
    'bank_name', '',
    'account_holder', '',
    'account_number', '',
    'ifsc_code', '',
    'branch', '',
    'note_en', 'Official bank and UPI details will be published here once confirmed.',
    'note_mr', 'अधिकृत बँक आणि UPI तपशील निश्चित झाल्यावर येथे प्रकाशित केले जातील.'
  )),
  ('contact_info', jsonb_build_object(
    'address_en', 'Kadgaon, Maharashtra, India',
    'address_mr', 'कडगाव, महाराष्ट्र, भारत',
    'email', 'kiranjpatil2013@gmail.com',
    'phone', '9922052452',
    'office_hours_en', 'Available for community inquiries by phone or email.',
    'office_hours_mr', 'समुदाय चौकशीसाठी फोन किंवा ईमेलद्वारे संपर्क साधावा.'
  ))
on conflict (key) do nothing;

-- ----------------------------------------------------------------------------
-- 9. SAFE PUBLIC FINANCIAL VIEWS & RPC (REAL DB CALCULATIONS, NO PRIVATE NOTES)
-- ----------------------------------------------------------------------------
create or replace view public.public_donations as
select
  id,
  case when is_anonymous then 'Anonymous Well-Wisher' else donor_name end as donor_name,
  is_anonymous,
  amount,
  donation_date,
  payment_method,
  created_at
from public.donations
where is_public = true;

create or replace view public.public_expenses as
select
  id,
  description_en,
  description_mr,
  category,
  amount,
  expense_date,
  created_at
from public.expenses;

create or replace function public.get_financial_summary()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'total_donations', coalesce((select sum(amount) from public.donations), 0),
    'total_expenses', coalesce((select sum(amount) from public.expenses), 0),
    'remaining_balance',
      coalesce((select sum(amount) from public.donations), 0)
      - coalesce((select sum(amount) from public.expenses), 0),
    'donation_count', (select count(*) from public.donations),
    'expense_count', (select count(*) from public.expenses),
    'last_updated', greatest(
      coalesce((select max(updated_at) from public.donations), '1970-01-01'::timestamptz),
      coalesce((select max(updated_at) from public.expenses), '1970-01-01'::timestamptz)
    )
  );
$$;

-- Note: Views default to security invoker in Postgres 15+ if set; let's grant
-- explicit access via security definer or safe SELECT grants.
grant select on public.public_donations to anon, authenticated;
grant select on public.public_expenses to anon, authenticated;
grant execute on function public.get_financial_summary() to anon, authenticated;
grant execute on function public.is_super_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 10. ENABLE ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ----------------------------------------------------------------------------
alter table public.authorized_admins enable row level security;
alter table public.activities enable row level security;
alter table public.gallery_images enable row level security;
alter table public.donations enable row level security;
alter table public.expenses enable row level security;
alter table public.assistance_applications enable row level security;
alter table public.announcements enable row level security;
alter table public.site_settings enable row level security;

-- authorized_admins: only super admins can read; NO client can insert/update/delete
drop policy if exists "admins_select_own_or_all" on public.authorized_admins;
create policy "admins_select_own_or_all"
  on public.authorized_admins for select
  to authenticated
  using (public.is_super_admin());

-- activities: public reads published; super admins manage all
drop policy if exists "activities_public_read" on public.activities;
create policy "activities_public_read"
  on public.activities for select
  to anon, authenticated
  using (is_published = true or public.is_super_admin());

drop policy if exists "activities_admin_insert" on public.activities;
create policy "activities_admin_insert"
  on public.activities for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "activities_admin_update" on public.activities;
create policy "activities_admin_update"
  on public.activities for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "activities_admin_delete" on public.activities;
create policy "activities_admin_delete"
  on public.activities for delete
  to authenticated
  using (public.is_super_admin());

-- gallery_images: public reads published; super admins manage all
drop policy if exists "gallery_public_read" on public.gallery_images;
create policy "gallery_public_read"
  on public.gallery_images for select
  to anon, authenticated
  using (is_published = true or public.is_super_admin());

drop policy if exists "gallery_admin_insert" on public.gallery_images;
create policy "gallery_admin_insert"
  on public.gallery_images for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "gallery_admin_update" on public.gallery_images;
create policy "gallery_admin_update"
  on public.gallery_images for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "gallery_admin_delete" on public.gallery_images;
create policy "gallery_admin_delete"
  on public.gallery_images for delete
  to authenticated
  using (public.is_super_admin());

-- donations: raw table SELECT is strictly for super admins (protects reference_note & metadata).
-- Public visitors read ONLY sanitized fields via public.public_donations view and get_financial_summary().
drop policy if exists "donations_public_read_flag" on public.donations;
create policy "donations_admin_select"
  on public.donations for select
  to authenticated
  using (public.is_super_admin());

drop policy if exists "donations_admin_insert" on public.donations;
create policy "donations_admin_insert"
  on public.donations for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "donations_admin_update" on public.donations;
create policy "donations_admin_update"
  on public.donations for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "donations_admin_delete" on public.donations;
create policy "donations_admin_delete"
  on public.donations for delete
  to authenticated
  using (public.is_super_admin());

-- expenses: raw table SELECT is strictly for super admins (protects reference_note & metadata).
-- Public visitors read ONLY sanitized fields via public.public_expenses view.
drop policy if exists "expenses_public_read" on public.expenses;
create policy "expenses_admin_select"
  on public.expenses for select
  to authenticated
  using (public.is_super_admin());

drop policy if exists "expenses_admin_insert" on public.expenses;
create policy "expenses_admin_insert"
  on public.expenses for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "expenses_admin_update" on public.expenses;
create policy "expenses_admin_update"
  on public.expenses for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "expenses_admin_delete" on public.expenses;
create policy "expenses_admin_delete"
  on public.expenses for delete
  to authenticated
  using (public.is_super_admin());

-- assistance_applications: public can ONLY INSERT pending applications; NO public read/edit/delete!
drop policy if exists "assistance_public_submit" on public.assistance_applications;
create policy "assistance_public_submit"
  on public.assistance_applications for insert
  to anon, authenticated
  with check (status = 'pending' and admin_notes = '');

drop policy if exists "assistance_admin_select" on public.assistance_applications;
create policy "assistance_admin_select"
  on public.assistance_applications for select
  to authenticated
  using (public.is_super_admin());

drop policy if exists "assistance_admin_update" on public.assistance_applications;
create policy "assistance_admin_update"
  on public.assistance_applications for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "assistance_admin_delete" on public.assistance_applications;
create policy "assistance_admin_delete"
  on public.assistance_applications for delete
  to authenticated
  using (public.is_super_admin());

-- announcements: public reads active; super admins manage all
drop policy if exists "announcements_public_read" on public.announcements;
create policy "announcements_public_read"
  on public.announcements for select
  to anon, authenticated
  using (is_active = true or public.is_super_admin());

drop policy if exists "announcements_admin_insert" on public.announcements;
create policy "announcements_admin_insert"
  on public.announcements for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "announcements_admin_update" on public.announcements;
create policy "announcements_admin_update"
  on public.announcements for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "announcements_admin_delete" on public.announcements;
create policy "announcements_admin_delete"
  on public.announcements for delete
  to authenticated
  using (public.is_super_admin());

-- site_settings: public reads; super admins insert/update
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_insert" on public.site_settings;
create policy "site_settings_admin_insert"
  on public.site_settings for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update"
  on public.site_settings for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 11. STORAGE BUCKET FOR ACTIVITY PHOTOS, GALLERY, FOUNDER PHOTO & QR CODE
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'foundation-media',
  'foundation-media',
  true,
  5242880, -- 5 MB max per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'foundation-media');

drop policy if exists "media_admin_upload" on storage.objects;
create policy "media_admin_upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'foundation-media' and public.is_super_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'foundation-media' and public.is_super_admin())
  with check (bucket_id = 'foundation-media' and public.is_super_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'foundation-media' and public.is_super_admin());
