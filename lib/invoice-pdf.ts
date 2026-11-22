import {PDFDocument,rgb,type PDFFont} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {totals,money,type Invoice,type Profile} from './workspace';
export async function invoicePDF(invoice:Invoice,profile:Profile){
 const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);
 const font=await pdf.embedFont(await readFile(path.join(process.cwd(),'public/fonts/penny-invoice.ttf')),{subset:true});
 const seller=invoice.seller||profile,ink=rgb(.25,.13,.18),muted=rgb(.47,.43,.43),rose=rgb(.62,.36,.42),cream=rgb(.98,.96,.91);
 let page=pdf.addPage([595.28,841.89]),y=784;
 const width=499;
 function wrap(value:string,max:number,size=10){const out:string[]=[];for(const paragraph of value.split('\n')){let line='';for(const word of paragraph.split(/\s+/)){if(!word)continue;const test=line?line+' '+word:word;if(font.widthOfTextAtSize(test,size)>max&&line){out.push(line);line=word;}else line=test;while(font.widthOfTextAtSize(line,size)>max){let cut=line.length-1;while(cut>1&&font.widthOfTextAtSize(line.slice(0,cut),size)>max)cut--;out.push(line.slice(0,cut));line=line.slice(cut);}}out.push(line);}return out;}
 function room(height:number){if(y-height<65){page=pdf.addPage([595.28,841.89]);y=784;}}
 function line(text:string,x=48,size=10,color=ink){page.drawText(text,{x,y,size,font,color});}
 function block(text:string,size=10,color=ink,max=width){for(const l of wrap(text,max,size)){room(size+5);line(l,48,size,color);y-=size+5;}}
 function heading(text:string){room(48);y-=20;block(text.toUpperCase(),9,rose);y-=5;}
 pdf.setTitle(invoice.number||'Invoice draft');pdf.setAuthor(seller.name||'Penny');pdf.setCreator('Penny');
 page.drawRectangle({x:0,y:815,width:595.28,height:27,color:cream});
 line(invoice.status==='issued'?'Invoice':'Invoice draft',48,29);y-=29;line(invoice.number||'DRAFT · NOT ISSUED',48,10,rose);y-=31;
 block(seller.name||'Your billing name',13);block(seller.address||'Billing address not provided');if(seller.email)block(seller.email);if(seller.taxId)block('Tax ID: '+seller.taxId,9,muted);
 heading('Bill to');block(invoice.clientName||'Client name to confirm',13);block(invoice.clientAddress||'Client billing address to confirm');if(invoice.clientEmail)block(invoice.clientEmail);
 y-=14;block('Issued: '+invoice.issueDate+'    ·    '+(invoice.dueDate?'Due: '+invoice.dueDate:'Due date: not agreed'),10,muted);y-=18;
 function tableHead(){room(55);page.drawRectangle({x:48,y:y-9,width,height:26,color:cream});line('Description',58,9);line('Qty',350,9);line('Rate',393,9);line('Amount',480,9);y-=34;}
 tableHead();
 for(const item of invoice.lines){const lines=wrap(item.description,280,10),h=lines.length*15+15;if(y-h<65){page=pdf.addPage([595.28,841.89]);y=784;tableHead();}const start=y;for(const l of lines){line(l,58);y-=15;}page.drawText(String(item.quantity),{x:350,y:start,size:10,font,color:ink});const rate=money(item.unitCents,invoice.currency),amount=money(item.quantity*item.unitCents,invoice.currency);page.drawText(rate,{x:455-font.widthOfTextAtSize(rate,10),y:start,size:10,font,color:ink});page.drawText(amount,{x:537-font.widthOfTextAtSize(amount,10),y:start,size:10,font,color:ink});y=start-h;page.drawLine({start:{x:48,y:y+15},end:{x:547,y:y+15},thickness:.5,color:cream});}
 const t=totals(invoice);room(105);y-=12;for(const [label,value] of [['Subtotal',t.subtotal],[`Tax (${invoice.taxBasisPoints/100}%)`,t.tax],['Total',t.total]] as const){line(label,350,label==='Total'?13:10);const formatted=money(value,invoice.currency),size=label==='Total'?14:10;line(formatted,537-font.widthOfTextAtSize(formatted,size),size);y-=25;}
 if(invoice.notes){heading('Notes');block(invoice.notes);}
 if(seller.iban||seller.bankName){room(145);heading('Payment details');if(seller.bankName)block(seller.bankName);if(seller.accountHolder)block('Account holder: '+seller.accountHolder);if(seller.iban)block('IBAN: '+seller.iban);if(seller.bic)block('BIC / SWIFT: '+seller.bic);if(invoice.number)block('Reference: '+invoice.number);}
 const pages=pdf.getPages();pages.forEach((p,i)=>p.drawText(`${i+1} / ${pages.length}${invoice.status==='draft'?'    ·    Draft for review':''}`,{x:48,y:32,size:8,font,color:muted}));
 return pdf.save();
}
