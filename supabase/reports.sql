-- Community scam reports. Run once in the Supabase SQL Editor.
create table reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company text not null check (char_length(company) between 2 and 100),
  details text not null check (char_length(details) between 20 and 1000),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
grant select, insert on reports to authenticated;
-- Students add reports that start hidden. They see approved ones and their own.
create policy "add own" on reports for insert to authenticated with check (user_id = auth.uid() and approved = false);
create policy "read approved or own" on reports for select to authenticated using (approved or user_id = auth.uid());
-- No update policy: only you can approve, in the Table Editor.
