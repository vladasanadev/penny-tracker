# Set up your own Penny

## Database and sign-in

1. Create your own Supabase project and run `setup/supabase.sql` once in the SQL editor. This creates user-owned workspace and payment tables plus a private PDF bucket. It does not insert financial records.
2. Enable Google in Supabase Auth and configure your own Google OAuth client. Follow the callback URL displayed by Supabase in your Google provider configuration.
3. Add `http://localhost:3000/api/auth/callback` and your production `https://YOUR_DOMAIN/api/auth/callback` to the Supabase redirect allowlist.
4. Copy `.env.example` to `.env.local`. Set your Supabase URL, publishable key, `PENNY_STORAGE=supabase`, and `PENNY_APP_URL`. Never add a service-role key to the browser or commit real environment files.
5. Run `npm ci` and `npm run dev`, sign in with Google, and fill in Billing privately. New accounts start empty.

The Supabase adapter and row-level policies are provided, but must be tested with your project. Before inviting others, create records in two different accounts and verify that each account cannot read the other's invoices, billing profile, ledger or PDF files. Check that signed-out API requests are rejected.

## Deploy on Vercel

Import this repository into your own Vercel project. Configure the same four variables from `.env.example`, with `PENNY_APP_URL` set to your production HTTPS origin. Add that callback URL in Supabase and deploy. Do not copy deployment bindings or credentials from another workspace. Hosting and database providers have their own quotas and terms.

AI API requests are intentionally disabled in `app/api/assistant/route.ts`. No AI key, credit claim or paid AI connection is required. Follow-up text is generated from templates and your confirmed payment fields.

## Invoices and backups

- Enter seller and bank details only in the signed-in Billing form. They are saved in your private database, never source files.
- Save an invoice draft, review it, issue it, then download the PDF. Issuing allocates a sequential number and preserves a fixed billing snapshot. It does not send the invoice or mark it paid.
- Unknown dates and amounts remain unknown. Review your tax treatment and invoice prefix before issuing. The payment ledger currently uses USD; generated invoices support USD, EUR and GBP.
- Issued invoices are immutable in the current UI. Credit notes, partial payments, recurring invoices and bank reconciliation are not implemented.
- Export your private JSON backup at `/api/export`. It includes attachment metadata; download attached PDFs separately. Never put these files into Git.
- The JSON store supports small personal workspaces (up to 500 generated invoices and 1,000 payments). Larger installations should use normalized tables and additional audit/retention controls.

## Customize the room

Replace `public/room-assets/v1/{desktop,mobile}/{seated,reaching}.webp` with your own transparent avatar artwork. Update room previews and version the asset path when replacing files because the assets are cached immutably. Palette and camera bounds are in `app/room/scene.ts`; styles are under `app/room`. The desk at `/desk` does not load Three.js. Per-user avatar uploads are not implemented.

The source also retains an environment-configured legacy private backend adapter. No backend instance, credentials or database is included; use Supabase for a new installation.
