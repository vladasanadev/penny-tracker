import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
export async function supabase(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)throw Error('Supabase is not configured.');const jar=await cookies();
 return createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll(values){try{values.forEach(({name,value,options})=>jar.set(name,value,{...options,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'}))}catch{/* Server components refresh in proxy. */}}}});
}
export async function supabaseOwner(){const db=await supabase();const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('Please sign in.');return {db,user};}
