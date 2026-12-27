-- Run once in Supabase: SQL Editor → New query → paste → Run.
create table public.quote_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  company text not null check (char_length(company) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text not null check (char_length(phone) between 10 and 20),
  product text not null check (char_length(product) between 1 and 200),
  message text not null default '' check (char_length(message) <= 5000)
);

alter table public.quote_requests enable row level security;

revoke all on public.quote_requests from anon, authenticated;
grant insert, select on public.quote_requests to authenticated;

create policy "Customers add their own requests" on public.quote_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Customers read their own requests" on public.quote_requests
  for select to authenticated using ((select auth.uid()) = user_id);
