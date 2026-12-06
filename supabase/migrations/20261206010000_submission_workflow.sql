-- Submission workflow repair: attachments are references to existing private
-- project_files objects. Existing projects, tasks, submissions and assignments
-- are retained. Apply after 20261206000000_workspace_modules.sql.

create table if not exists public.submission_files (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  project_file_id uuid not null references public.project_files(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(submission_id, project_file_id)
);

alter table public.submission_files enable row level security;
grant select on public.submission_files to authenticated;
revoke all on public.submission_files from anon;

drop policy if exists submission_files_select on public.submission_files;
create policy submission_files_select on public.submission_files for select to authenticated
  using (exists (
    select 1 from public.submissions s
    where s.id = submission_id
  ));

-- Assignees may set In Progress from an editable state. Submitted is reserved
-- for the atomic work-submission function below.
create or replace function private.guard_workspace_task_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.project_id is distinct from old.project_id and (
    exists(select 1 from public.task_assignments a where a.task_id=old.id)
    or exists(select 1 from public.submissions s where s.task_id=old.id)
    or exists(select 1 from public.bug_reports b where b.task_id=old.id)
    or exists(select 1 from public.test_results r where r.task_id=old.id)
  ) then raise exception 'Task cannot move projects after records have been linked'; end if;

  if not private.is_workspace_admin() then
    if new.project_id is distinct from old.project_id or new.title is distinct from old.title
      or new.description is distinct from old.description or new.priority is distinct from old.priority
      or new.created_by is distinct from old.created_by or new.due_date is distinct from old.due_date
      or new.created_at is distinct from old.created_at then
      raise exception 'Task assignees may only update task status';
    end if;
    if new.status = 'Submitted' then
      if current_setting('bugtrack.submission_write', true) is distinct from 'true' then
        raise exception 'Submit work through the submission workflow';
      end if;
    elsif new.status <> 'In Progress' or old.status not in ('Pending','Assigned','In Progress','Rejected') then
      raise exception 'That task status transition is not allowed';
    end if;
  end if;
  return new;
end;
$$;

drop policy if exists tasks_assignee_update on public.tasks;
create policy tasks_assignee_update on public.tasks for update to authenticated
  using (private.can_access_task(id) and not private.is_workspace_admin())
  with check (private.can_access_task(id) and status in ('In Progress','Submitted'));

create or replace function public.submit_workspace_work(
  p_task_id uuid,
  p_submission_type text,
  p_description text,
  p_file_ids uuid[] default '{}'::uuid[]
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  who uuid := (select auth.uid());
  project uuid;
  account_role text;
  inserted public.submissions;
  unique_file_count integer;
  requested_file_count integer := cardinality(coalesce(p_file_ids, '{}'::uuid[]));
begin
  select p.role into account_role from public.profiles p
  where p.id=who and p.approval_status='approved';
  if who is null or account_role is null or account_role='administrator'
    or (p_submission_type='developer_work' and account_role<>'developer')
    or (p_submission_type='testing_result' and account_role<>'tester')
    or p_submission_type not in ('developer_work','testing_result') then
    raise exception 'Submission role is not allowed';
  end if;
  if length(trim(p_description)) not between 1 and 10000
    or not private.can_access_task(p_task_id) then
    raise exception 'Task access or submission content is invalid';
  end if;
  if requested_file_count > 10 then raise exception 'A submission can include at most 10 files'; end if;
  select t.project_id into project from public.tasks t where t.id=p_task_id and t.status in ('Pending','Assigned','In Progress','Rejected') for update;
  if project is null then raise exception 'Task is unavailable'; end if;

  select count(distinct f.file_id) into unique_file_count
  from unnest(coalesce(p_file_ids, '{}'::uuid[])) as f(file_id);
  if unique_file_count <> requested_file_count then raise exception 'Duplicate attachment ids are not allowed'; end if;
  if requested_file_count > 0 and (
    select count(*) from public.project_files f
    where f.id = any(coalesce(p_file_ids, '{}'::uuid[]))
      and f.project_id = project and f.uploaded_by = who
  ) <> requested_file_count then
    raise exception 'Attachments must be files you uploaded to this project';
  end if;

  insert into public.submissions(task_id,project_id,submitted_by,submission_type,description)
    values(p_task_id,project,who,p_submission_type,trim(p_description)) returning * into inserted;
  insert into public.submission_files(submission_id,project_file_id)
    select inserted.id, f.file_id
    from unnest(coalesce(p_file_ids, '{}'::uuid[])) as f(file_id);

  perform set_config('bugtrack.submission_write','true',true);
  update public.tasks set status='Submitted',updated_at=now() where id=p_task_id;
  return jsonb_build_object('submission',to_jsonb(inserted),'attachment_count',requested_file_count);
end;
$$;

revoke all on function public.submit_workspace_work(uuid,text,text,uuid[]) from public, anon;
grant execute on function public.submit_workspace_work(uuid,text,text,uuid[]) to authenticated;

-- Approval completes the task; rejection keeps the task open for revision.
create or replace function public.review_workspace_submission(
  p_submission_id uuid,
  p_status text,
  p_feedback text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare item public.submissions; result jsonb; task_status text;
begin
  if not private.is_workspace_admin() or p_status not in ('Approved','Rejected')
    or length(coalesce(p_feedback,'')) > 10000 then
    raise exception 'Review is not allowed';
  end if;
  select * into item from public.submissions s where s.id=p_submission_id for update;
  if not found then raise exception 'Submission is unavailable'; end if;
  if item.status <> 'Pending' then raise exception 'This submission has already been reviewed'; end if;
  update public.submissions set status=p_status,feedback=p_feedback,reviewed_by=(select auth.uid()),
    reviewed_at=now(),updated_at=now()
    where id=p_submission_id returning to_jsonb(submissions) into result;
  task_status := case when p_status='Approved' then 'Completed' else 'Rejected' end;
  update public.tasks set status=task_status,updated_at=now() where id=item.task_id;
  return result;
end;
$$;

revoke all on function public.review_workspace_submission(uuid,text,text) from public, anon;
grant execute on function public.review_workspace_submission(uuid,text,text) to authenticated;
