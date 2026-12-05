-- Run in Supabase SQL Editor. RLS is on with no policies: only the server (service role) can read or write.
create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_key text unique not null,
  plan_active boolean not null default false,
  cycle_start timestamptz,
  cycle_end timestamptz,
  gens_used int not null default 0,
  spent_paise int not null default 0,
  prefs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists resumes (
  user_id uuid primary key references app_users(id) on delete cascade,
  filename text,
  text text not null,
  updated_at timestamptz not null default now()
);
create table if not exists cvs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  role text, company text, filename text not null,
  jd text, content jsonb not null,
  template text not null default 'modern',
  status text not null default 'tailored',
  saved boolean not null default false,
  cost_paise int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists cvs_user_idx on cvs(user_id, created_at desc);
create table if not exists usage_events (
  id bigserial primary key,
  user_id uuid references app_users(id) on delete cascade,
  stage text, input_tokens int, cache_write int, cache_read int, output_tokens int,
  cost_paise int, created_at timestamptz not null default now()
);
alter table app_users enable row level security;
alter table resumes enable row level security;
alter table cvs enable row level security;
alter table usage_events enable row level security;

-- v8: free guest run (one per IP)
create table if not exists guest_runs (
  id uuid primary key default gen_random_uuid(),
  ip_hash text unique not null,
  resume_filename text, resume_text text, jd text,
  role text, company text, filename text,
  content jsonb not null default '{}'::jsonb,
  cost_paise int not null default 0,
  claimed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table guest_runs enable row level security;

-- v16: old styles now open as classic
update cvs set template = 'classic' where template in ('minimal','timeline','modern','bold');
