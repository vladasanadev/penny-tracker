import {z} from 'zod';
const text=(n:number)=>z.string().trim().max(n);
export const dateSchema=z.string().refine(v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v,'Enter a valid date');
export function validIban(value:string){const v=value.replace(/\s/g,'').toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v))return false;const digits=(v.slice(4)+v.slice(0,4)).replace(/[A-Z]/g,c=>String(c.charCodeAt(0)-55));let n=0;for(const c of digits)n=(n*10+Number(c))%97;return n===1;}
export const profileSchema=z.object({name:text(160),address:text(600),email:z.union([z.literal(''),z.email().max(254)]),taxId:text(100),bankName:text(120),accountHolder:text(160),iban:text(40).transform(v=>v.replace(/\s/g,'').toUpperCase()).refine(v=>!v||validIban(v),'Check the IBAN'),bic:text(11).transform(v=>v.toUpperCase()).refine(v=>!v||/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(v),'Check the BIC'),currency:z.enum(['USD','EUR','GBP']),prefix:z.string().regex(/^[A-Z0-9-]{1,12}$/),signature:text(80),workspaceName:text(60)}).strict();
export type Profile=z.infer<typeof profileSchema>;
export const emptyProfile:Profile={name:'',address:'',email:'',taxId:'',bankName:'',accountHolder:'',iban:'',bic:'',currency:'USD',prefix:'INV',signature:'',workspaceName:'My workspace'};
export const lineSchema=z.object({description:z.string().trim().min(1).max(400),quantity:z.number().int().min(1).max(1000),unitCents:z.number().int().min(0).max(100000000)}).strict();
export const draftSchema=z.object({clientName:text(160),clientAddress:text(600),clientEmail:z.union([z.literal(''),z.email().max(254)]),issueDate:dateSchema,dueDate:dateSchema.nullable(),currency:z.enum(['USD','EUR','GBP']),lines:z.array(lineSchema).min(1).max(30),taxBasisPoints:z.number().int().min(0).max(10000),notes:text(2000),paymentId:z.string().max(100).nullable()}).strict().refine(d=>!d.dueDate||d.dueDate>=d.issueDate,'Due date must be on or after issue date').refine(d=>totals(d).total<=1000000000,'Invoice total exceeds the limit');
export type Draft=z.infer<typeof draftSchema>;
export type Invoice=Draft&{id:string;status:'draft'|'issued';number:string|null;seller:Profile|null;createdAt:string;updatedAt:string};
export type Workspace={profile:Profile;invoices:Invoice[];nextSequence:number};
export const emptyWorkspace=():Workspace=>({profile:{...emptyProfile},invoices:[],nextSequence:1});
export function totals(d:{lines:{quantity:number;unitCents:number}[];taxBasisPoints:number}){const subtotal=d.lines.reduce((n,l)=>n+l.quantity*l.unitCents,0);const tax=Math.round(subtotal*d.taxBasisPoints/10000);return {subtotal,tax,total:subtotal+tax};}
export function money(cents:number,currency='USD'){return new Intl.NumberFormat('en-US',{style:'currency',currency}).format(cents/100);}
export const actionSchema=z.discriminatedUnion('action',[
 z.object({action:z.literal('profile'),revision:z.number().int().min(0),profile:profileSchema}),
 z.object({action:z.literal('draft'),revision:z.number().int().min(0),id:z.uuid().optional(),draft:draftSchema}),
 z.object({action:z.literal('issue'),revision:z.number().int().min(0),id:z.uuid(),confirmed:z.literal(true)}),
 z.object({action:z.literal('deleteDraft'),revision:z.number().int().min(0),id:z.uuid()})
]);
export function applyAction(current:Workspace,action:z.infer<typeof actionSchema>,now=new Date().toISOString()):Workspace{
 const w=structuredClone(current);
 if(action.action==='profile'){w.profile=action.profile;return w;}
 const index='id' in action?w.invoices.findIndex(i=>i.id===action.id):-1;
 if(action.action==='draft'){
  if(action.id&&index<0)throw Error('Draft not found.');
  if(index>=0&&w.invoices[index].status==='issued')throw Error('Issued invoices cannot be edited.');
  const draft:Invoice={...action.draft,id:action.id||crypto.randomUUID(),status:'draft',number:null,seller:null,createdAt:index>=0?w.invoices[index].createdAt:now,updatedAt:now};
  if(index>=0)w.invoices[index]=draft;else {if(w.invoices.length>=500)throw Error('Your workspace has reached 500 invoices. Export your records before expanding storage.');w.invoices.unshift(draft);}return w;
 }
 if(index<0)throw Error('Invoice not found.');const inv=w.invoices[index];
 if(action.action==='deleteDraft'){if(inv.status!=='draft')throw Error('Issued invoices cannot be deleted.');w.invoices.splice(index,1);return w;}
 if(inv.status==='issued')return w;
 draftSchema.parse(invFields(inv));
 if(!w.profile.name||!w.profile.address||!w.profile.email)throw Error('Complete your name, billing address and email in Billing first.');
 if(!inv.clientName||!inv.clientAddress)throw Error('Add the client’s billing name and address first.');
 if(totals(inv).total<=0)throw Error('Add a positive invoice amount.');
 inv.status='issued';inv.number=`${w.profile.prefix}-${inv.issueDate.slice(0,4)}-${String(w.nextSequence++).padStart(4,'0')}`;inv.seller=structuredClone(w.profile);inv.updatedAt=now;return w;
}
export function invFields(i:Invoice):Draft{const {id,status,number,seller,createdAt,updatedAt,...draft}=i;return draft;}
