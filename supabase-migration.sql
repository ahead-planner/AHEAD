-- Run this in Supabase Dashboard > SQL Editor.
-- Adds the priority field used by the AHEAD task planner.
alter table public.ahead_tasks
add column if not exists priority text not null default 'Medium';

alter table public.ahead_tasks
drop constraint if exists ahead_tasks_priority_check;

alter table public.ahead_tasks
add constraint ahead_tasks_priority_check
check (priority in ('Low', 'Medium', 'High'));

-- Keep row-level security enabled. Existing user-scoped RLS policies
-- should continue restricting each student to their own task rows.
alter table public.ahead_tasks enable row level security;
