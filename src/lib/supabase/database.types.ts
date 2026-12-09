// Database types for the checked-in Supabase migrations. Regenerate after
// applying migrations if the hosted profiles baseline has additional columns.
type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};
type Stamp = { created_at: string; updated_at: string };
type Project = Stamp & { id: string; name: string; description: string; status: string; priority: string; created_by: string; start_date: string | null; due_date: string | null };
type ProjectMember = { id: string; project_id: string; user_id: string; assigned_by: string; created_at: string };
type Task = Stamp & { id: string; project_id: string; title: string; description: string; priority: string; status: string; created_by: string; due_date: string | null };
type TaskAssignment = { id: string; task_id: string; user_id: string; assigned_by: string; assignment_type: string; created_at: string };
type Submission = Stamp & { id: string; task_id: string; project_id: string; submitted_by: string; submission_type: string; description: string; status: string; feedback: string | null; reviewed_by: string | null; reviewed_at: string | null; withdrawn_at: string | null; withdrawn_by: string | null };
type BugReport = Stamp & { id: string; project_id: string; task_id: string | null; reported_by: string; title: string; description: string; severity: string; priority: string; steps_to_reproduce: string; expected_result: string; actual_result: string; status: string; assigned_to: string | null };
type TestResult = { id: string; project_id: string; task_id: string | null; tester_id: string; title: string; description: string; status: string; notes: string; created_at: string };
type ProjectFile = Stamp & { id: string; project_id: string; uploaded_by: string; file_name: string; storage_path: string; file_type: string; file_size: number; folder_path: string };
type SubmissionFile = { id: string; submission_id: string; project_file_id: string; created_at: string };

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
        id: string; full_name: string | null; avatar_url: string | null;
        role: string | null; requested_role: string | null;
        approval_status: string; created_at: string; updated_at: string;
      }>;
      projects: Table<Project>;
      project_members: Table<ProjectMember>;
      tasks: Table<Task>;
      task_assignments: Table<TaskAssignment>;
      submissions: Table<Submission>;
      bug_reports: Table<BugReport>;
      test_results: Table<TestResult>;
      project_files: Table<ProjectFile>;
      submission_files: Table<SubmissionFile>;
    };
    Views: Record<string, never>;
    Functions: {
      create_workspace_submission: { Args: { p_task_id: string; p_submission_type: string; p_description: string }; Returns: unknown };
      submit_workspace_work: { Args: { p_task_id: string; p_submission_type: string; p_description: string; p_file_ids?: string[] }; Returns: unknown };
      withdraw_workspace_submission: { Args: { p_submission_id: string }; Returns: unknown };
      delete_workspace_project_safely: { Args: { target_project: string }; Returns: boolean };
      review_workspace_submission: { Args: { p_submission_id: string; p_status: string; p_feedback: string | null }; Returns: unknown };
      delete_workspace_task_safely: { Args: { target_task: string }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
