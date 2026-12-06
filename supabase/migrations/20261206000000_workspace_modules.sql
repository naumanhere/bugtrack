-- BugTrack workspace data (Modules 8–10). Additive: keeps existing Auth and
-- profile approval triggers intact. Requires public.profiles.id = auth.users.id.

create or replace function private.is_workspace_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'administrator'
      and p.approval_status = 'approved'
  );
$$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 160),
  description text not null default '',
  status text not null default 'Planning' check (status in ('Planning','Active','On Hold','Completed','Archived')),
  priority text not null default 'Medium' check (priority in ('Low','Medium','High','Critical')),
  created_by uuid not null references public.profiles(id) on delete restrict,
  start_date date,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (due_date is null or start_date is null or due_date >= start_date)
);

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique(project_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  priority text not null default 'Medium' check (priority in ('Low','Medium','High','Urgent')),
  status text not null default 'Pending' check (status in ('Pending','Assigned','In Progress','Submitted','Under Review','Approved','Rejected','Completed')),
  created_by uuid not null references public.profiles(id) on delete restrict,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid not null references public.profiles(id) on delete restrict,
  assignment_type text not null check (assignment_type in ('developer','tester')),
  created_at timestamptz not null default now(),
  unique(task_id,user_id),
  unique(task_id,assignment_type,user_id)
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete restrict,
  submission_type text not null check (submission_type in ('developer_work','testing_result')),
  description text not null check (length(trim(description)) between 1 and 10000),
  status text not null default 'Pending' check (status in ('Pending','Approved','Rejected')),
  feedback text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((reviewed_at is null) = (reviewed_by is null))
);

create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  reported_by uuid not null references public.profiles(id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  severity text not null default 'Medium' check (severity in ('Low','Medium','High','Critical')),
  priority text not null default 'Medium' check (priority in ('Low','Medium','High','Urgent')),
  steps_to_reproduce text not null default '',
  expected_result text not null default '',
  actual_result text not null default '',
  status text not null default 'Open' check (status in ('Open','In Progress','Resolved','Closed','Reopened')),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  tester_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  status text not null default 'Not Run' check (status in ('Passed','Failed','Blocked','Not Run')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  file_name text not null check (length(trim(file_name)) between 1 and 255),
  storage_path text not null unique,
  file_type text not null default 'application/octet-stream',
  file_size bigint not null check (file_size > 0 and file_size <= 52428800),
  folder_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (storage_path like project_id::text || '/%')
);

-- These helpers are defined after their tables so this migration also works on
-- a fresh Supabase project where none of the workspace relations exist yet.
create or replace function private.can_access_project(target_project uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_workspace_admin() or exists (
    select 1 from public.project_members pm
    join public.profiles p on p.id = pm.user_id
    where pm.project_id = target_project and pm.user_id = (select auth.uid())
      and p.approval_status = 'approved' and p.role in ('developer','tester')
  );
$$;

create or replace function private.can_access_task(target_task uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_workspace_admin() or exists (
    select 1 from public.task_assignments ta
    join public.profiles p on p.id = ta.user_id
    join public.tasks t on t.id = ta.task_id
    join public.project_members pm on pm.project_id = t.project_id and pm.user_id = ta.user_id
    where ta.task_id = target_task and ta.user_id = (select auth.uid())
      and p.approval_status = 'approved' and p.role = ta.assignment_type
  );
$$;

create or replace function private.can_view_workspace_profile(target_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select target_user=(select auth.uid()) or private.is_workspace_admin() or exists (
    select 1 from public.project_members mine
    join public.project_members teammate on teammate.project_id=mine.project_id
    join public.profiles p on p.id=teammate.user_id
    where mine.user_id=(select auth.uid()) and teammate.user_id=target_user
      and p.approval_status='approved'
  );
$$;

create or replace function public.create_workspace_submission(p_task_id uuid,p_submission_type text,p_description text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare who uuid := (select auth.uid()); project uuid; account_role text; inserted public.submissions;
begin
  select p.role into account_role from public.profiles p where p.id=who and p.approval_status='approved';
  if who is null or account_role is null or account_role='administrator'
    or (p_submission_type='developer_work' and account_role<>'developer')
    or (p_submission_type='testing_result' and account_role<>'tester')
    or p_submission_type not in ('developer_work','testing_result') then raise exception 'Submission role is not allowed'; end if;
  if length(trim(p_description)) not between 1 and 10000 or not private.can_access_task(p_task_id) then raise exception 'Task access or submission content is invalid'; end if;
  select t.project_id into project from public.tasks t where t.id=p_task_id;
  if project is null then raise exception 'Task is unavailable'; end if;
  insert into public.submissions(task_id,project_id,submitted_by,submission_type,description)
    values(p_task_id,project,who,p_submission_type,trim(p_description)) returning * into inserted;
  update public.tasks set status='Submitted',updated_at=now() where id=p_task_id;
  return to_jsonb(inserted);
end;
$$;

create or replace function public.review_workspace_submission(p_submission_id uuid,p_status text,p_feedback text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare item public.submissions; result jsonb;
begin
  if not private.is_workspace_admin() or p_status not in ('Approved','Rejected') or length(coalesce(p_feedback,''))>10000 then raise exception 'Review is not allowed'; end if;
  select * into item from public.submissions s where s.id=p_submission_id for update;
  if not found then raise exception 'Submission is unavailable'; end if;
  update public.submissions set status=p_status,feedback=p_feedback,reviewed_by=(select auth.uid()),reviewed_at=now(),updated_at=now()
    where id=p_submission_id returning to_jsonb(submissions) into result;
  update public.tasks set status=p_status,updated_at=now() where id=item.task_id;
  return result;
end;
$$;

create or replace function public.delete_workspace_task_safely(target_task uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
  if not private.is_workspace_admin() then raise exception 'Administrator access required'; end if;
  if exists(select 1 from public.submissions s where s.task_id=target_task) then return false; end if;
  delete from public.tasks where id=target_task;
  get diagnostics removed = row_count;
  return removed=1;
end;
$$;

create or replace function private.guard_workspace_task_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.project_id is distinct from old.project_id and (
    exists(select 1 from public.task_assignments a where a.task_id=old.id)
    or
    exists(select 1 from public.submissions s where s.task_id=old.id)
    or exists(select 1 from public.bug_reports b where b.task_id=old.id)
    or exists(select 1 from public.test_results r where r.task_id=old.id)
  ) then raise exception 'Task cannot move projects after records have been linked'; end if;
  if not private.is_workspace_admin() then
    if new.project_id is distinct from old.project_id or new.title is distinct from old.title
      or new.description is distinct from old.description or new.priority is distinct from old.priority
      or new.created_by is distinct from old.created_by or new.due_date is distinct from old.due_date
      or new.created_at is distinct from old.created_at or new.status not in ('In Progress','Submitted') then
      raise exception 'Task assignees may only update permitted task statuses';
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.guard_workspace_project_task_link()
returns trigger language plpgsql security definer set search_path = '' as $$
declare linked_project uuid;
begin
  if new.task_id is not null then
    select t.project_id into linked_project from public.tasks t where t.id=new.task_id;
    if linked_project is null or linked_project is distinct from new.project_id then
      raise exception 'Task must belong to the selected project';
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.guard_bug_report_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_workspace_admin() then
    if new.reported_by is distinct from old.reported_by
      or new.project_id is distinct from old.project_id
      or new.assigned_to is distinct from old.assigned_to
      or new.created_at is distinct from old.created_at
      or new.status not in ('Open','Reopened') then
      raise exception 'Reporters may edit only their open bug report details';
    end if;
  elsif (new.assigned_to is distinct from old.assigned_to or new.project_id is distinct from old.project_id)
    and new.assigned_to is not null and not exists (
    select 1 from public.profiles p join public.project_members pm on pm.user_id=p.id
    where p.id=new.assigned_to and p.role='developer' and p.approval_status='approved'
      and pm.project_id=new.project_id
  ) then
    raise exception 'Bug assignee must be an approved developer on the project';
  end if;
  return new;
end;
$$;

revoke all on function public.create_workspace_submission(uuid,text,text) from public, anon;
revoke all on function public.review_workspace_submission(uuid,text,text) from public, anon;
revoke all on function public.delete_workspace_task_safely(uuid) from public, anon;
revoke all on function private.guard_workspace_task_update() from public, anon;
revoke all on function private.guard_workspace_project_task_link() from public, anon;
revoke all on function private.guard_bug_report_update() from public, anon;
grant execute on function public.create_workspace_submission(uuid,text,text) to authenticated;
grant execute on function public.review_workspace_submission(uuid,text,text) to authenticated;
grant execute on function public.delete_workspace_task_safely(uuid) to authenticated;

revoke all on function private.is_workspace_admin() from public, anon;
revoke all on function private.can_access_project(uuid) from public, anon;
revoke all on function private.can_access_task(uuid) from public, anon;
revoke all on function private.can_view_workspace_profile(uuid) from public, anon;
grant execute on function private.is_workspace_admin() to authenticated;
grant execute on function private.can_access_project(uuid) to authenticated;
grant execute on function private.can_access_task(uuid) to authenticated;
grant execute on function private.can_view_workspace_profile(uuid) to authenticated;

grant select, insert, update, delete on public.projects, public.project_members,
  public.tasks, public.task_assignments, public.submissions, public.bug_reports,
  public.test_results, public.project_files to authenticated;
revoke all on public.projects, public.project_members, public.tasks,
  public.task_assignments, public.submissions, public.bug_reports,
  public.test_results, public.project_files from anon;
grant select on public.profiles to authenticated;

create index if not exists project_members_user_idx on public.project_members(user_id,project_id);
create index if not exists tasks_project_status_idx on public.tasks(project_id,status);
create index if not exists task_assignments_user_idx on public.task_assignments(user_id,task_id);
create index if not exists submissions_project_status_idx on public.submissions(project_id,status,created_at desc);
create index if not exists submissions_submitter_idx on public.submissions(submitted_by,created_at desc);
create index if not exists bug_reports_project_status_idx on public.bug_reports(project_id,status,created_at desc);
create index if not exists test_results_project_created_idx on public.test_results(project_id,created_at desc);
create index if not exists project_files_project_folder_idx on public.project_files(project_id,folder_path,file_name);

do $$ declare tbl text; begin
  foreach tbl in array array['projects','project_members','tasks','task_assignments','submissions','bug_reports','test_results','project_files'] loop
    execute format('alter table public.%I enable row level security',tbl);
  end loop;
end $$;

drop trigger if exists guard_workspace_task_update on public.tasks;
create trigger guard_workspace_task_update before update on public.tasks
for each row execute function private.guard_workspace_task_update();
drop trigger if exists guard_bug_report_update on public.bug_reports;
create trigger guard_bug_report_update before update on public.bug_reports
for each row execute function private.guard_bug_report_update();
do $$ declare tbl text; begin
  foreach tbl in array array['submissions','bug_reports','test_results'] loop
    execute format('drop trigger if exists guard_workspace_project_task_link on public.%I',tbl);
    execute format('create trigger guard_workspace_project_task_link before insert or update on public.%I for each row execute function private.guard_workspace_project_task_link()',tbl);
  end loop;
end $$;

-- Additive profile visibility for approved team management. Existing policies
-- remain active and continue to restrict profile changes.
alter table public.profiles enable row level security;
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select to authenticated
  using (id=(select auth.uid()));
drop policy if exists profiles_admin_read_team on public.profiles;
create policy profiles_admin_read_team on public.profiles for select to authenticated
  using (private.is_workspace_admin());
drop policy if exists profiles_workspace_team_read on public.profiles;
create policy profiles_workspace_team_read on public.profiles for select to authenticated
  using (private.can_view_workspace_profile(id));

drop policy if exists projects_select on public.projects;
create policy projects_select on public.projects for select to authenticated using (private.can_access_project(id));
drop policy if exists projects_admin_write on public.projects;
drop policy if exists projects_admin_insert on public.projects;
create policy projects_admin_insert on public.projects for insert to authenticated with check (private.is_workspace_admin());
drop policy if exists projects_admin_update on public.projects;
create policy projects_admin_update on public.projects for update to authenticated using (private.is_workspace_admin()) with check (private.is_workspace_admin());

drop policy if exists project_members_select on public.project_members;
create policy project_members_select on public.project_members for select to authenticated using (private.can_access_project(project_id));
drop policy if exists project_members_admin_write on public.project_members;
create policy project_members_admin_write on public.project_members for all to authenticated using (private.is_workspace_admin()) with check (
  private.is_workspace_admin() and exists (select 1 from public.profiles p where p.id=user_id and p.approval_status='approved' and p.role in ('developer','tester'))
);

drop policy if exists tasks_select on public.tasks;
create policy tasks_select on public.tasks for select to authenticated using (private.can_access_task(id));
drop policy if exists tasks_admin_write on public.tasks;
drop policy if exists tasks_admin_insert on public.tasks;
create policy tasks_admin_insert on public.tasks for insert to authenticated with check (private.is_workspace_admin());
drop policy if exists tasks_admin_update on public.tasks;
create policy tasks_admin_update on public.tasks for update to authenticated using (private.is_workspace_admin()) with check (private.is_workspace_admin());
drop policy if exists tasks_assignee_update on public.tasks;
create policy tasks_assignee_update on public.tasks for update to authenticated using (private.can_access_task(id) and not private.is_workspace_admin()) with check (private.can_access_task(id) and status in ('In Progress','Submitted'));

drop policy if exists task_assignments_select on public.task_assignments;
create policy task_assignments_select on public.task_assignments for select to authenticated using (private.can_access_task(task_id) or private.can_access_project((select t.project_id from public.tasks t where t.id=task_id)));
drop policy if exists task_assignments_admin_write on public.task_assignments;
create policy task_assignments_admin_write on public.task_assignments for all to authenticated using (private.is_workspace_admin()) with check (
  private.is_workspace_admin() and exists (
    select 1 from public.profiles p join public.tasks t on t.id=task_id
    join public.project_members pm on pm.project_id=t.project_id and pm.user_id=p.id
    where p.id=user_id and p.approval_status='approved' and p.role=assignment_type
  )
);

drop policy if exists submissions_select on public.submissions;
create policy submissions_select on public.submissions for select to authenticated using (private.is_workspace_admin() or submitted_by=(select auth.uid()) or private.can_access_task(task_id));
drop policy if exists submissions_insert on public.submissions;
create policy submissions_insert on public.submissions for insert to authenticated with check (
  submitted_by=(select auth.uid()) and private.can_access_task(task_id) and exists (
    select 1 from public.profiles p where p.id=(select auth.uid()) and p.approval_status='approved'
      and ((submission_type='developer_work' and p.role='developer') or (submission_type='testing_result' and p.role='tester'))
  ) and exists (select 1 from public.tasks t where t.id=task_id and t.project_id=project_id)
  and status='Pending' and reviewed_by is null and reviewed_at is null and feedback is null
);
drop policy if exists submissions_admin_update on public.submissions;
create policy submissions_admin_update on public.submissions for update to authenticated using (private.is_workspace_admin()) with check (private.is_workspace_admin() and reviewed_by=(select auth.uid()) and reviewed_at is not null);

drop policy if exists bug_reports_select on public.bug_reports;
create policy bug_reports_select on public.bug_reports for select to authenticated using (private.can_access_project(project_id));
drop policy if exists bug_reports_insert on public.bug_reports;
create policy bug_reports_insert on public.bug_reports for insert to authenticated with check (reported_by=(select auth.uid()) and assigned_to is null and private.can_access_project(project_id) and (task_id is null or exists(select 1 from public.tasks t where t.id=task_id and t.project_id=project_id and private.can_access_task(t.id))) and exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='tester' and p.approval_status='approved'));
drop policy if exists bug_reports_update on public.bug_reports;
create policy bug_reports_update on public.bug_reports for update to authenticated using (private.is_workspace_admin() or (reported_by=(select auth.uid()) and status in ('Open','Reopened'))) with check (private.is_workspace_admin() or (reported_by=(select auth.uid()) and private.can_access_project(project_id) and status in ('Open','Reopened')));
drop policy if exists bug_reports_admin_delete on public.bug_reports;
create policy bug_reports_admin_delete on public.bug_reports for delete to authenticated using (private.is_workspace_admin());

drop policy if exists test_results_select on public.test_results;
create policy test_results_select on public.test_results for select to authenticated using (private.can_access_project(project_id));
drop policy if exists test_results_insert on public.test_results;
create policy test_results_insert on public.test_results for insert to authenticated with check (tester_id=(select auth.uid()) and private.can_access_project(project_id) and (task_id is null or (private.can_access_task(task_id) and exists(select 1 from public.tasks t where t.id=task_id and t.project_id=project_id))) and exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='tester' and p.approval_status='approved'));
drop policy if exists test_results_admin_delete on public.test_results;
create policy test_results_admin_delete on public.test_results for delete to authenticated using (private.is_workspace_admin());

drop policy if exists project_files_select on public.project_files;
create policy project_files_select on public.project_files for select to authenticated using (private.can_access_project(project_id));
drop policy if exists project_files_insert on public.project_files;
create policy project_files_insert on public.project_files for insert to authenticated with check (uploaded_by=(select auth.uid()) and private.can_access_project(project_id));
drop policy if exists project_files_admin_delete on public.project_files;
create policy project_files_admin_delete on public.project_files for delete to authenticated using (private.is_workspace_admin());

-- A private bucket, safe to re-run. App-level validation also caps files at 50 MiB.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('project-files','project-files',false,52428800,
  array['application/pdf','text/plain','text/markdown','application/json','application/zip','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword','image/png','image/jpeg','image/gif','image/webp','text/csv','text/javascript','application/javascript','text/typescript','application/octet-stream'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists project_files_storage_select on storage.objects;
create policy project_files_storage_select on storage.objects for select to authenticated using (bucket_id='project-files' and private.can_access_project((storage.foldername(name))[1]::uuid));
drop policy if exists project_files_storage_insert on storage.objects;
create policy project_files_storage_insert on storage.objects for insert to authenticated with check (bucket_id='project-files' and private.can_access_project((storage.foldername(name))[1]::uuid));
drop policy if exists project_files_storage_update on storage.objects;
create policy project_files_storage_update on storage.objects for update to authenticated using (bucket_id='project-files' and private.is_workspace_admin()) with check (bucket_id='project-files' and private.is_workspace_admin());
drop policy if exists project_files_storage_delete on storage.objects;
create policy project_files_storage_delete on storage.objects for delete to authenticated using (bucket_id='project-files' and private.is_workspace_admin());

create or replace function public.touch_workspace_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
do $$ declare tbl text; begin
  foreach tbl in array array['projects','tasks','submissions','bug_reports','project_files'] loop
    execute format('drop trigger if exists touch_workspace_updated_at on public.%I',tbl);
    execute format('create trigger touch_workspace_updated_at before update on public.%I for each row execute function public.touch_workspace_updated_at()',tbl);
  end loop;
end $$;
