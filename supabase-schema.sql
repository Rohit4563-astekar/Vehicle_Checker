-- Run this in your Supabase SQL Editor

-- Profiles table (auto-created on signup via trigger)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Public read profiles" on profiles for select using (true);
create policy "Users update own profile" on profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Vehicles table
create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  number text not null,
  owner text not null,
  model text not null,
  type text not null default 'Car',
  registration_date date not null,
  status text not null default 'Active',
  rc_status text not null default 'Valid',
  rc_expiry date,
  insurance_status text not null default 'Valid',
  insurance_expiry date,
  insurance_company text,
  insurance_policy text,
  puc_status text not null default 'Valid',
  puc_expiry date,
  fitness_status text not null default 'Valid',
  fitness_expiry date,
  fuel_type text default 'Petrol',
  engine_number text,
  chassis_number text,
  rto_code text,
  created_at timestamptz default now()
);

-- Fines table (vehicle_id optional — admin adds by number plate)
create table if not exists fines (
  id uuid primary key default gen_random_uuid(),
  vehicle_number text not null,
  vehicle_id uuid references vehicles(id) on delete set null,
  user_id uuid references auth.users(id) on delete cascade,
  date date not null,
  location text not null,
  amount integer not null,
  status text not null default 'Unpaid',
  challan_number text,
  violation_image_url text,
  violation_type text,
  created_at timestamptz default now()
);

-- Vehicle history events
create table if not exists history_events (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null,
  detail text not null,
  date date not null,
  extra jsonb,
  created_at timestamptz default now()
);

-- Notifications
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  vehicle_id uuid references vehicles(id) on delete set null,
  type text not null,
  message text not null,
  read boolean default false,
  color text default 'yellow',
  created_at timestamptz default now()
);

-- Trip logs for analytics
create table if not exists trip_logs (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  distance_km integer default 0,
  trips integer default 0,
  created_at timestamptz default now()
);

-- Search history (every vehicle searched on dashboard)
create table if not exists search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  number text not null,
  owner text,
  model text,
  type text,
  registration_date date,
  status text,
  rc_status text,
  rc_expiry date,
  insurance_status text,
  insurance_expiry date,
  insurance_company text,
  insurance_policy text,
  puc_status text,
  puc_expiry date,
  fitness_status text,
  fitness_expiry date,
  fuel_type text,
  engine_number text,
  chassis_number text,
  rto_code text,
  searched_at timestamptz default now()
);

-- RLS policies
alter table vehicles enable row level security;
alter table fines enable row level security;
alter table history_events enable row level security;
alter table notifications enable row level security;
alter table trip_logs enable row level security;
alter table search_history enable row level security;

create policy "Users manage own vehicles" on vehicles for all using (auth.uid() = user_id);
create policy "Users read own fines" on fines for select using (auth.uid() = user_id or user_id is null);
create policy "Users update own fines" on fines for update using (auth.uid() = user_id);
create policy "Admin insert fines" on fines for insert with check (true);
create policy "Admin delete fines" on fines for delete using (true);
create policy "Users manage own history" on history_events for all using (auth.uid() = user_id);
create policy "Users manage own notifications" on notifications for all using (auth.uid() = user_id);
-- Allow admin (any authenticated user) to insert notifications for any user
create policy "Admin insert notifications" on notifications for insert with check (true);
-- Allow admin to delete any notification
create policy "Admin delete notifications" on notifications for delete using (true);
create policy "Users manage own trips" on trip_logs for all using (auth.uid() = user_id);
create policy "Users manage own searches" on search_history for all using (auth.uid() = user_id);

-- Storage bucket for violation images
insert into storage.buckets (id, name, public)
values ('violations', 'violations', true)
on conflict (id) do nothing;

-- Allow anyone to read violation images (public bucket)
create policy "Public read violations" on storage.objects
  for select using (bucket_id = 'violations');

-- Allow authenticated users to upload
create policy "Auth upload violations" on storage.objects
  for insert with check (bucket_id = 'violations' and auth.role() = 'authenticated');

-- Allow authenticated users to delete their uploads
create policy "Auth delete violations" on storage.objects
  for delete using (bucket_id = 'violations' and auth.role() = 'authenticated');

-- Add violation_image_url to existing fines table if upgrading
alter table fines add column if not exists violation_image_url text;
alter table fines add column if not exists violation_type text;
