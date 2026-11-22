import {hasSession} from '../../../lib/session';
export const dynamic='force-dynamic';
// Deliberately disabled: this workspace must never incur AI API usage charges.
export async function POST(){
 if(!await hasSession())return Response.json({error:'Please sign in.'},{status:401});
 return Response.json({error:'AI API calls are disabled. Manual invoices and follow-up messages are available without API credits.'},{status:403,headers:{'Cache-Control':'private, no-store'}});
}
