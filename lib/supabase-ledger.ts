import {supabaseOwner} from './supabase';
import {recordActions,type Payment} from './payment-schema';
import {StoreError} from './private-store';
type Event={id:string;paymentId:string;kind:string;channel:string;actedOn:string;message:string;createdAt:string};
type Attachment={id:string;paymentId:string;filename:string;size:number;createdAt:string;objectKey:string};
type Ledger={records:Payment[];events:Event[];attachments:Attachment[]};
const empty=():Ledger=>({records:[],events:[],attachments:[]});
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store'}});
export async function getSupabaseLedger(){const {db,user}=await supabaseOwner();const {data,error}=await db.from('penny_ledgers').select('document,revision').eq('user_id',user.id).maybeSingle();if(error)throw new StoreError('Could not load your records.');return {db,user,document:(data?.document||empty()) as Ledger,revision:(data?.revision??0) as number};}
export async function supabaseRecords(req:Request){
 const {db,user,document,revision}=await getSupabaseLedger(),now=new Date().toISOString();const fileId=new URL(req.url).searchParams.get('file');
 if(req.method==='GET'){
  if(!fileId)return json(document);
  const item=document.attachments.find(a=>a.id===fileId);if(!item)return json({error:'File not found.'},404);
  const {data,error}=await db.storage.from('penny-invoices').download(item.objectKey);if(error||!data)return json({error:'File not found.'},404);
  return new Response(data,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="invoice.pdf"; filename*=UTF-8''${encodeURIComponent(item.filename)}`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Invalid origin.'},403);
 if(Number(req.headers.get('content-length')||0)>4.2*1024*1024)return json({error:'Choose a PDF up to 4 MB.'},413);
 let uploaded:string|undefined;let resultId:string|undefined;
 if(req.headers.get('content-type')?.startsWith('multipart/form-data')){
  const form=await req.formData(),file=form.get('file'),paymentId=form.get('paymentId');
  if(!(file instanceof File)||file.size>4194304||file.size===0||typeof paymentId!=='string')return json({error:'Choose a PDF up to 4 MB.'},400);
  if(!document.records.some(p=>p.id===paymentId))return json({error:'Payment not found.'},404);
  const bytes=await file.arrayBuffer();if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')return json({error:'Only PDFs are supported.'},400);
  resultId=crypto.randomUUID();uploaded=`${user.id}/${resultId}.pdf`;const {error}=await db.storage.from('penny-invoices').upload(uploaded,bytes,{contentType:'application/pdf'});if(error)throw new StoreError('Could not store your PDF.');
  document.attachments.unshift({id:resultId,paymentId,filename:file.name.replace(/[\x00-\x1f]/g,'').slice(0,200),size:file.size,createdAt:now,objectKey:uploaded});
 }else{
  if(!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required.'},415);
  const raw=await req.text();if(raw.length>30000)return json({error:'Request too large.'},413);
  const parsed=recordActions.safeParse(JSON.parse(raw));if(!parsed.success)return json({error:'Check the payment fields.'},400);const a=parsed.data;
  const p=document.records.find(p=>p.id===a.id);resultId=a.id;
  if(a.action==='save'){
   if(a.record.posted&&a.record.due&&a.record.due<a.record.posted)return json({error:'Due date cannot be before posting date.'},400);
   if(a.id&&(!p||p.revision!==a.revision))return json({error:'This record changed. Reopen it before saving.'},409);
   if(p){Object.assign(p,a.record,{updatedAt:now,revision:p.revision+1});if(p.status==='paid')p.nextFollowup=null;}
   else{if(document.records.length>=1000)return json({error:'Workspace limit reached.'},400);resultId=crypto.randomUUID();document.records.unshift({...a.record,id:resultId,archived:0,revision:1,createdAt:now,updatedAt:now});}
  }else{
   if(!p)return json({error:'Payment not found.'},404);
   if(a.action==='status'){if(p.revision!==a.revision)return json({error:'This record changed. Reopen it before saving.'},409);p.status=a.status;if(p.status==='paid')p.nextFollowup=null;}
   if(a.action==='archive')p.archived=a.archived?1:0;
   if(a.action==='followup'){document.events.unshift({id:crypto.randomUUID(),paymentId:p.id,kind:'sent',channel:a.channel,actedOn:a.actedOn,message:a.message,createdAt:now});p.nextFollowup=a.nextFollowup;}
   p.updatedAt=now;p.revision++;
  }
 }
 const {error:init}=await db.from('penny_ledgers').upsert({user_id:user.id,document:empty(),revision:0},{onConflict:'user_id',ignoreDuplicates:true});
 const {data,error}=init?{data:null,error:init}:await db.from('penny_ledgers').update({document,revision:revision+1}).eq('user_id',user.id).eq('revision',revision).select('revision');
 if(error||!data?.length){if(uploaded)await db.storage.from('penny-invoices').remove([uploaded]);return json({error:error?'Could not save your records.':'Your records changed. Refresh before saving.'},error?500:409);}
 return json({ok:true,id:resultId});
}
