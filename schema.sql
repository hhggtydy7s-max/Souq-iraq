create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  created_at timestamptz default now()
);
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  price numeric not null check (price >= 0),
  city text not null,
  description text default '',
  whatsapp text,
  created_at timestamptz default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references auth.users(id) on delete cascade,
  receiver_id uuid references auth.users(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.messages enable row level security;
create policy "Profiles are viewable" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Listings are public to read" on public.listings for select using (true);
create policy "Authenticated users create listings" on public.listings for insert with check (auth.uid() = user_id);
create policy "Owners update listings" on public.listings for update using (auth.uid() = user_id);
create policy "Owners delete listings" on public.listings for delete using (auth.uid() = user_id);
create policy "Message participants read" on public.messages for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Send own messages" on public.messages for insert with check (auth.uid() = sender_id);