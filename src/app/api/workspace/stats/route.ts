import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(){
 const db=await createSupabaseServerClient();const {data:claims,error:authError}=await db.auth.getClaims();const id=claims?.claims?.sub;
 if(authError||typeof id!=="string")return NextResponse.json({error:"Authentication required."},{status:401});
 const {data:profile,error}=await db.from("profiles").select("role,approval_status").eq("id",id).maybeSingle();
 if(error||!profile||profile.approval_status!=="approved")return NextResponse.json({error:"An approved workspace role is required."},{status:403});
 const count=async(table:string,column="id",value?:string)=>{let q=db.from(table).select("id",{count:"exact",head:true});if(column!=="id"&&value)q=q.eq(column,value);const r=await q;return r.error?null:r.count??0;};
 const pendingSubmissionsQuery=db.from("submissions").select("id",{count:"exact",head:true}).eq("status","Pending").is("withdrawn_at",null);
 const [totalProjects,activeProjects,completedProjects,totalTasks,pendingTasks,inProgressTasks,completedTasks,pendingSubmissionsResult,openBugs,developers,testers,notRunTests,passedTests]=await Promise.all([
  count("projects"),count("projects","status","Active"),count("projects","status","Completed"),count("tasks"),count("tasks","status","Pending"),count("tasks","status","In Progress"),count("tasks","status","Completed"),pendingSubmissionsQuery,count("bug_reports","status","Open"),count("profiles","role","developer"),count("profiles","role","tester"),count("test_results","status","Not Run"),count("test_results","status","Passed")
 ]);
 const pendingSubmissions=pendingSubmissionsResult.error?null:pendingSubmissionsResult.count??0;
 return NextResponse.json({data:{totalProjects,activeProjects,completedProjects,totalTasks,pendingTasks,inProgressTasks,completedTasks,pendingSubmissions,openBugs,developers,testers,notRunTests,passedTests,role:profile.role},partial:[totalProjects,activeProjects,completedProjects,totalTasks,pendingTasks,inProgressTasks,completedTasks,pendingSubmissions,openBugs,notRunTests,passedTests,...(profile.role==="administrator"?[developers,testers]:[])].some(v=>v===null)});
}
