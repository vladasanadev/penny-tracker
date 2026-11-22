import {readWorkspace,readLedger,failure} from '../../../lib/private-store';
export const dynamic='force-dynamic';
export async function GET(){try{const [workspace,ledger]=await Promise.all([readWorkspace(),readLedger()]);return Response.json({format:'penny-export-v1',exportedAt:new Date().toISOString(),...workspace,ledger},{headers:{'Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="penny-private-export.json"','X-Content-Type-Options':'nosniff'}});}catch(e){return failure(e)}}
