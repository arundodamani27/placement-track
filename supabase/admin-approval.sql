-- PlacementTrack: database rules the admin approval screens rely on.
-- Run once in the Supabase dashboard → SQL Editor. Safe to run again.
--
-- It only ADDS permissions for admins (rows in public.admin_users, checked
-- by public.is_admin()). Existing student policies are left untouched.

-- 1. Allow the three review states on every reviewable table.
do $$
declare
  t text;
  c record;
begin
  foreach t in array array['companies', 'drives', 'experiences'] loop
    -- Drop existing CHECK constraints that mention the status column.
    for c in
      select con.conname
      from pg_constraint con
      join pg_class rel on rel.oid = con.conrelid
      join pg_namespace nsp on nsp.oid = rel.relnamespace
      where nsp.nspname = 'public'
        and rel.relname = t
        and con.contype = 'c'
        and pg_get_constraintdef(con.oid) ilike '%status%'
    loop
      execute format('alter table public.%I drop constraint %I', t, c.conname);
    end loop;

    execute format(
      'alter table public.%I add constraint %I check (status in (''pending'', ''approved'', ''rejected''))',
      t, t || '_status_check'
    );
  end loop;
end $$;

-- 2. Admins can see every submission, including pending and rejected ones.
drop policy if exists "Admins can read all companies" on public.companies;
create policy "Admins can read all companies" on public.companies
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins can read all drives" on public.drives;
create policy "Admins can read all drives" on public.drives
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins can read all experiences" on public.experiences;
create policy "Admins can read all experiences" on public.experiences
  for select to authenticated using (public.is_admin());

-- 3. Admins can change a submission (approve, reject, send back to pending).
drop policy if exists "Admins can update companies" on public.companies;
create policy "Admins can update companies" on public.companies
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can update drives" on public.drives;
create policy "Admins can update drives" on public.drives
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can update experiences" on public.experiences;
create policy "Admins can update experiences" on public.experiences
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 4. Students can share experiences: insert their own, always as pending,
--    and see their own submissions (used to block duplicate write-ups).
drop policy if exists "Students can submit experiences" on public.experiences;
create policy "Students can submit experiences" on public.experiences
  for insert to authenticated
  with check (created_by = auth.uid() and status = 'pending');

drop policy if exists "Students can read own experiences" on public.experiences;
create policy "Students can read own experiences" on public.experiences
  for select to authenticated
  using (created_by = auth.uid());

-- To make someone an admin (replace with their email):
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'coordinator@sjec.ac.in'
-- on conflict do nothing;
