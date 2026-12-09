import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const resourceSchema = z.enum(["projects", "tasks", "submissions", "bugs", "test-results", "members", "assignments", "team"]);
const projectInput = z.object({name:z.string().trim().min(1).max(160),description:z.string().max(10000).optional(),status:z.enum(["Planning","Active","On Hold","Completed","Archived"]).optional(),priority:z.enum(["Low","Medium","High","Critical"]).optional(),start_date:z.string().date().nullable().optional(),due_date:z.string().date().nullable().optional()}).strict();
const taskInput = z.object({project_id:z.string().uuid(),title:z.string().trim().min(1).max(200),description:z.string().max(10000).optional(),priority:z.enum(["Low","Medium","High","Urgent"]).optional(),status:z.enum(["Pending","Assigned","In Progress","Submitted","Under Review","Approved","Rejected","Completed"]).optional(),due_date:z.string().date().nullable().optional()}).strict();
const bugInput = z.object({project_id:z.string().uuid(),task_id:z.string().uuid().nullable().optional(),title:z.string().trim().min(1).max(200),description:z.string().max(10000).optional(),severity:z.enum(["Low","Medium","High","Critical"]).optional(),priority:z.enum(["Low","Medium","High","Urgent"]).optional(),steps_to_reproduce:z.string().max(10000).optional(),expected_result:z.string().max(5000).optional(),actual_result:z.string().max(5000).optional(),status:z.enum(["Open","In Progress","Resolved","Closed","Reopened"]).optional()}).strict();
const submissionInput = z.object({task_id:z.string().uuid(),description:z.string().trim().min(1).max(10000),submission_type:z.enum(["developer_work","testing_result"]).optional(),attachment_ids:z.array(z.string().uuid()).max(10).optional()}).strict();
const resultInput = z.object({project_id:z.string().uuid(),task_id:z.string().uuid().nullable().optional(),title:z.string().trim().min(1).max(200),description:z.string().max(10000).optional(),status:z.enum(["Passed","Failed","Blocked","Not Run"]),notes:z.string().max(10000).optional()}).strict();
const reviewInput = z.object({status:z.enum(["Approved","Rejected"]),feedback:z.string().max(10000).nullable().optional()}).strict();
const statusInput = z.object({status:z.enum(["Pending","Assigned","In Progress","Submitted","Under Review","Approved","Rejected","Completed"])}).strict();
const memberInput = z.object({project_id:z.string().uuid(),user_id:z.string().uuid()}).strict();
const assignmentInput = z.object({task_id:z.string().uuid(),user_id:z.string().uuid(),assignment_type:z.enum(["developer","tester"])}).strict();

const errorResponse = (message:string,status:number) => NextResponse.json({error:message},{status});

async function context() {
  const db=await createSupabaseServerClient();
  const {data:claims,error}=await db.auth.getClaims();
  const userId=claims?.claims?.sub;
  if(error||typeof userId!=="string") return {error:errorResponse("Authentication required.",401)} as const;
  const {data:profile,error:profileError}=await db.from("profiles").select("id,role,approval_status").eq("id",userId).maybeSingle();
  if(profileError||!profile||profile.approval_status!=="approved"||!(["administrator","developer","tester"] as string[]).includes(profile.role??"")) return {error:errorResponse("An approved workspace role is required.",403)} as const;
  return {db,userId,role:profile.role as "administrator"|"developer"|"tester"} as const;
}

export async function GET(request:Request,{params}:{params:Promise<{resource:string}>}) {
  const {resource:raw}=await params; const parsed=resourceSchema.safeParse(raw); if(!parsed.success)return errorResponse("Unknown workspace resource.",404);
  const ctx=await context(); if("error" in ctx)return ctx.error;
  const url=new URL(request.url); const search=url.searchParams.get("search")?.slice(0,120); const projectId=url.searchParams.get("project_id"); const status=url.searchParams.get("status");
  if(parsed.data==="team"){
    if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
    let q=ctx.db.from("profiles").select("id,full_name,role,approval_status").eq("approval_status","approved").in("role",["developer","tester"]).order("full_name").limit(250);
    if(search)q=q.ilike("full_name",`%${search.replace(/[,%()]/g,"")}%`);
    const {data,error}=await q;if(error)return errorResponse("Could not load approved team accounts.",400);return NextResponse.json({data});
  }
  const tables={projects:"projects",tasks:"tasks",submissions:"submissions",bugs:"bug_reports","test-results":"test_results",members:"project_members",assignments:"task_assignments"} as const;
  if(parsed.data==="members") {
    let q=ctx.db.from("project_members").select("*").order("created_at",{ascending:false});
    if(projectId)q=q.eq("project_id",projectId);
    const {data,error}=await q.limit(250); if(error)return errorResponse("Could not load workspace records.",400); return NextResponse.json({data});
  }
  if(parsed.data==="assignments") {
    const assignmentId=url.searchParams.get("id");
    let q=ctx.db.from("task_assignments").select("*").order("created_at",{ascending:false});
    if(assignmentId){if(!z.string().uuid().safeParse(assignmentId).success)return errorResponse("A valid assignment id is required.",400);q=q.eq("id",assignmentId);}
    const taskId=url.searchParams.get("task_id");if(taskId){if(!z.string().uuid().safeParse(taskId).success)return errorResponse("A valid task id is required.",400);q=q.eq("task_id",taskId);}
    const {data,error}=await q.limit(250);if(error)return errorResponse("Could not load workspace assignments.",400);
    const rows=(data||[]) as Array<{id:string;task_id:string;user_id:string;assignment_type:string;assigned_by:string;created_at:string}>;
    const taskIds=[...new Set(rows.map(row=>row.task_id))];
    const {data:tasks,error:taskError}=taskIds.length?await ctx.db.from("tasks").select("id,title,project_id").in("id",taskIds):{data:[],error:null};
    if(taskError)return errorResponse("Could not load assignment task details.",400);
    const projectIds=[...new Set((tasks||[]).map(task=>task.project_id))];
    const {data:projectRows,error:projectError}=projectIds.length?await ctx.db.from("projects").select("id,name").in("id",projectIds):{data:[],error:null};
    if(projectError)return errorResponse("Could not load assignment project details.",400);
    const taskById=new Map((tasks||[]).map(task=>[task.id,task]));const projectById=new Map((projectRows||[]).map(project=>[project.id,project]));
    let enriched=rows.map(row=>{const task=taskById.get(row.task_id);const project=task?projectById.get(task.project_id):undefined;return {...row,task_title:task?.title||"Unknown task",project_id:task?.project_id||null,project_name:project?.name||"Unknown project"};});
    if(projectId)enriched=enriched.filter(row=>row.project_id===projectId);
    return NextResponse.json({data:enriched});
  }
  let q=ctx.db.from(tables[parsed.data]).select("*").order("created_at",{ascending:false});
  if(projectId&&parsed.data!=="projects")q=q.eq("project_id" as never,projectId);
  if(status&&["projects","tasks","submissions","bugs","test-results"].includes(parsed.data))q=q.eq("status",status);
  if(search) { const field=parsed.data==="projects"?"name":parsed.data==="tasks"||parsed.data==="bugs"||parsed.data==="test-results"?"title":"description"; q=q.ilike(field,`%${search.replace(/[,%()]/g,"")}%`); }
  const {data,error}=await q.limit(250); if(error)return errorResponse("Could not load workspace records.",400);
  let rows:unknown=data;
  if(parsed.data==="tasks"&&ctx.role!=="administrator"&&data?.length){
    const taskIds=data.map(row=>row.id);
    const {data:assignments,error:assignmentError}=await ctx.db.from("task_assignments").select("id,task_id").eq("user_id",ctx.userId).in("task_id",taskIds);
    if(assignmentError)return errorResponse("Could not load your task assignments.",400);
    const assignmentByTask=new Map((assignments||[]).map(row=>[row.task_id,row.id]));
    rows=data.map(row=>({...row,my_assignment_id:assignmentByTask.get(row.id)||null}));
  }
  if(parsed.data==="bugs") rows=((data||[]) as unknown as Array<Record<string,unknown>&{reported_by:string;status:string}>).map(row=>({...row,can_edit:row.reported_by===ctx.userId&&["Open","Reopened"].includes(row.status)}));
  if(parsed.data==="submissions"&&data?.length){
    const submissions=data as Array<{id:string;task_id:string;submitted_by:string;status:string;withdrawn_at:string|null}>;
    const ids=submissions.map(row=>row.id);
    const {data:links,error:linkError}=await ctx.db.from("submission_files").select("submission_id,project_file_id").in("submission_id",ids);
    if(linkError)return errorResponse("Could not load submission attachments. Apply the submission workflow migration.",400);
    const fileIds=(links||[]).map(link=>link.project_file_id);
    const {data:files,error:fileError}=fileIds.length?await ctx.db.from("project_files").select("id,file_name,file_type,file_size").in("id",fileIds):{data:[],error:null};
    if(fileError)return errorResponse("Could not load submission attachment details.",400);
    const byId=new Map((files||[]).map(file=>[file.id,file]));
    const bySubmission=new Map<string,unknown[]>();
    for(const link of links||[]){const file=byId.get(link.project_file_id);if(file)bySubmission.set(link.submission_id,[...(bySubmission.get(link.submission_id)||[]),file]);}
    const taskIds=[...new Set(submissions.map(row=>row.task_id))];
    const {data:taskRows,error:taskError}=taskIds.length?await ctx.db.from("tasks").select("id,title").in("id",taskIds):{data:[],error:null};
    if(taskError)return errorResponse("Could not load task details for submissions.",400);
    const taskNames=new Map((taskRows||[]).map(task=>[task.id,task.title]));
    rows=submissions.map(row=>({...row,task_title:taskNames.get(row.task_id)||"Assigned task",attachments:bySubmission.get(row.id)||[],can_withdraw:row.submitted_by===ctx.userId&&row.status==="Pending"&&!row.withdrawn_at}));
  }
  return NextResponse.json({data:rows});
}

export async function POST(request:Request,{params}:{params:Promise<{resource:string}>}) {
  const {resource:raw}=await params; const parsed=resourceSchema.safeParse(raw); if(!parsed.success)return errorResponse("Unknown workspace resource.",404);
  const ctx=await context(); if("error" in ctx)return ctx.error;
  let body:unknown; try{body=await request.json();}catch{return errorResponse("Request body must be valid JSON.",400);}
  const resource=parsed.data;
  if(resource==="members"){
    if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
    const v=memberInput.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid member details.",details:v.error.flatten()},{status:422});
    const {data,error}=await ctx.db.from("project_members").insert({...v.data,assigned_by:ctx.userId}).select().single(); if(error)return errorResponse("Could not add this project member. Check that the account is approved and eligible.",400); return NextResponse.json({data}, {status:201});
  }
  if(resource==="assignments"){
    if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
    const v=assignmentInput.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid assignment details.",details:v.error.flatten()},{status:422});
    const {data,error}=await ctx.db.from("task_assignments").insert({...v.data,assigned_by:ctx.userId}).select().single(); if(error)return errorResponse("Could not assign this approved project member to the task.",400);
    const {error:statusError}=await ctx.db.from("tasks").update({status:"Assigned"}).eq("id",v.data.task_id).eq("status","Pending");
    if(statusError){const {error:rollbackError}=await ctx.db.from("task_assignments").delete().eq("id",data.id);return errorResponse(rollbackError?"Assignment was saved but its task status could not be updated; administrator follow-up is required.":"Task assignment could not be completed; the assignment was rolled back.",409);}
    return NextResponse.json({data},{status:201});
  }
  if(resource==="projects"&&ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
  if(resource==="tasks"&&ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
  if(resource==="submissions"){
    const v=submissionInput.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid submission.",details:v.error.flatten()},{status:422});
    if(ctx.role==="administrator")return errorResponse("Administrator accounts cannot submit task work.",403);
    const submissionType=ctx.role==="developer"?"developer_work":"testing_result";
    if(v.data.submission_type&&v.data.submission_type!==submissionType)return errorResponse("Submission type does not match your account role.",403);
    const {data,error}=await ctx.db.rpc("submit_workspace_work",{p_task_id:v.data.task_id,p_submission_type:submissionType,p_description:v.data.description,p_file_ids:v.data.attachment_ids||[]});
    if(error){const missingRpc=error.code==="PGRST202"||error.code==="42883"||error.message.toLowerCase().includes("submit_workspace_work");const closedTask=error.message.includes("Task is unavailable");const accessRejected=error.message.includes("Task access");return errorResponse(missingRpc?"The submission workflow migration is missing or not yet available in the Supabase schema cache.":closedTask?"This task is already submitted or completed, or is otherwise closed to new submissions.":accessRejected?"This task is not available to your account. Confirm you are an approved project member and are assigned to this task.":`Submission was rejected: ${error.message}`,missingRpc?503:403);} return NextResponse.json({data},{status:201});
  }
  if(resource==="test-results"&&ctx.role!=="tester")return errorResponse("Tester access required.",403);
  if(resource==="bugs"&&ctx.role!=="tester")return errorResponse("Tester access required.",403);
  const spec=resource==="projects"?projectInput:resource==="tasks"?taskInput:resource==="bugs"?bugInput:resource==="test-results"?resultInput:null;
  if(!spec)return errorResponse("This resource does not support creation.",405);
  const v=spec.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid workspace details.",details:v.error.flatten()},{status:422});
  const values=resource==="projects"?{...v.data,created_by:ctx.userId}:resource==="tasks"?{...v.data,created_by:ctx.userId}:resource==="bugs"?{...v.data,reported_by:ctx.userId}: {...v.data,tester_id:ctx.userId};
  const table=resource==="bugs"?"bug_reports":resource==="test-results"?"test_results":resource;
  const {data,error}=await ctx.db.from(table).insert(values as never).select().single(); if(error)return errorResponse("Could not save this record. Verify project access and related records.",400); return NextResponse.json({data},{status:201});
}

export async function PATCH(request:Request,{params}:{params:Promise<{resource:string}>}) {
  const {resource:raw}=await params; const parsed=resourceSchema.safeParse(raw); if(!parsed.success)return errorResponse("Unknown workspace resource.",404);
  const ctx=await context(); if("error" in ctx)return ctx.error;
  const id=new URL(request.url).searchParams.get("id"); if(!id||!z.string().uuid().safeParse(id).success)return errorResponse("A valid record id is required.",400);
  let body:unknown; try{body=await request.json();}catch{return errorResponse("Request body must be valid JSON.",400);}
  const resource=parsed.data; let table:string; let values:Record<string,unknown>;
  if(resource==="assignments"){
    if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
    const v=assignmentInput.safeParse(body);if(!v.success)return NextResponse.json({error:"Invalid assignment details.",details:v.error.flatten()},{status:422});
    const {data,error}=await ctx.db.from("task_assignments").update(v.data).eq("id",id).select().maybeSingle();
    if(error)return errorResponse("Could not update this assignment. Confirm the user is an eligible member of the task's project and that the task assignment is unique.",400);
    if(!data)return errorResponse("Assignment not found.",404);
    return NextResponse.json({data});
  } else if(resource==="submissions"){
    if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403); const v=reviewInput.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid review.",details:v.error.flatten()},{status:422});
    const {data,error}=await ctx.db.rpc("review_workspace_submission",{p_submission_id:id,p_status:v.data.status,p_feedback:v.data.feedback??null});
    if(error)return errorResponse("Could not review this submission.",400);return NextResponse.json({data});
  } else if(resource==="tasks"){
    if(ctx.role==="administrator") { const v=taskInput.partial().safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid task details.",details:v.error.flatten()},{status:422}); values={...v.data,updated_at:new Date().toISOString()}; }
    else { const v=statusInput.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid task status.",details:v.error.flatten()},{status:422}); if(v.data.status!=="In Progress")return errorResponse("Submit work through the task submission form to set this status.",403); values={...v.data,updated_at:new Date().toISOString()}; }
    table="tasks";
  } else if(resource==="projects"&&ctx.role==="administrator"){
    const v=projectInput.partial().safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid project details.",details:v.error.flatten()},{status:422}); table="projects"; values={...v.data,updated_at:new Date().toISOString()};
  } else if(resource==="bugs"&&(ctx.role==="administrator"||ctx.role==="tester")){
    const shape=bugInput.partial(); const v=shape.safeParse(body); if(!v.success)return NextResponse.json({error:"Invalid bug report.",details:v.error.flatten()},{status:422}); table="bug_reports"; values={...v.data,updated_at:new Date().toISOString()};
  } else return errorResponse("This update is not allowed for your role.",403);
  const {data,error}=await ctx.db.from(table).update(values as never).eq("id",id).select().maybeSingle(); if(error)return errorResponse("Could not update this record.",400); if(!data)return errorResponse("Record not found or access denied.",404);
  return NextResponse.json({data});
}

export async function DELETE(request:Request,{params}:{params:Promise<{resource:string}>}) {
  const {resource:raw}=await params; const parsed=resourceSchema.safeParse(raw); if(!parsed.success)return errorResponse("Unknown workspace resource.",404);
  const ctx=await context(); if("error" in ctx)return ctx.error;
  const id=new URL(request.url).searchParams.get("id"); if(!id||!z.string().uuid().safeParse(id).success)return errorResponse("A valid record id is required.",400);
  const resource=parsed.data;
  if(resource==="assignments"){
    if(ctx.role!=="administrator"&&ctx.role!=="developer"&&ctx.role!=="tester")return errorResponse("This assignment cannot be removed by your role.",403);
    let q=ctx.db.from("task_assignments").delete().eq("id",id);
    if(ctx.role!=="administrator")q=q.eq("user_id",ctx.userId);
    const {data,error}=await q.select("id").maybeSingle();if(error)return errorResponse("Could not remove this assignment.",400);if(!data)return errorResponse("Assignment not found or it does not belong to your account.",404);return NextResponse.json({deleted:true});
  }
  if(resource==="submissions"){
    if(ctx.role==="administrator")return errorResponse("Administrators review submissions instead of withdrawing them.",403);
    const {data,error}=await ctx.db.rpc("withdraw_workspace_submission",{p_submission_id:id});if(error)return errorResponse(error.message,403);return NextResponse.json({data});
  }
  if(ctx.role!=="administrator")return errorResponse("Administrator access required.",403);
  if(resource==="projects"){
    const {data:files,error:fileError}=await ctx.db.from("project_files").select("id,storage_path,file_name,file_type,file_size").eq("project_id",id);
    if(fileError)return errorResponse("Could not prepare project file cleanup.",400);
    if((files||[]).length>100||(files||[]).reduce((total,file)=>total+Number(file.file_size||0),0)>100*1024*1024)return errorResponse("This project has more than 100 files or more than 100 MiB of stored files. Remove some files first so deletion can safely back them up and restore them if needed.",413);
    const snapshots:Array<{path:string;name:string;type:string;body:Blob}>=[];
    for(const file of files||[]){const {data,error}=await ctx.db.storage.from("project-files").download(file.storage_path);if(error||!data)return errorResponse(`Project file ${file.file_name} could not be backed up for safe deletion; no project data was removed.`,409);snapshots.push({path:file.storage_path,name:file.file_name,type:file.file_type,body:data});}
    if(snapshots.length){const {error}=await ctx.db.storage.from("project-files").remove(snapshots.map(file=>file.path));if(error){const restored=await Promise.all(snapshots.map(file=>ctx.db.storage.from("project-files").upload(file.path,file.body,{contentType:file.type,upsert:true})));return errorResponse(restored.some(item=>item.error)?"Storage cleanup failed and one or more objects could not be restored; administrator repair is required.":"Storage cleanup failed; project records and files were restored.",409);}}
    const {data,error}=await ctx.db.rpc("delete_workspace_project_safely",{target_project:id});
    if(error||data!==true){const restored=await Promise.all(snapshots.map(file=>ctx.db.storage.from("project-files").upload(file.path,file.body,{contentType:file.type,upsert:true})));if(restored.some(item=>item.error))return errorResponse("Project deletion was blocked and one or more files could not be restored; administrator repair is required.",409);return errorResponse(error?"Project deletion failed; project files were restored.":"This project has submission history and was kept intact. Archive it to preserve approvals and feedback.",error?400:409);}
    return NextResponse.json({deleted:true,files_removed:snapshots.length});
  }
  const tables={tasks:"tasks",bugs:"bug_reports",members:"project_members"} as const;
  if(!(resource in tables))return errorResponse("This record cannot be deleted through this endpoint.",405);
  if(resource==="tasks") { const {data,error}=await ctx.db.rpc("delete_workspace_task_safely",{target_task:id});if(error)return errorResponse("Could not safely delete this task.",400);if(data!==true)return errorResponse("This task has submissions and must be retained for review history.",409);return NextResponse.json({deleted:true}); }
  const {data,error}=await ctx.db.from(tables[resource as keyof typeof tables]).delete().eq("id",id).select("id").maybeSingle(); if(error)return errorResponse("Could not delete this record.",400); if(!data)return errorResponse("Record not found.",404); return NextResponse.json({deleted:true});
}
