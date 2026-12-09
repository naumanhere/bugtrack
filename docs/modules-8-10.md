# Modules 8–10: Workspace Data, APIs, and Files

## Database rollout

The repository has no checked-in baseline schema for `public.profiles`, Auth triggers, or existing profile policies. A read-only probe with the local publishable key returned HTTP 401 for `profiles`/OpenAPI metadata, HTTP 404 for the proposed workspace REST relations, and an empty visible Storage bucket list. This is not enough access to confirm the live profile columns, triggers, policies, or all existing buckets. Before rollout, confirm that `public.profiles` matches `supabase/AUTH_SETUP.md` and inspect live triggers and policies. The workspace migration adds profile policies; it does not drop or replace existing Auth triggers or unrelated policies.

Apply migrations in order in the Supabase SQL Editor or using the Supabase CLI:

1. `supabase/migrations/20261205000000_role_requests.sql` (if not already applied).
2. `supabase/migrations/20261206000000_workspace_modules.sql`.
3. `supabase/migrations/20261206010000_submission_workflow.sql`.
4. `supabase/migrations/20261208000000_project_task_improvements.sql`.

The second migration creates the workspace tables, constraints, indexes, RLS policies, authorization helpers, workflow RPC functions, and private `project-files` bucket. The third migration adds submission attachments and locks `Submitted` behind the submission workflow. The fourth migration adds submission withdrawal audit fields and RPCs, permits members to delete only their own task-assignment rows, and adds safe administrator project deletion. Project deletion preserves projects with submission history; task deletion continues to preserve tasks with submission history. The fourth migration is additive and does not delete existing records. None of the migrations includes a service-role key or automatically applies itself to a hosted project. Review them against the live schema before executing.

After the migration, run these checks:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('projects','project_members','tasks','task_assignments',
    'submissions','bug_reports','test_results','project_files','submission_files')
order by table_name;

select conrelid::regclass as table_name, conname, contype
from pg_constraint
where connamespace = 'public'::regnamespace
  and conrelid::regclass::text in ('projects','project_members','tasks',
    'task_assignments','submissions','bug_reports','test_results','project_files','submission_files')
order by 1, 2;

select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles','projects','project_members','tasks',
    'task_assignments','submissions','bug_reports','test_results','project_files')
order by tablename;

select schemaname, tablename, policyname, roles, cmd
from pg_policies
where (schemaname = 'public' and tablename in ('profiles','projects',
  'project_members','tasks','task_assignments','submissions','bug_reports',
  'test_results','project_files','submission_files'))
   or (schemaname = 'storage' and tablename = 'objects'
       and policyname like 'project_files_storage_%')
order by schemaname, tablename, policyname;

select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets where id = 'project-files';
```

Use separate approved Administrator, Developer, and Tester accounts to check that a non-member cannot list a project, read its task, or obtain a signed file URL; a project member without a task assignment can read project files but not task rows; task assignees can read/update only allowed task statuses; testers can add bugs and test results; developers can submit developer work; and only administrators can review submissions or delete stored files. These hosted RLS checks require a configured Supabase project and were not run from this repository workspace.

## API routes

All API routes use the existing cookie based Supabase SSR client and check a verified Auth claim plus an approved profile. Database RLS remains the final access boundary.

- `GET/POST /api/workspace/projects`; `PATCH /api/workspace/projects?id=<uuid>`
- `GET/POST/PATCH/DELETE /api/workspace/tasks`; deletion calls a safe RPC that retains any task with submission history
- `GET/POST/PATCH /api/workspace/submissions`; task submission and review use atomic database RPCs that update the task
- `GET/POST/PATCH/DELETE /api/workspace/bugs`
- `GET/POST /api/workspace/test-results`
- `GET/POST/DELETE /api/workspace/members`
- `GET/POST/PATCH/DELETE /api/workspace/assignments`
- `GET /api/workspace/team` (Administrator only)
- `GET /api/workspace/stats`
- `GET/POST/DELETE /api/workspace/files`; `GET ?file_id=<uuid>` returns a short-lived authorized download link

Developer task submissions are created from the assigned task row using a description and up to 10 optional attachments. Each attachment first uploads through the existing project-file endpoint into a private `submissions` folder, then the submission RPC verifies the task assignment and file ownership before linking it. If that final step fails, the UI reports that the uploaded files remain in Project Files. The task Action control can move work to In Progress; it cannot mark work Submitted. Administrator approval completes the task, and rejection leaves it Rejected for revision. Submission history shows review status, feedback, and secure attachment downloads.

Task assignments store `task_id` and `user_id`; they intentionally do not duplicate `project_id` because the project is obtained through `tasks.project_id`. The assignment API and RLS verify that the assignee is an approved project member with a role matching `assignment_type`. To inspect the live AI tracking / Developer edition assignment without changing data, run:

```sql
select ta.id as assignment_id, ta.task_id, t.title as task_title,
       t.project_id, prj.name as project_name, ta.user_id,
       p.full_name, p.role, p.approval_status, ta.assignment_type,
       ta.assigned_by, ta.created_at
from public.task_assignments ta
join public.tasks t on t.id = ta.task_id
join public.projects prj on prj.id = t.project_id
join public.profiles p on p.id = ta.user_id
where prj.name ilike '%AI tracking%'
  and t.title ilike '%Developer edition%'
  and p.full_name ilike '%Abdullah%';
```

Project deletion uses an admin-only RPC, removes private Storage objects with a restore path if the database deletion fails, and refuses projects that contain submission history. Task deletion cascades assignment rows and detaches bug/test rows while retaining those records; it refuses tasks with submission history. Project file uploads are private, constrained to a project UUID storage prefix, stored with generated object names, and mirrored in `project_files`. API uploads remove the Storage object if metadata insertion fails. File deletion restores the object if metadata removal fails. Download and preview links are signed for 60 seconds; download links request attachment disposition.

File types can only be further restricted from the set configured by the migration. `BUGTRACK_MAX_UPLOAD_BYTES` can reduce the 50 MiB bucket limit. `BUGTRACK_ALLOWED_FILE_TYPES` accepts a comma-separated MIME type allowlist and cannot add MIME types beyond the bucket. Restart the application after changing these server-side environment values.

PDF, DOCX, text/source, and common image files have previews using the existing `docx-preview` dependency. Other unsupported formats are offered as downloads. Uploaded content is never executed.

## Current workspace verification

`npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` are the project checks. Supabase REST metadata access is insufficient for authenticated schema inspection, and the Supabase CLI is not installed, so database/Storage CRUD and live RLS tests require the manual rollout and account checks above. Apply `20261206010000_submission_workflow.sql` after the workspace migration and `20261208000000_project_task_improvements.sql` last to enable submission withdrawal, member assignment removal and project deletion.
