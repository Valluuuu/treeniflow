-- ============================================================================
-- TreeniFlow — Supabase Database Schema & Row Level Security (RLS)
-- ============================================================================
-- TÄRKEÄ ASETUS (IMPORTANT):
-- Koska TreeniFlow käyttää käyttäjänimeä ilman oikeaa sähköpostivahvistusta
-- (<käyttäjänimi>@treeniflow.local), poista sähköpostivahvistus käytöstä:
-- Supabase Dashboard -> Authentication -> Providers -> Email -> Confirm email: OFF
-- ============================================================================

create extension if not exists pgcrypto;

-- Helper function to automatically update updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. custom_exercises
-- ----------------------------------------------------------------------------
create table if not exists public.custom_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  muscle_group text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_custom_exercises_user_id
  on public.custom_exercises (user_id, created_at desc);

alter table public.custom_exercises enable row level security;

create policy "Users can view own custom exercises"
  on public.custom_exercises
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own custom exercises"
  on public.custom_exercises
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own custom exercises"
  on public.custom_exercises
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own custom exercises"
  on public.custom_exercises
  for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 2. exercise_notes
-- ----------------------------------------------------------------------------
create table if not exists public.exercise_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_key text not null,
  note text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, exercise_key)
);

create index if not exists idx_exercise_notes_user_key
  on public.exercise_notes (user_id, exercise_key);

drop trigger if exists set_exercise_notes_updated_at on public.exercise_notes;
create trigger set_exercise_notes_updated_at
  before update on public.exercise_notes
  for each row
  execute function public.handle_updated_at();

alter table public.exercise_notes enable row level security;

create policy "Users can view own exercise notes"
  on public.exercise_notes
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own exercise notes"
  on public.exercise_notes
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own exercise notes"
  on public.exercise_notes
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own exercise notes"
  on public.exercise_notes
  for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. workout_templates
-- ----------------------------------------------------------------------------
create table if not exists public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_workout_templates_user_id
  on public.workout_templates (user_id, updated_at desc);

drop trigger if exists set_workout_templates_updated_at on public.workout_templates;
create trigger set_workout_templates_updated_at
  before update on public.workout_templates
  for each row
  execute function public.handle_updated_at();

alter table public.workout_templates enable row level security;

create policy "Users can view own workout templates"
  on public.workout_templates
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own workout templates"
  on public.workout_templates
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own workout templates"
  on public.workout_templates
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own workout templates"
  on public.workout_templates
  for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. workout_sessions
-- ----------------------------------------------------------------------------
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references public.workout_templates(id) on delete set null,
  template_name text not null,
  started_at timestamptz not null,
  completed_at timestamptz not null default now(),
  entries jsonb not null default '[]'::jsonb
);

create index if not exists idx_workout_sessions_user_completed
  on public.workout_sessions (user_id, completed_at desc);

alter table public.workout_sessions enable row level security;

create policy "Users can view own workout sessions"
  on public.workout_sessions
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own workout sessions"
  on public.workout_sessions
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own workout sessions"
  on public.workout_sessions
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own workout sessions"
  on public.workout_sessions
  for delete
  using (auth.uid() = user_id);
