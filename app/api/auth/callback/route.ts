import {cookies} from 'next/headers';
import {ORIGIN,LOGIN,SESSION,cookieOptions,headers,challenge,verify,sign} from '../../../../lib/session';
export async function GET(req:Request){
 if(process.env.PENNY_STORAGE==='supabase'){const code=new URL(req.url).searchParams.get('code');if(!code||new URL(req.url).origin!==ORIGIN)return new Response('Invalid sign-in link.',{status:401,headers});const {supabase}=await import('../../../../lib/supabase');const db=await supabase();const {error}=await db.auth.exchangeCodeForSession(code);if(error)return new Response('Sign-in expired. Please try again.',{status:401,headers});return new Response(null,{status:303,headers:{...headers,Location:ORIGIN+'/desk'}});}
 const jar=await cookies(),proof=verify(new URL(req.url).searchParams.get('proof')??undefined,'login'),verifier=jar.get(LOGIN)?.value;
 if(new URL(req.url).origin!==ORIGIN||!proof||!verifier||proof.challenge!==challenge(verifier))return new Response('This sign-in link expired. Return to Penny and sign in again.',{status:401,headers});
 jar.set(LOGIN,'',{...cookieOptions,maxAge:0});
 jar.set(SESSION,sign({purpose:'session',aud:ORIGIN,sub:'owner',exp:Math.floor(Date.now()/1000)+7*86400}),{...cookieOptions,maxAge:7*86400});
 return new Response(null,{status:303,headers:{...headers,Location:ORIGIN+'/workspace'}});
}
