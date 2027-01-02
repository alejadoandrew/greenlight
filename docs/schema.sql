-- 1. Profiles: one row per signed-up user
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  created_at timestamptz not null default now()
);

-- 2. Projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  description text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Project members (role lives here, per project)
create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('lead', 'tester', 'developer')),
  added_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

-- 4. Test cases
create table public.test_cases (
  id uuid primary key default gen_random_uuid(),
  ref_no bigint generated always as identity unique,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  preconditions text,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'critical')),
  test_type text not null default 'functional'
    check (test_type in ('functional', 'regression', 'smoke', 'integration', 'api', 'uat', 'other')),
  status text not null default 'draft'
    check (status in ('draft', 'ready', 'archived')),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Test steps (deferrable unique lets you reorder steps without conflicts)
create table public.test_steps (
  id uuid primary key default gen_random_uuid(),
  test_case_id uuid not null references public.test_cases (id) on delete cascade,
  step_order int not null check (step_order > 0),
  action text not null,
  expected_result text not null,
  unique (test_case_id, step_order) deferrable initially deferred
);

-- 6. Test runs
create table public.test_runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  build_version text,
  environment text,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed')),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 7. Test results (one per test case per run; history = past runs)
create table public.test_results (
  id uuid primary key default gen_random_uuid(),
  test_run_id uuid not null references public.test_runs (id) on delete cascade,
  test_case_id uuid not null references public.test_cases (id) on delete restrict,
  status text not null default 'not_executed'
    check (status in ('not_executed', 'passed', 'failed', 'blocked')),
  actual_result text,
  comment text,
  executed_by uuid references public.profiles (id),
  executed_at timestamptz,
  unique (test_run_id, test_case_id)
);

-- 8. Defects
create table public.defects (
  id uuid primary key default gen_random_uuid(),
  ref_no bigint generated always as identity unique,
  project_id uuid not null references public.projects (id) on delete cascade,
  test_result_id uuid references public.test_results (id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  steps_to_reproduce text,
  expected_result text,
  actual_result text,
  severity text not null default 'medium'
    check (severity in ('low', 'medium', 'high', 'critical')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'ready_for_retest', 'closed', 'reopened')),
  reported_by uuid not null default auth.uid() references public.profiles (id),
  assigned_to uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- Indexes on columns used for filtering and joins
create index on public.project_members (user_id);
create index on public.test_cases (project_id);
create index on public.test_runs (project_id);
create index on public.test_results (test_case_id);
create index on public.defects (project_id);
create index on public.defects (assigned_to);
create index on public.defects (test_result_id);

-- Keep updated_at current
create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger test_cases_set_updated_at
  before update on public.test_cases
  for each row execute function public.set_updated_at();

create trigger defects_set_updated_at
  before update on public.defects
  for each row execute function public.set_updated_at();

-- Create a profile automatically when someone signs up
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Make the project creator its Lead automatically
create function public.add_project_creator()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.created_by, 'lead');
  return new;
end;
$$;

create trigger on_project_created
  after insert on public.projects
  for each row execute function public.add_project_creator();

  -- Helper functions
create function public.is_project_member(p_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project_id
      and user_id = (select auth.uid())
  );
$$;

create function public.has_project_role(p_project_id uuid, p_roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project_id
      and user_id = (select auth.uid())
      and role = any (p_roles)
  );
$$;

-- RLS should already be on (you ticked the box), but be explicit
alter table public.profiles        enable row level security;
alter table public.projects        enable row level security;
alter table public.project_members enable row level security;
alter table public.test_cases      enable row level security;
alter table public.test_steps      enable row level security;
alter table public.test_runs       enable row level security;
alter table public.test_results    enable row level security;
alter table public.defects         enable row level security;

-- PROFILES
create policy "profiles: users read their own and teammates"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1 from public.project_members pm
      where pm.user_id = profiles.id
        and public.is_project_member(pm.project_id)
    )
  );
  create policy "profiles: users update their own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- PROJECTS (creator check lets insert-then-return work before the Lead row exists)
create policy "projects: members can read"
  on public.projects for select to authenticated
  using (created_by = (select auth.uid()) or public.is_project_member(id));
create policy "projects: signed-in users can create"
  on public.projects for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "projects: leads can update"
  on public.projects for update to authenticated
  using (public.has_project_role(id, array['lead']))
  with check (public.has_project_role(id, array['lead']));

-- PROJECT MEMBERS
create policy "members: members can read"
  on public.project_members for select to authenticated
  using (public.is_project_member(project_id));
create policy "members: leads can add"
  on public.project_members for insert to authenticated
  with check (public.has_project_role(project_id, array['lead']));
create policy "members: leads can change roles"
  on public.project_members for update to authenticated
  using (public.has_project_role(project_id, array['lead']))
  with check (public.has_project_role(project_id, array['lead']));
create policy "members: leads can remove"
  on public.project_members for delete to authenticated
  using (public.has_project_role(project_id, array['lead']));

-- TEST CASES
create policy "test_cases: members can read"
  on public.test_cases for select to authenticated
  using (public.is_project_member(project_id));
create policy "test_cases: leads and testers can create"
  on public.test_cases for insert to authenticated
  with check (
    public.has_project_role(project_id, array['lead', 'tester'])
    and created_by = (select auth.uid())
  );
create policy "test_cases: leads and testers can update"
  on public.test_cases for update to authenticated
  using (public.has_project_role(project_id, array['lead', 'tester']))
  with check (public.has_project_role(project_id, array['lead', 'tester']));

-- TEST STEPS (no project_id column, so check through the parent test case)
create policy "test_steps: members can read"
  on public.test_steps for select to authenticated
  using (exists (
    select 1 from public.test_cases tc
    where tc.id = test_case_id and public.is_project_member(tc.project_id)
  ));
create policy "test_steps: leads and testers can write"
  on public.test_steps for all to authenticated
  using (exists (
    select 1 from public.test_cases tc
    where tc.id = test_case_id
      and public.has_project_role(tc.project_id, array['lead', 'tester'])
  ))
  with check (exists (
    select 1 from public.test_cases tc
    where tc.id = test_case_id
      and public.has_project_role(tc.project_id, array['lead', 'tester'])
  ));

-- TEST RUNS
create policy "test_runs: members can read"
  on public.test_runs for select to authenticated
  using (public.is_project_member(project_id));
create policy "test_runs: leads and testers can create"
  on public.test_runs for insert to authenticated
  with check (
    public.has_project_role(project_id, array['lead', 'tester'])
    and created_by = (select auth.uid())
  );
create policy "test_runs: leads and testers can update"
  on public.test_runs for update to authenticated
  using (
    status = 'in_progress'
    and public.has_project_role(project_id, array['lead', 'tester'])
  )
  with check (public.has_project_role(project_id, array['lead', 'tester']));

-- TEST RESULTS (check through the parent run)
create policy "test_results: members can read"
  on public.test_results for select to authenticated
  using (exists (
    select 1 from public.test_runs r
    where r.id = test_run_id and public.is_project_member(r.project_id)
  ));
create policy "test_results: leads and testers can create"
  on public.test_results for insert to authenticated
  with check (exists (
    select 1
    from public.test_runs r
    join public.test_cases tc on tc.project_id = r.project_id
        where r.id = test_run_id
      and r.status = 'in_progress'
      and tc.id = test_case_id
      and public.has_project_role(r.project_id, array['lead', 'tester'])
  ));
create policy "test_results: leads and testers can update"
  on public.test_results for update to authenticated
  using (exists (
    select 1 from public.test_runs r
    where r.id = test_run_id
      and r.status = 'in_progress'
      and public.has_project_role(r.project_id, array['lead', 'tester'])
  ))
  with check (exists (
    select 1 from public.test_runs r
    where r.id = test_run_id
      and r.status = 'in_progress'
      and public.has_project_role(r.project_id, array['lead', 'tester'])
  ));

-- DEFECTS (any member can report and update; developers need to change status)
create policy "defects: members can read"
  on public.defects for select to authenticated
  using (public.is_project_member(project_id));
create policy "defects: members can report"
  on public.defects for insert to authenticated
  with check (
    public.is_project_member(project_id)
    and reported_by = (select auth.uid())
    and (
      test_result_id is null
      or exists (
        select 1
        from public.test_results tr
        join public.test_runs r on r.id = tr.test_run_id
        where tr.id = defects.test_result_id
          and r.project_id = defects.project_id
          and tr.status = 'failed'
      )
    )
  );
create policy "defects: members can update"
  on public.defects for update to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

  create function public.create_test_run(
  p_project_id uuid,
  p_name text,
  p_build_version text,
  p_environment text,
  p_test_case_ids uuid[]
)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_run_id uuid;
begin
  insert into public.test_runs (project_id, name, build_version, environment)
  values (p_project_id, p_name, p_build_version, p_environment)
  returning id into v_run_id;

  insert into public.test_results (test_run_id, test_case_id)
  select v_run_id, tc.id
  from public.test_cases tc
  where tc.id = any (p_test_case_ids)
    and tc.project_id = p_project_id
    and tc.status <> 'archived';

  if not found then
    raise exception 'A test run needs at least one test case';
  end if;

  return v_run_id;
end;
$$;

revoke execute on function public.create_test_run from public, anon;
grant execute on function public.create_test_run to authenticated;

-- Testers can only change these columns
revoke insert, update on public.test_results from anon, authenticated;
grant insert (test_run_id, test_case_id) on public.test_results to authenticated;
grant update (status, actual_result, comment) on public.test_results to authenticated;

revoke update on public.test_runs from anon, authenticated;
grant update (name, build_version, environment, status, completed_at)
  on public.test_runs to authenticated;

-- Members can only send or change these defect columns
revoke insert, update on public.defects from anon, authenticated;
grant insert (project_id, test_result_id, title, description, steps_to_reproduce,
              expected_result, actual_result, severity, priority)
  on public.defects to authenticated;
grant update (title, description, steps_to_reproduce, expected_result,
              actual_result, severity, priority, status, resolved_at)
  on public.defects to authenticated;

-- The database records who saved a result and when
create function public.stamp_test_result()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'not_executed' then
    new.executed_by = null;
    new.executed_at = null;
  else
    new.executed_by = auth.uid();
    new.executed_at = now();
  end if;
  return new;
end;
$$;

create trigger test_results_stamp
  before update on public.test_results
  for each row execute function public.stamp_test_result();

-- The database records when a defect is closed
create function public.stamp_defect_resolved()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status <> 'closed' then
    new.resolved_at = null;
  elsif old.status <> 'closed' then
    new.resolved_at = now();
  else
    new.resolved_at = old.resolved_at;
  end if;
  return new;
end;
$$;

create trigger defects_stamp_resolved
  before update on public.defects
  for each row execute function public.stamp_defect_resolved();

  -- AI access: one row per person allowed to use the AI feature
create table public.ai_access (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  daily_limit integer not null default 10 check (daily_limit between 0 and 100),
  used_on date not null default current_date,
  used_count integer not null default 0
);

alter table public.ai_access enable row level security;

create policy "ai_access: users read their own"
  on public.ai_access for select to authenticated
  using (user_id = (select auth.uid()));

-- Users can look at their own row but never change it
revoke all on public.ai_access from anon, authenticated;
grant select on public.ai_access to authenticated;

-- Count one AI request. Returns how many are left today, or null if refused
create function public.claim_ai_request()
returns integer language sql security definer set search_path = '' as $$
  update public.ai_access
  set used_count = case when used_on = current_date then used_count + 1 else 1 end,
      used_on = current_date
  where user_id = (select auth.uid())
    and daily_limit > 0
    and (used_on < current_date or used_count < daily_limit)
  returning daily_limit - used_count;
$$;

revoke execute on function public.claim_ai_request from public, anon;
grant execute on function public.claim_ai_request to authenticated;

-- Save AI drafts as test cases with their steps, all together or not at all
create function public.save_draft_test_cases(p_project_id uuid, p_drafts jsonb)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  v_draft jsonb;
  v_test_case_id uuid;
  v_count integer := 0;
begin
  for v_draft in select value from jsonb_array_elements(p_drafts) loop
    insert into public.test_cases
      (project_id, title, description, preconditions, priority, test_type)
    values (
      p_project_id,
      v_draft ->> 'title',
      nullif(v_draft ->> 'description', ''),
      nullif(v_draft ->> 'preconditions', ''),
      v_draft ->> 'priority',
      v_draft ->> 'test_type'
    )
    returning id into v_test_case_id;

    insert into public.test_steps (test_case_id, step_order, action, expected_result)
    select v_test_case_id, s.ordinality, s.value ->> 'action', s.value ->> 'expected_result'
    from jsonb_array_elements(v_draft -> 'steps') with ordinality as s;

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

revoke execute on function public.save_draft_test_cases from public, anon;
grant execute on function public.save_draft_test_cases to authenticated;



-- Demo accounts: people using these logins can look but never change anything
create table public.demo_accounts (
  user_id uuid primary key references public.profiles (id) on delete cascade
);

alter table public.demo_accounts enable row level security;
revoke all on public.demo_accounts from anon, authenticated;

create function public.is_demo_account()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.demo_accounts
    where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_demo_account from public, anon;
grant execute on function public.is_demo_account to authenticated;

-- Restrictive rules are checked on top of the normal rules, so both must say yes
do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'projects', 'project_members', 'test_cases',
                           'test_steps', 'test_runs', 'test_results', 'defects'] loop
    execute format('create policy "demo: cannot add" on public.%I
      as restrictive for insert to authenticated
      with check (not (select public.is_demo_account()))', t);
    execute format('create policy "demo: cannot change" on public.%I
      as restrictive for update to authenticated
      using (not (select public.is_demo_account()))', t);
    execute format('create policy "demo: cannot delete" on public.%I
      as restrictive for delete to authenticated
      using (not (select public.is_demo_account()))', t);
  end loop;
end;
$$;

-- Keep the demo login working: its password, email and details cannot change
create function public.protect_demo_login()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.demo_accounts where user_id = old.id) then
    raise exception 'The demo account cannot be changed';
  end if;
  return new;
end;
$$;

revoke execute on function public.protect_demo_login from public, anon, authenticated;

create trigger protect_demo_login
  before update on auth.users
  for each row
  when (
    old.encrypted_password is distinct from new.encrypted_password
    or old.email is distinct from new.email
    or old.email_change is distinct from new.email_change
    or old.phone is distinct from new.phone
    or old.phone_change is distinct from new.phone_change
    or old.raw_user_meta_data is distinct from new.raw_user_meta_data
  )
  execute function public.protect_demo_login();

  -- People can only change these columns (never the creator or the project)
revoke update on public.projects from anon, authenticated;
grant update (name, description, archived_at)
  on public.projects to authenticated;

revoke update on public.test_cases from anon, authenticated;
grant update (title, description, preconditions, priority, test_type, status)
  on public.test_cases to authenticated;

revoke update on public.test_steps from anon, authenticated;
grant update (step_order, action, expected_result)
  on public.test_steps to authenticated;

  -- Members: people join only through an invitation, and only the role can change
revoke insert, update on public.project_members from anon, authenticated;
grant update (role) on public.project_members to authenticated;

-- A project always keeps at least one lead
create function public.keep_one_lead()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'lead' and (tg_op = 'DELETE' or new.role <> 'lead') then
    -- Lock the project, so two leads can't step down at the same moment
    perform 1 from public.projects where id = old.project_id for update;

    -- If the project itself is being deleted, its members may go too
    if found and not exists (
      select 1 from public.project_members
      where project_id = old.project_id
        and user_id <> old.user_id
        and role = 'lead'
    ) then
      raise exception 'A project needs at least one lead';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke execute on function public.keep_one_lead from public, anon, authenticated;

create trigger members_keep_one_lead
  before update or delete on public.project_members
  for each row execute function public.keep_one_lead();

-- Invitations: the id is the secret part of the link, so only leads can read it
create table public.project_invites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  role text not null check (role in ('lead', 'tester', 'developer')),
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references public.profiles (id) on delete set null,
  used_at timestamptz
);

create index on public.project_invites (project_id);

alter table public.project_invites enable row level security;

create policy "invites: leads can read"
  on public.project_invites for select to authenticated
  using (public.has_project_role(project_id, array['lead']));
create policy "invites: leads can create"
  on public.project_invites for insert to authenticated
  with check (
    public.has_project_role(project_id, array['lead'])
    and created_by = (select auth.uid())
  );
create policy "invites: leads can cancel"
  on public.project_invites for delete to authenticated
  using (public.has_project_role(project_id, array['lead']));
create policy "demo: cannot add"
  on public.project_invites as restrictive for insert to authenticated
  with check (not (select public.is_demo_account()));
create policy "demo: cannot delete"
  on public.project_invites as restrictive for delete to authenticated
  using (not (select public.is_demo_account()));

-- Leads only choose the project and the role. The database fills in the rest
revoke all on public.project_invites from anon, authenticated;
grant select, delete on public.project_invites to authenticated;
grant insert (project_id, role) on public.project_invites to authenticated;

-- What a logged-in person with the link may see before joining
create function public.get_invite(p_invite_id uuid)
returns table (project_name text, role text, invited_by text)
language sql stable security definer set search_path = '' as $$
  select p.name, i.role, pr.full_name
  from public.project_invites i
  join public.projects p on p.id = i.project_id
  join public.profiles pr on pr.id = i.created_by
  where i.id = p_invite_id
    and i.used_at is null
    and i.expires_at > now()
    and p.archived_at is null;
$$;

revoke execute on function public.get_invite from public, anon;
grant execute on function public.get_invite to authenticated;

-- Join the project. Returns the project id, or null if the link no longer works
create function public.accept_invite(p_invite_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user_id uuid := auth.uid();
  v_project_id uuid;
  v_role text;
begin
  if v_user_id is null or public.is_demo_account() then
    raise exception 'This account cannot join projects';
  end if;

  -- Lock the invitation, so two people can't use the same link at once
  select i.project_id, i.role into v_project_id, v_role
  from public.project_invites i
  join public.projects p on p.id = i.project_id
  where i.id = p_invite_id
    and i.used_at is null
    and i.expires_at > now()
    and p.archived_at is null
  for update of i;

  if not found then
    return null;
  end if;

  insert into public.project_members (project_id, user_id, role)
  values (v_project_id, v_user_id, v_role)
  on conflict (project_id, user_id) do nothing;

  -- Someone who is already a member keeps their role and the link stays unused
  if found then
    update public.project_invites
    set used_by = v_user_id, used_at = now()
    where id = p_invite_id;
  end if;

  return v_project_id;
end;
$$;

revoke execute on function public.accept_invite from public, anon;
grant execute on function public.accept_invite to authenticated;

-- When someone stops being a lead, cancel the project's unused links,
-- because that person may still have a copy
create function public.cancel_unused_invites()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'lead' and (tg_op = 'DELETE' or new.role <> 'lead') then
    delete from public.project_invites
    where project_id = old.project_id and used_at is null;
  end if;
  return null;
end;
$$;

revoke execute on function public.cancel_unused_invites from public, anon, authenticated;

create trigger members_cancel_unused_invites
  after update or delete on public.project_members
  for each row execute function public.cancel_unused_invites();