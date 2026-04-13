-- Venus Nails — Supabase Schema
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Clients table
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  name text,
  stamps integer default 0,
  total_stamps_earned integer default 0,
  created_at timestamptz default now()
);

-- Stamp events history
create table if not exists stamp_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  type text not null check (type in ('stamp', 'redeem')),
  created_at timestamptz default now()
);

-- Row Level Security
alter table clients enable row level security;
alter table stamp_events enable row level security;

-- Clients: anyone can read (needed for realtime + anon client lookup)
create policy "clients_read" on clients
  for select using (true);

-- stamp_events: anyone can read
create policy "stamp_events_read" on stamp_events
  for select using (true);

-- Enable Realtime on clients table
-- Run this separately if the above doesn't enable it:
-- ALTER PUBLICATION supabase_realtime ADD TABLE clients;
