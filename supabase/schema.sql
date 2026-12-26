-- Cadence Kanban Schema, RLS Policies, and Default Board Seeding

create extension if not exists pgcrypto;

create table if not exists public.columns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  position integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  column_id uuid not null references public.columns(id) on delete cascade,
  title text not null,
  details text not null default '',
  assignee text not null,
  due_date text not null default '',
  status text not null default 'pending' check (status in ('pending', 'incomplete', 'completed')),
  position integer not null,
  created_at timestamptz not null default now()
);

create index if not exists columns_user_pos_idx on public.columns(user_id, position);
create index if not exists cards_column_pos_idx on public.cards(column_id, position);
create index if not exists cards_user_idx on public.cards(user_id);

alter table public.columns enable row level security;
alter table public.cards enable row level security;

drop policy if exists "Users can view own columns" on public.columns;
create policy "Users can view own columns"
  on public.columns for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own columns" on public.columns;
create policy "Users can insert own columns"
  on public.columns for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own columns" on public.columns;
create policy "Users can update own columns"
  on public.columns for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own columns" on public.columns;
create policy "Users can delete own columns"
  on public.columns for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can view own cards" on public.cards;
create policy "Users can view own cards"
  on public.cards for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own cards" on public.cards;
create policy "Users can insert own cards"
  on public.cards for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own cards" on public.cards;
create policy "Users can update own cards"
  on public.cards for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own cards" on public.cards;
create policy "Users can delete own cards"
  on public.cards for delete
  using (auth.uid() = user_id);

create or replace function public.seed_board_for_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  col_backlog uuid;
  col_todo uuid;
  col_progress uuid;
  col_review uuid;
  col_done uuid;
begin
  if target_user_id is null then
    return;
  end if;

  if exists (select 1 from public.columns where user_id = target_user_id) then
    return;
  end if;

  insert into public.columns (user_id, title, position)
  values (target_user_id, 'Backlog', 0)
  returning id into col_backlog;

  insert into public.columns (user_id, title, position)
  values (target_user_id, 'To Do', 1)
  returning id into col_todo;

  insert into public.columns (user_id, title, position)
  values (target_user_id, 'In Progress', 2)
  returning id into col_progress;

  insert into public.columns (user_id, title, position)
  values (target_user_id, 'In Review', 3)
  returning id into col_review;

  insert into public.columns (user_id, title, position)
  values (target_user_id, 'Done', 4)
  returning id into col_done;

  insert into public.cards (user_id, column_id, title, details, assignee, due_date, status, position)
  values
    (
      target_user_id,
      col_backlog,
      'Design telemetry event schema',
      'Define structured event payloads for page views, latency metrics, and error boundaries.',
      'Elena Vance',
      '2027-01-04',
      'pending',
      0
    ),
    (
      target_user_id,
      col_backlog,
      'Audit keyboard navigation flow',
      'Verify tab order, focus rings, and screen reader labels across primary workspace views.',
      'Marcus Chen',
      '2027-01-06',
      'pending',
      1
    ),
    (
      target_user_id,
      col_todo,
      'Implement webhook retry queue',
      'Add exponential backoff with jitter and dead-letter logging for failed outbound hooks.',
      'Priya Nair',
      '2026-12-22',
      'pending',
      0
    ),
    (
      target_user_id,
      col_todo,
      'Refine mobile breakpoint spacing',
      'Tighten card padding and horizontal scroll snapping on viewports below 768px.',
      'Sofia Reyes',
      '2026-12-29',
      'pending',
      1
    ),
    (
      target_user_id,
      col_progress,
      'Optimize Edge caching headers',
      'Configure stale-while-revalidate directives for static assets and regional CDN nodes.',
      'David Ross',
      '2026-12-27',
      'incomplete',
      0
    ),
    (
      target_user_id,
      col_progress,
      'Build release readiness checklist',
      'Consolidate smoke tests, bundle budgets, and rollback procedures for Q1 launch.',
      'Elena Vance',
      '2026-12-30',
      'incomplete',
      1
    ),
    (
      target_user_id,
      col_review,
      'Standardize API error envelopes',
      'Align validation error codes and correlation IDs across public REST endpoints.',
      'Marcus Chen',
      '2026-12-26',
      'incomplete',
      0
    ),
    (
      target_user_id,
      col_done,
      'Upgrade design token palette',
      'Roll out Indigo, Cyan, and Emerald contrast tokens for both Day and Night themes.',
      'Sofia Reyes',
      '2026-12-20',
      'completed',
      0
    ),
    (
      target_user_id,
      col_done,
      'Configure automated E2E runner',
      'Set up headless Chromium test suite to validate critical user workflows before merge.',
      'Priya Nair',
      '2026-12-21',
      'completed',
      1
    );
end;
$$;

create or replace function public.seed_default_board()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.seed_board_for_user(auth.uid());
end;
$$;

grant execute on function public.seed_default_board() to authenticated;

create or replace function public.handle_new_user_board()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.seed_board_for_user(new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_cadence on auth.users;
create trigger on_auth_user_created_cadence
  after insert on auth.users
  for each row execute function public.handle_new_user_board();

create or replace function public.reorder_cards(p_items jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  update public.cards as c
  set
    column_id = (item->>'column_id')::uuid,
    position = (item->>'position')::integer
  from jsonb_array_elements(p_items) as item
  where c.id = (item->>'id')::uuid
    and c.user_id = auth.uid();
end;
$$;

grant execute on function public.reorder_cards(jsonb) to authenticated;
