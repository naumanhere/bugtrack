import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bucket="project-files";
const defaultMax=50*1024*1024;
const defaultTypes=new Set(["application/pdf","text/plain","text/markdown","application/json","application/zip","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/msword","image/png","image/jpeg","image/gif","image/webp","text/csv","text/javascript","application/javascript","text/typescript","application/octet-stream"]);
const denied=(message:string,status:number)=>NextResponse.json({error:message},{status});
function maxBytes(){const n=Number(process.env.BUGTRACK_MAX_UPLOAD_BYTES);return Number.isInteger(n)&&n>0&&n<=50*1024*1024?n:defaultMax;}
function allowedTypes(){const configured=process.env.BUGTRACK_ALLOWED_FILE_TYPES?.split(",").map(x=>x.trim()).filter(Boolean);return configured?.length?new Set(configured.filter(type=>defaultTypes.has(type))):defaultTypes;}
async function auth(){
 const db=await createSupabaseServerClient();const {data,error}=await db.auth.getClaims();const id=data?.claims?.sub;
 if(error||typeof id!=="string")return {error:denied("Authentication required.",401)} as const;
 const {data:profile}=await db.from("profiles").select("role,approval_status").eq("id",id).maybeSingle();
 if(!profile||profile.approval_status!=="approved"||!(["administrator","developer","tester"] as string[]).includes(profile.role??""))return {error:denied("An approved workspace role is required.",403)} as const;
 return {db,id,role:profile.role as "administrator"|"developer"|"tester"} as const;
}
function cleanName(raw:string){const name=raw.normalize("NFKC").replace(/[\\/\0\x00-\x1f\x7f]/g,"_").replace(/\.\.+/g,".").trim().replace(/^[. ]+|[. ]+$/g,"").slice(0,180);return name||"upload";}
function safeFolder(raw:string){const s=z.string().max(500).safeParse(raw);if(!s.success)return null;const parts=raw.split("/").filter(Boolean);if(parts.some(p=>p==="."||p===".."||p.length>80||/[\\\0]/.test(p)))return null;return parts.join("/");}

export async function GET(request:Request){
 const ctx=await auth();if("error" in ctx)return ctx.error;
 const url=new URL(request.url);const fileId=z.string().uuid().safeParse(url.searchParams.get("file_id"));
 if(fileId.success){const {data:file,error}=await ctx.db.from("project_files").select("id,file_name,storage_path").eq("id",fileId.data).maybeSingle();if(error||!file)return denied("File not found or access denied.",404);const {data,error:signedError}=await ctx.db.storage.from(bucket).createSignedUrl(file.storage_path,60,{download:file.file_name});if(signedError||!data)return denied("A secure download is unavailable.",400);return NextResponse.json({data:{id:file.id,file_name:file.file_name,download_url:data.signedUrl}});}
 const project=z.string().uuid().safeParse(url.searchParams.get("project_id"));if(!project.success)return denied("A valid project_id is required.",400);
 const folder=safeFolder(url.searchParams.get("folder")||"");if(folder===null)return denied("Invalid folder path.",400);
 const search=url.searchParams.get("search")?.slice(0,120);
 const all=folder==="__all__";
 let q=ctx.db.from("project_files").select("*, uploader:profiles!project_files_uploaded_by_fkey(full_name)").eq("project_id",project.data).order("file_name").limit(250);
 if(!all)q=q.eq("folder_path",folder);
 if(search)q=q.ilike("file_name",`%${search.replace(/[,%()]/g,"")}%`);
 const {data,error}=await q;if(error)return denied("Could not list project files. Apply the workspace migration and confirm project access.",400);
 const files=await Promise.all(((data||[]) as Array<Record<string,unknown>>).map(async(file)=>{const path=String(file.storage_path);const [{data:preview},{data:download}]=await Promise.all([ctx.db.storage.from(bucket).createSignedUrl(path,60),ctx.db.storage.from(bucket).createSignedUrl(path,60,{download:String(file.file_name)})]);return {...file,preview_url:preview?.signedUrl||null,download_url:download?.signedUrl||null};}));
 return NextResponse.json({data:files,max_bytes:maxBytes(),allowed_types:[...allowedTypes()]});
}

export async function POST(request:Request){
 const ctx=await auth();if("error" in ctx)return ctx.error;
 let form:FormData;try{form=await request.formData();}catch{return denied("Upload must use multipart form data.",400);}
 const project=z.string().uuid().safeParse(form.get("project_id"));if(!project.success)return denied("A valid project_id is required.",400);
 const folder=safeFolder(String(form.get("folder")||""));if(folder===null)return denied("Invalid folder path.",400);
 const file=form.get("file");if(!(file instanceof File))return denied("Select a file to upload.",400);
 if(file.size<1||file.size>maxBytes())return denied(`File must be smaller than ${Math.floor(maxBytes()/1024/1024)} MiB.`,413);
 const types=allowedTypes();if(!types.has(file.type||"application/octet-stream"))return denied("This file type is not allowed.",415);
 const {data:projectRow,error:projectError}=await ctx.db.from("projects").select("id").eq("id",project.data).maybeSingle();if(projectError||!projectRow)return denied("Project is unavailable or you do not have access.",404);
 const name=cleanName(file.name);const storagePath=`${project.data}/${crypto.randomUUID()}${name.includes(".")?name.slice(name.lastIndexOf(".")).toLowerCase():""}`;
 const {error:uploadError}=await ctx.db.storage.from(bucket).upload(storagePath,file,{contentType:file.type||"application/octet-stream",upsert:false});if(uploadError)return denied("Storage upload failed. Confirm the private bucket and policies are configured.",400);
 const {data,error}=await ctx.db.from("project_files").insert({project_id:project.data,uploaded_by:ctx.id,file_name:name,storage_path:storagePath,file_type:file.type||"application/octet-stream",file_size:file.size,folder_path:folder}).select().single();
 if(error){await ctx.db.storage.from(bucket).remove([storagePath]);return denied("File metadata could not be saved; the uploaded object was removed.",400);}
 return NextResponse.json({data},{status:201});
}

export async function DELETE(request:Request){
 const ctx=await auth();if("error" in ctx)return ctx.error;if(ctx.role!=="administrator")return denied("Administrator access required to delete project files.",403);
 const id=z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"));if(!id.success)return denied("A valid file id is required.",400);
 const {data:file,error:lookupError}=await ctx.db.from("project_files").select("*").eq("id",id.data).maybeSingle();if(lookupError||!file)return denied("File not found or access denied.",404);
 const {data:object,error:downloadError}=await ctx.db.storage.from(bucket).download(file.storage_path);if(downloadError||!object)return denied("Storage object is missing; metadata was kept for repair.",409);
 const {error:removeError}=await ctx.db.storage.from(bucket).remove([file.storage_path]);if(removeError)return denied("Could not remove the stored file.",400);
 const {error:deleteError}=await ctx.db.from("project_files").delete().eq("id",id.data);
 if(deleteError){const {error:restoreError}=await ctx.db.storage.from(bucket).upload(file.storage_path,object,{contentType:file.file_type,upsert:false});return denied(restoreError?"File metadata deletion failed and storage restore also failed; administrator repair is required.":"File metadata deletion failed; the storage object was restored.",409);}
 return NextResponse.json({deleted:true});
}
