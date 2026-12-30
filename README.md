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

The website uses the same tables as the CodeIgniter project, in PostgreSQL instead of MySQL (`database/`). The original project's pictures are in `public/uploads` (VWYO's; other websites keep theirs in their Blob store); pictures uploaded on the original site later have to be copied there.

## Development

```bash
npm install
npm run dev
```

## One repository, several websites

Every organization has its own Vercel project connected to this repository, so each merge to `master` is released on all of their websites. Each project has its own Neon database, Blob store, domain, `SESSION_SECRET`, `SITE_URL` and mail settings. Nothing is shared between them, so never copy these values from one project to another.

- Whatever belongs to one organization (name, logos, colours, texts, contact details, sections shown) is kept in its Settings, not in the code. Until they are filled in, a site shows a placeholder logo, a neutral blue, and general texts with its own name (`{name}` in `lang/`).
- Something only one organization wants becomes a setting that is off by default, not a separate copy of the code.

To add a website:

1. Create a Neon database in `aws-eu-central-1`, next to where the functions run.
2. Create a Vercel project from this repository, with a Blob store and the variables of `.env.example` in Production only.
3. Deploy it: the build creates the tables. Then load the organization's content, or fill in Settings.

## Cached pages

Visitors get the public pages from a cache, one copy per language (`app/(cached)`, chosen by `middleware.ts`), so they open without waiting for the database. Every change in the control panel clears the cache at once; changes made straight in the database show up within an hour. Signed-in administrators, and visitors with a form message, always get the live page. A page in `app/(public)` may therefore not show anything about one visitor unless it comes from the form message. New public pages also need a file in `app/(cached)/cached/[locale]` and an entry in `lib/cached-pages.ts`.

Uploaded pictures go through `lib/pictures.ts`, which asks Vercel for a small WebP copy.

## Database

Copy `.env.example` to `.env.local`, set `DATABASE_URL`, then run `npm run db:migrate`. It runs the files in `database/` that this database has not had yet, in order, and notes them in the `schema_migrations` table. Put every later change to the tables in a new numbered file, and that is all: on Vercel, every production build runs the command on its own project's database, and a failed file stops that release. Preview builds never change a database. The previous version keeps serving during the build, so a change must also work with the previous code: add first, and remove only in a later release. The website shows an empty state when the database is not configured.

`.env.example` explains every variable. On Vercel, set them in the Production environment:

- `DATABASE_URL` and `SESSION_SECRET` are required. Without a `SESSION_SECRET` of at least 32 characters nobody can sign in.
- `BLOB_READ_WRITE_TOKEN` (a Vercel Blob store) is required to upload files. Vercel accepts requests up to about 4.5 MB, so larger files need another host.
- `SITE_URL` is needed for password reset messages. The mail server is entered in the control panel, under Settings, Email. Its password is stored encrypted with `SESSION_SECRET`, so type it again after changing that secret.

Failed sign-ins are counted in the memory of each server instance: five within 15 minutes lock that username and address.

The server functions run in Frankfurt (`vercel.json`), next to the Neon database. If the database moves to another region, change it there too.

After changing production variables, redeploy the `master` branch.
