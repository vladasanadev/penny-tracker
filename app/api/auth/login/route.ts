import {randomBytes} from 'node:crypto';
import {cookies} from 'next/headers';
import {ORIGIN,LOGIN,cookieOptions,headers,challenge} from '../../../../lib/session';
export async function GET(req:Request){
 if(new URL(req.url).origin!==ORIGIN)return Response.redirect(ORIGIN+'/api/auth/login',303);
 if(process.env.PENNY_STORAGE==='supabase'){const {supabase}=await import('../../../../lib/supabase');const db=await supabase();const {data,error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:ORIGIN+'/api/auth/callback'}});if(error||!data.url)return new Response('Sign-in is unavailable. Check the Google provider setup.',{status:503,headers});return new Response(null,{status:303,headers:{...headers,Location:data.url}});}
 const base=process.env.PENNY_DATABASE_ORIGIN;
 if(!base)return new Response('Login is not configured.',{status:503,headers});
 const verifier=randomBytes(32).toString('base64url');
 (await cookies()).set(LOGIN,verifier,{...cookieOptions,maxAge:600});
 const url=new URL('/api/vercel-login',base);url.searchParams.set('challenge',challenge(verifier));
 return new Response(null,{status:303,headers:{...headers,Location:url.toString()}});
}
