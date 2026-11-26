# Penny Tracker

A private client payment tracker with a cozy interactive 3D room and a focused invoice desk.

![The Penny room](public/room-assets/v1/preview-desktop.webp)

- Track clients, invoices, platform payouts, payment status and due dates.
- See overdue payments and missing information without inventing amounts or deadlines.
- Copy editable lowercase follow-up messages; nothing is sent automatically.
- Save your billing profile privately and create draft or issued PDF invoices.
- Use Google login and a Supabase database with user-scoped row-level security.
- Use the mobile-friendly desk without loading the 3D room.

**AI API calls are disabled. No OpenAI API key or API credits are required.**

## Public demo and private workspace

The homepage always shows fictional sample payments, including when you are signed in. Real records are only loaded inside the authenticated `/workspace` and `/desk` routes. `/start` explains how to create a personal installation; Google sign-in appears when Supabase is configured.

## Start locally

Use Node.js 24 LTS.

```sh
npm ci
cp .env.example .env.local
# Configure your own Supabase project using SETUP.md.
npm run dev
```

Open http://localhost:3000. See [SETUP.md](SETUP.md) for Google login, database and Vercel configuration.

## Checks

```sh
npm test
npm run typecheck
npm run build
```

## Privacy

This repository is a fresh, sanitized source snapshot. It contains no live database, bank profile, client records, invoice PDFs, credentials, deployment bindings, or earlier Git history. Test fixtures are fictional; the IBAN in validation tests is a standard example, not an owner's account. Every new workspace starts empty.

Keep `.env.local`, downloaded invoices, exports, screenshots and database backups out of Git. Enter your financial details only in your authenticated Billing form. The included SQL scopes records and attachments to the signed-in user; verify isolation with two accounts before opening your installation to others.

## Assets

The room uses generated artwork and an illustrated avatar with limited side-to-side movement. The PDF font license is in [public/fonts/LICENSE.txt](public/fonts/LICENSE.txt). Music attribution and its CC BY 4.0 license are in [public/audio/CREDITS.txt](public/audio/CREDITS.txt). See [ASSETS.md](ASSETS.md) before redistributing assets.
