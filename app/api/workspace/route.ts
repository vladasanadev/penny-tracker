import {readWorkspace,saveWorkspace,requestBody,failure} from '../../../lib/private-store';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'};
export async function GET(){try{return Response.json({...await readWorkspace(),aiReady:false,storage:process.env.PENNY_STORAGE==='supabase'?'supabase':'private-cloud'},{headers});}catch(e){return failure(e)}}
export async function POST(req:Request){try{return Response.json(await saveWorkspace(await requestBody(req)),{headers});}catch(e){return failure(e)}}
