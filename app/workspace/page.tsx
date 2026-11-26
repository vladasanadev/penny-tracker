import {redirect} from 'next/navigation';
import Ledger from '../ledger';
import {hasSession} from '../../lib/session';
export const dynamic='force-dynamic';
export default async function Page(){if(!await hasSession())redirect('/api/auth/login');return <Ledger/>;}
