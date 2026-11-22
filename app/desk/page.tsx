import {redirect} from 'next/navigation';
import {hasSession} from '../../lib/session';
import Desk from './desk';
export const dynamic='force-dynamic';
export default async function Page(){if(!await hasSession())redirect('/api/auth/login');return <Desk/>;}
