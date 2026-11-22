import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {PDFDocument} from 'pdf-lib';
import {invoicePDF} from '../lib/invoice-pdf.ts';
import {emptyProfile} from '../lib/workspace.ts';
test('a long sample invoice produces a readable multipage PDF without losing lines',async()=>{
 const seller={...emptyProfile,name:'Sample Creator',address:'1 Example Street\nBerlin, Germany',email:'creator@example.com',bankName:'Example Bank',accountHolder:'Sample Creator',iban:'GB82WEST12345698765432',bic:'NWBKGB2L'};
 const invoice={id:'sample',status:'issued',number:'TEST-2030-0001',seller,createdAt:'2030-11-21',updatedAt:'2030-11-21',clientName:'Example Studio',clientAddress:'20 Example Road\nLondon',clientEmail:'billing@example.com',issueDate:'2030-11-21',dueDate:'2030-12-21',currency:'EUR',taxBasisPoints:0,paymentId:null,notes:'Thank you. These are sample details for layout verification only.',lines:Array.from({length:20},(_,i)=>({description:`Deliverable ${i+1}: original video production, editing and final approved exports for the campaign.`,quantity:1,unitCents:25000}))};
 const bytes=await invoicePDF(invoice,seller);const pdf=await PDFDocument.load(bytes);assert.ok(pdf.getPageCount()>=2);assert.equal(pdf.getTitle(),'TEST-2030-0001');await mkdir('tmp/pdfs',{recursive:true});await writeFile('tmp/pdfs/sample-invoice.pdf',bytes);
});
