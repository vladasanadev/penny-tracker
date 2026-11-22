import Ledger from './ledger';
import RoomWelcome from './room/welcome';
import {hasSession} from '../lib/session';
export const dynamic='force-dynamic';
export default async function Home(){return await hasSession()?<Ledger/>:<RoomWelcome/>;}
