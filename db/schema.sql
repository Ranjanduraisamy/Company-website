-- Already applied to the Neon "production" branch. Kept here as the record of it (run once on a new branch,
-- after enabling Neon Auth and the Data API).
create table public.quote_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null default (auth.user_id())::uuid references neon_auth."user" (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  company text not null check (char_length(company) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text not null check (char_length(phone) between 10 and 20),
  product text not null check (char_length(product) between 1 and 200),
  message text not null default '' check (char_length(message) <= 5000)
);

alter table public.quote_requests enable row level security;

revoke all on public.quote_requests from public, anonymous, authenticated;
grant usage on schema public to authenticated;
grant insert (name, company, email, phone, product, message), select on public.quote_requests to authenticated;

create policy "Customers add their own requests" on public.quote_requests
  for insert to authenticated with check ((select auth.user_id())::uuid = user_id);
create policy "Customers read their own requests" on public.quote_requests
  for select to authenticated using ((select auth.user_id())::uuid = user_id);
