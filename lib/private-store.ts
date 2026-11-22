import {hasSession} from './session';
import {actionSchema,applyAction,emptyWorkspace,type Workspace} from './workspace';
export class StoreError extends Error{constructor(message:string,public status=500){super(message);}}
export async function bridge(path:string,body?:unknown){
 const base=process.env.PENNY_DATABASE_ORIGIN,service=process.env.PENNY_DATABASE_SERVICE_TOKEN,token=process.env.PENNY_DATABASE_BRIDGE_TOKEN;
 if(!base||!service||!token)throw new StoreError('Private storage is not configured.',503);
 const r=await fetch(new URL(path,base),{method:body?'POST':'GET',headers:{'Content-Type':'application/json','OAI-Sites-Authorization':'Bearer '+service,'X-Penny-Bridge':token},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
 const data=await r.json();if(!r.ok)throw new StoreError(data.error||'Storage is unavailable.',r.status);return data;
}
export async function readWorkspace():Promise<{workspace:Workspace;revision:number}>{
 if(!await hasSession())throw new StoreError('Please sign in.',401);
 if(process.env.PENNY_STORAGE==='supabase'){
  const {supabaseOwner}=await import('./supabase');const {db,user}=await supabaseOwner();
  const {data,error}=await db.from('penny_workspaces').select('document,revision').eq('user_id',user.id).maybeSingle();if(error)throw new StoreError('Could not load your workspace.');
  return {workspace:data?.document||emptyWorkspace(),revision:data?.revision??0};
 }
 return bridge('/api/workspace');
}
export async function saveWorkspace(body:unknown){
 if(!await hasSession())throw new StoreError('Please sign in.',401);
 const a=actionSchema.parse(body);
 if(process.env.PENNY_STORAGE!=='supabase')return bridge('/api/workspace',a);
 const {supabaseOwner}=await import('./supabase');const {db,user}=await supabaseOwner();
 const {error:insertError}=await db.from('penny_workspaces').upsert({user_id:user.id,document:emptyWorkspace(),revision:0},{onConflict:'user_id',ignoreDuplicates:true});if(insertError)throw new StoreError('Could not initialize your workspace.');
 const old=await readWorkspace();if(old.revision!==a.revision)throw new StoreError('Your workspace changed. Reload before saving.',409);
 const workspace=applyAction(old.workspace,a);
 const {data,error}=await db.from('penny_workspaces').update({document:workspace,revision:old.revision+1}).eq('user_id',user.id).eq('revision',old.revision).select('revision');
 if(error)throw new StoreError('Could not save your workspace.');if(!data.length)throw new StoreError('Your workspace changed. Reload before saving.',409);
 return {workspace,revision:old.revision+1};
}
export async function reserveAI(){
 if(!await hasSession())throw new StoreError('Please sign in.',401);
 if(process.env.PENNY_STORAGE!=='supabase')return bridge('/api/workspace',{action:'reserve_ai'});
 const {supabaseOwner}=await import('./supabase');const {db}=await supabaseOwner();const {data,error}=await db.rpc('penny_reserve_ai');
 if(error)throw new StoreError('AI request limit could not be checked.',503);if(!data)throw new StoreError('Today’s 30 AI requests are used. You can still create invoices manually.',429);
}
export async function readLedger(){
 if(!await hasSession())throw new StoreError('Please sign in.',401);
 if(process.env.PENNY_STORAGE==='supabase'){const {getSupabaseLedger}=await import('./supabase-ledger');return (await getSupabaseLedger()).document;}
 return bridge('/api/records');
}
export function failure(e:unknown){const status=e instanceof StoreError?e.status:400;return Response.json({error:e instanceof Error?e.message:'Please try again.'},{status,headers:{'Cache-Control':'private, no-store'}});}
export async function requestBody(req:Request,max=100000){if(req.headers.get('origin')!==new URL(req.url).origin)throw new StoreError('Invalid request origin.',403);if(!req.headers.get('content-type')?.startsWith('application/json'))throw new StoreError('JSON required.',415);if(Number(req.headers.get('content-length')||0)>max)throw new StoreError('Request too large.',413);const text=await req.text();if(text.length>max)throw new StoreError('Request too large.',413);return JSON.parse(text);}
