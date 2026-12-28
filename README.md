# ORGCMS

Next.js replacement for the original CodeIgniter organization CMS.

## Goal

Rebuild the original CMS completely in Next.js, including the public website and the full control panel, while preserving the original workflows, data model, Arabic/English localization, RTL behavior, organization settings, and existing content.

## Migration scope

- Public homepage, About, Projects, News, Events, Contact, and Join pages
- Arabic and English localization
- RTL support and organization branding from Settings
- Admin authentication, profile, password reset, and security
- Dashboard, settings, sliders, projects, registrations, news, events, team, sponsors, cities, media, messages, newsletter, and visit reports
- PostgreSQL (Neon) data access with the tables of the original CMS
- Validation, flash/toast notifications, file uploads, and audit/security behavior

## Current status

- **Public website**: ported from the original views, with the same markup, texts, addresses and forms, in Arabic and English.
- **Control panel**: ported from the original views, with the same screens, texts, addresses, checks and audit log entries. Existing accounts and passwords keep working.

Where the control panel differs from the original on purpose:

- Two-factor sign-in works. The original never saved it, so it never asked for a code.
- The password reset link is only sent by e-mail. The original showed it on the page when the e-mail failed, to anyone who asked.
- A second item with the same title gets a numbered address instead of being lost.
- The whole text is translated to English, not only its first sentence.
- The Installer and the unlinked newsletter list are not included.

The website uses the same tables as the CodeIgniter project, in PostgreSQL instead of MySQL (`database/`). The original project's pictures are in `public/uploads`; pictures uploaded on the original site later have to be copied there.

## Development

```bash
npm install
npm run dev
```

## Database

Copy `.env.example` to `.env.local`, set `DATABASE_URL`, then run `npm run db:migrate`. It runs the files in `database/` that this database has not had yet, in order, and notes them in the `schema_migrations` table. Put every later change to the tables in a new numbered file, and run the command on each database. The website shows an empty state when the database is not configured.

`.env.example` explains every variable. On Vercel, set them in the Production environment:

- `DATABASE_URL` and `SESSION_SECRET` are required. Without a `SESSION_SECRET` of at least 32 characters nobody can sign in.
- `BLOB_READ_WRITE_TOKEN` (a Vercel Blob store) is required to upload files. Vercel accepts requests up to about 4.5 MB, so larger files need another host.
- `SITE_URL` is needed for password reset messages. The mail server is entered in the control panel, under Settings, Email. Its password is stored encrypted with `SESSION_SECRET`, so type it again after changing that secret.

Failed sign-ins are counted in the memory of each server instance: five within 15 minutes lock that username and address.

The server functions run in Frankfurt (`vercel.json`), next to the Neon database. If the database moves to another region, change it there too.

After changing production variables, redeploy the `master` branch.
