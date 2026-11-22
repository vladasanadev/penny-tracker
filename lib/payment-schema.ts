import {z} from 'zod';
const nullableText=(length:number)=>z.string().trim().max(length).nullable();
const validDate=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
const date=z.string().refine(validDate).nullable();
const fields=z.object({title:z.string().trim().min(1).max(140),brands:z.string().trim().min(1).max(500),payer:nullableText(140),contact:nullableText(140),email:z.union([z.string().email().max(254),z.null()]),amount:z.number().int().min(1).max(1000000000).nullable(),currency:z.literal('USD'),status:z.enum(['unpaid','paid','unconfirmed']),method:z.enum(['invoice','platform','other']),posted:date,due:date,terms:nullableText(300),invoiceStatus:z.enum(['needed','prepared','sent','not_needed','unknown']),invoiceNumber:nullableText(100),nextAction:nullableText(300),nextFollowup:date,platformUrl:z.union([z.string().url().max(2000).refine(v=>v.startsWith('https://')),z.null()]),notes:nullableText(8000)});
export const recordActions=z.discriminatedUnion('action',[
 z.object({action:z.literal('save'),id:z.string().max(100).optional(),revision:z.number().int().optional(),record:fields}),
 z.object({action:z.literal('status'),id:z.string(),status:z.enum(['unpaid','paid','unconfirmed']),revision:z.number().int()}),
 z.object({action:z.literal('followup'),id:z.string(),channel:z.enum(['Email','DM','Platform','Other']),actedOn:z.string().refine(validDate),message:z.string().trim().min(1).max(8000),nextFollowup:date}),
 z.object({action:z.literal('archive'),id:z.string(),archived:z.boolean()})
]);

export type Payment=import('zod').infer<typeof fields>&{id:string;revision:number;archived:number;createdAt:string;updatedAt:string};
