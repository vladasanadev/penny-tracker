import {cookies} from 'next/headers';
import {ORIGIN,SESSION,cookieOptions,headers} from '../../../../lib/session';
export async function POST(req:Request){
 if(req.headers.get('origin')!==ORIGIN)return new Response('Invalid origin',{status:403,headers});
 if(process.env.PENNY_STORAGE==='supabase'){const {supabase}=await import('../../../../lib/supabase');await (await supabase()).auth.signOut();}
 (await cookies()).set(SESSION,'',{...cookieOptions,maxAge:0});
 return new Response(null,{status:303,headers:{...headers,Location:ORIGIN}});
}
