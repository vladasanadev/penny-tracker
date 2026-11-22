import {createHmac, timingSafeEqual, createHash} from 'node:crypto';
import {cookies} from 'next/headers';
export const ORIGIN=process.env.PENNY_APP_URL||'http://localhost:3000';
export const SESSION='__Host-penny-session';
export const LOGIN='__Host-penny-login';
export const cookieOptions={httpOnly:true,secure:true,sameSite:'lax' as const,path:'/'};
export const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'};
type Claims={purpose:string;aud:string;sub:string;exp:number;challenge?:string};
function secret(){const value=process.env.PENNY_DATABASE_BRIDGE_TOKEN;if(!value)throw Error('Login is not configured');return value;}
function signature(payload:string){return createHmac('sha256',secret()).update('penny-auth-v1.'+payload).digest('base64url');}
export function sign(claims:Claims){const payload=Buffer.from(JSON.stringify(claims)).toString('base64url');return payload+'.'+signature(payload);}
export function verify(token:string|undefined,purpose:string):Claims|null{
 try{if(!token||token.length>2048)return null;const parts=token.split('.');if(parts.length!==2)return null;const [payload,sig]=parts,a=Buffer.from(sig),b=Buffer.from(signature(payload));if(a.length!==b.length||!timingSafeEqual(a,b))return null;
 const c=JSON.parse(Buffer.from(payload,'base64url').toString()) as Claims;
 const now=Math.floor(Date.now()/1000),maxAge=purpose==='login'?120:7*86400;
 if(c.purpose!==purpose||c.aud!==ORIGIN||c.sub!=='owner'||!Number.isInteger(c.exp)||c.exp<=now||c.exp>now+maxAge)return null;return c;
 }catch{return null;}
}
export function challenge(verifier:string){return createHash('sha256').update(verifier).digest('base64url');}
export async function hasSession(){if(process.env.PENNY_STORAGE==='supabase'){try{const {supabaseOwner}=await import('./supabase');await supabaseOwner();return true;}catch{return false;}}return !!verify((await cookies()).get(SESSION)?.value,'session');}
