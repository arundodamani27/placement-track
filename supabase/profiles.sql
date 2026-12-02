-- PlacementTrack: student profiles (the senior ↔ junior bridge).
-- Run once in the Supabase dashboard → SQL Editor, after admin-approval.sql.
-- Safe to run again.
--
-- Everything in a profile, including the optional LinkedIn and contact email,
-- is visible to every signed-in @sjec.ac.in account. The profile form says so.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  branch text check (char_length(branch) <= 60),
  graduation_year integer check (graduation_year between 2000 and 2100),
  placed_company text check (char_length(placed_company) <= 150),
  bio text check (char_length(bio) <= 1000),
  linkedin_url text check (char_length(linkedin_url) <= 300),
  contact_email text check (char_length(contact_email) <= 200),
  open_to_help boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Signed-in college accounts can read profiles.
drop policy if exists "SJEC students can read profiles" on public.profiles;
create policy "SJEC students can read profiles" on public.profiles
  for select to authenticated
  using ((auth.jwt() ->> 'email') ilike '%@sjec.ac.in');

-- Each student manages only their own profile.
drop policy if exists "Students can create own profile" on public.profiles;
create policy "Students can create own profile" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "Students can update own profile" on public.profiles;
create policy "Students can update own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Keep updated_at current.
create or replace function public.profiles_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.profiles_touch_updated_at();

-- Create a profile automatically when someone registers,
-- using the name they typed on the register page.
create or replace function public.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

-- Give everyone who registered before this script a profile too.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data ->> 'full_name', '')
from auth.users
on conflict (id) do nothing;
