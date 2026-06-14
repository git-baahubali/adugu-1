-- Adugu schema. Run this in the Supabase SQL editor (SQL → New query → paste → Run).
-- Every table is owned by a user and protected with Row-Level Security.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text,
  target_date date,
  status      text not null default 'active' check (status in ('active','done','archived')),
  created_at  timestamptz not null default now()
);

create table if not exists public.goal_steps (
  id         uuid primary key default gen_random_uuid(),
  goal_id    uuid not null references public.goals (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null,
  done       boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.affirmations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  text       text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.journal_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  content    text not null default '',
  mood       smallint check (mood between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create table if not exists public.progress_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  goal_id    uuid references public.goals (id) on delete set null,
  event_type text not null check (event_type in ('step_done','journal_written','goal_done')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row-Level Security: a user can only see/touch their own rows
-- ---------------------------------------------------------------------------

alter table public.goals           enable row level security;
alter table public.goal_steps      enable row level security;
alter table public.affirmations    enable row level security;
alter table public.journal_entries enable row level security;
alter table public.progress_log    enable row level security;

do $$
declare t text;
begin
  foreach t in array array['goals','goal_steps','affirmations','journal_entries','progress_log']
  loop
    execute format('drop policy if exists own_select on public.%I;', t);
    execute format('drop policy if exists own_insert on public.%I;', t);
    execute format('drop policy if exists own_update on public.%I;', t);
    execute format('drop policy if exists own_delete on public.%I;', t);

    execute format('create policy own_select on public.%I for select using (auth.uid() = user_id);', t);
    execute format('create policy own_insert on public.%I for insert with check (auth.uid() = user_id);', t);
    execute format('create policy own_update on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);', t);
    execute format('create policy own_delete on public.%I for delete using (auth.uid() = user_id);', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Seed default affirmations for every new user (attachment-work themed)
-- ---------------------------------------------------------------------------

create or replace function public.seed_affirmations()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.affirmations (user_id, text) values
    (new.id, 'My peace does not depend on one person''s mood.'),
    (new.id, 'Distance is not an emergency. I can sit with the discomfort.'),
    (new.id, 'I am building a life full of many good things, not one.'),
    (new.id, 'I do not need to over-function to be worthy of love.'),
    (new.id, 'I keep my promises to myself first.'),
    (new.id, 'My worth is not up for negotiation today.'),
    (new.id, 'I can feel the urge and not act on it.');
  return new;
end $$;

drop trigger if exists on_auth_user_created_seed on auth.users;
create trigger on_auth_user_created_seed
  after insert on auth.users
  for each row execute function public.seed_affirmations();

-- Helpful indexes
create index if not exists idx_goal_steps_goal on public.goal_steps (goal_id);
create index if not exists idx_progress_user_date on public.progress_log (user_id, created_at);
create index if not exists idx_journal_user_date on public.journal_entries (user_id, entry_date desc);
