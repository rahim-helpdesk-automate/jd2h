-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Profiles: extends Supabase auth.users
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  company_name text,
  phone text,
  created_at timestamptz default now()
);

-- Intake sessions: each run of the 15-question wizard
create table intake_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles on delete cascade not null,
  answers jsonb default '{}'::jsonb,
  status text default 'in_progress' check (status in ('in_progress', 'complete')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Blueprints: AI-generated output tied to a completed session
create table blueprints (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid references intake_sessions on delete cascade not null,
  user_id uuid references profiles on delete cascade not null,
  content jsonb not null,
  downloaded_at timestamptz,
  created_at timestamptz default now()
);

-- Leads: captured via the gating modal (may precede full auth)
create table leads (
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  full_name text,
  company_name text,
  phone text,
  blueprint_id uuid references blueprints on delete set null,
  matched_at timestamptz,
  created_at timestamptz default now()
);

-- Auto-create profile on new user sign-up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Updated_at trigger for intake_sessions
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger intake_sessions_updated_at
  before update on intake_sessions
  for each row execute procedure update_updated_at();

-- Row Level Security
alter table profiles enable row level security;
alter table intake_sessions enable row level security;
alter table blueprints enable row level security;
alter table leads enable row level security;

-- Profiles: users can only read/update their own
create policy "profiles_own" on profiles for all using (auth.uid() = id);

-- Intake sessions: users can only access their own
create policy "sessions_own" on intake_sessions for all using (auth.uid() = user_id);

-- Blueprints: users can only access their own
create policy "blueprints_own" on blueprints for all using (auth.uid() = user_id);

-- Leads: insert only (service role for reads)
create policy "leads_insert" on leads for insert with check (true);
