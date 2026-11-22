import {hasSession} from '../../../lib/session';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
async function forward(req:Request){
 if(!await hasSession())return json({error:'Please sign in to open your private records.'},401);
 if(process.env.PENNY_STORAGE==='supabase'){try{const {supabaseRecords}=await import('../../../lib/supabase-ledger');return await supabaseRecords(req);}catch{return json({error:'Your records could not be loaded. Please try again.'},500);}}
 const base=process.env.PENNY_DATABASE_ORIGIN,service=process.env.PENNY_DATABASE_SERVICE_TOKEN,bridge=process.env.PENNY_DATABASE_BRIDGE_TOKEN;
 if(!base||!service||!bridge)return json({error:'Database connection is not configured.'},503);
 const url=new URL(req.url),upstreamUrl=new URL('/api/records',base);if(url.searchParams.has('file'))upstreamUrl.searchParams.set('file',url.searchParams.get('file')!);
 if(req.method==='POST'){
  if(req.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
  const ct=req.headers.get('content-type')||'';if(!ct.startsWith('application/json')&&!ct.startsWith('multipart/form-data'))return json({error:'Unsupported content type.'},415);
  if(Number(req.headers.get('content-length')||0)>4.2*1024*1024)return json({error:'Choose a PDF up to 4 MB.'},413);
 }
 try{
  const body=req.method==='POST'?await req.arrayBuffer():undefined;if(body&&body.byteLength>4.2*1024*1024)return json({error:'Choose a PDF up to 4 MB.'},413);
  const response=await fetch(upstreamUrl,{method:req.method,headers:{'Content-Type':req.headers.get('content-type')||'application/json','OAI-Sites-Authorization':'Bearer '+service,'X-Penny-Bridge':bridge},body,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
  return new Response(response.body,{status:response.status,headers:{'Content-Type':response.headers.get('content-type')||'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...(response.headers.get('content-disposition')?{'Content-Disposition':response.headers.get('content-disposition')!}:{})}});
 }catch{return json({error:'Could not reach your records. Please try again.'},502);}
}
export const GET=forward;export const POST=forward;
