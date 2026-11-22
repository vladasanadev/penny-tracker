import {z} from 'zod';
import {draftSchema} from './workspace';
export const assistantSchema=z.object({kind:z.enum(['answer','invoice','followup']),message:z.string().max(6000),paymentId:z.string().max(100).nullable(),draft:draftSchema.nullable()}).strict();
export const assistantFormat=z.toJSONSchema(assistantSchema,{io:'input'});
export function validateProposal(value:unknown,ids:string[]){const p=assistantSchema.parse(value);if(p.paymentId&&!ids.includes(p.paymentId))throw Error('Penny could not match that payment. Please select it manually.');if(p.draft?.paymentId&&!ids.includes(p.draft.paymentId))throw Error('Penny could not match that invoice to a payment.');if(p.kind==='invoice'&&!p.draft)throw Error('The invoice draft was incomplete. Try adding an amount and description.');return p;}
