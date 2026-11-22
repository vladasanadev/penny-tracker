import {readWorkspace,failure,StoreError} from '../../../../lib/private-store';
export const dynamic='force-dynamic';
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const {workspace}=await readWorkspace();const invoice=workspace.invoices.find(i=>i.id===id);if(!invoice)throw new StoreError('Invoice not found.',404);const {invoicePDF}=await import('../../../../lib/invoice-pdf');const bytes=await invoicePDF(invoice,workspace.profile);return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${invoice.number||'invoice-draft'}.pdf"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}catch(e){return failure(e)}
}
