-- Additive lifecycle support. Existing tasks, projects, assignments and
-- submissions are retained. Apply after the workspace and submission workflow migrations.

alter table public.submissions
  add column if not exists withdrawn_at timestamptz,
  add column if not exists withdrawn_by uuid references public.profiles(id) on delete set null;

do $$ begin
  if not exists (
    select 1 from pg_constraint
    where conname='submissions_withdrawal_pair_check'
      and conrelid='public.submissions'::regclass
  ) then
    alter table public.submissions add constraint submissions_withdrawal_pair_check
      check ((withdrawn_at is null) = (withdrawn_by is null));
  end if;
end $$;

-- Assignees may remove only their own task-assignment row. The task remains intact.
drop policy if exists task_assignments_member_delete on public.task_assignments;
create policy task_assignments_member_delete on public.task_assignments
  for delete to authenticated using (
    user_id=(select auth.uid()) and private.can_access_task(task_id)
  );

-- Preserve the existing protected status transitions and add one RPC-only
-- transition for a submitter withdrawing their pending submission.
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
    if new.status='Submitted' then
      if current_setting('bugtrack.submission_write', true) is distinct from 'true' then
        raise exception 'Submit work through the submission workflow';
      end if;
    elsif new.status='In Progress' and old.status='Submitted'
      and current_setting('bugtrack.submission_withdrawal', true)='true' then
      null;
    elsif new.status<>'In Progress' or old.status not in ('Pending','Assigned','In Progress','Rejected') then
      raise exception 'That task status transition is not allowed';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.withdraw_workspace_submission(p_submission_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare item public.submissions; result jsonb;
begin
  select * into item from public.submissions s
  where s.id=p_submission_id for update;
  if not found or item.submitted_by is distinct from (select auth.uid()) then
    raise exception 'Submission is unavailable';
  end if;
  if item.status<>'Pending' or item.reviewed_at is not null or item.withdrawn_at is not null then
    raise exception 'Only your pending, unreviewed submission can be withdrawn';
  end if;
  if not exists(select 1 from public.profiles p where p.id=(select auth.uid())
      and p.approval_status='approved' and p.role in ('developer','tester')) then
    raise exception 'An approved Developer or Tester account is required';
  end if;

  update public.submissions set withdrawn_at=now(),withdrawn_by=(select auth.uid()),updated_at=now()
  where id=p_submission_id returning to_jsonb(submissions) into result;

  if not exists(select 1 from public.submissions s where s.task_id=item.task_id
      and s.id<>item.id and s.status='Pending' and s.withdrawn_at is null) then
    perform set_config('bugtrack.submission_withdrawal','true',true);
    update public.tasks set status='In Progress',updated_at=now()
      where id=item.task_id and status='Submitted';
  end if;
  return result;
end;
$$;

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
  if not found or item.withdrawn_at is not null then raise exception 'Submission is unavailable'; end if;
  if item.status <> 'Pending' then raise exception 'This submission has already been reviewed'; end if;
  update public.submissions set status=p_status,feedback=p_feedback,reviewed_by=(select auth.uid()),
    reviewed_at=now(),updated_at=now()
    where id=p_submission_id returning to_jsonb(submissions) into result;
  task_status := case when p_status='Approved' then 'Completed' else 'Rejected' end;
  update public.tasks set status=task_status,updated_at=now() where id=item.task_id;
  return result;
end;
$$;

create or replace function public.delete_workspace_project_safely(target_project uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
  if not private.is_workspace_admin() then raise exception 'Administrator access required'; end if;
  perform 1 from public.projects p where p.id=target_project for update;
  if not found then return false; end if;
  -- Keep submission and approval history intact; archive such projects instead.
  if exists(select 1 from public.submissions s where s.project_id=target_project) then return false; end if;
  delete from public.projects where id=target_project;
  get diagnostics removed=row_count;
  return removed=1;
end;
$$;

revoke all on function public.withdraw_workspace_submission(uuid) from public,anon;
revoke all on function public.delete_workspace_project_safely(uuid) from public,anon;
revoke all on function public.review_workspace_submission(uuid,text,text) from public,anon;
grant execute on function public.withdraw_workspace_submission(uuid) to authenticated;
grant execute on function public.delete_workspace_project_safely(uuid) to authenticated;
grant execute on function public.review_workspace_submission(uuid,text,text) to authenticated;
