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
- MySQL-backed data access compatible with the existing CMS schema
- Validation, flash/toast notifications, file uploads, and audit/security behavior

## Current status

- **Public website**: ported from the original views, with the same markup, texts, addresses and forms, in Arabic and English.
- **Control panel**: still the earlier foundation. It will be replaced by a port of the original screens.

The website reads the same MySQL tables as the CodeIgniter project. Pictures are served from `public/uploads`, which is not part of this repository; copy the original project's `public/uploads` folder there.

## Development

```bash
npm install
npm run dev
```

## Database

Copy `.env.example` to `.env.local` and point the MySQL variables at the existing CodeIgniter database. The Next.js project uses the same schema and shows an empty state when the database is not configured.

For Vercel, configure the same variables in the Production environment. Add `BLOB_READ_WRITE_TOKEN` from a Vercel Blob store to enable persistent production media uploads; without it, uploads use the local filesystem and will not persist across serverless instances. `SESSION_SECRET` (at least 32 random characters) is required to sign in to the control panel. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are an optional emergency login; leave them empty to turn it off.

After changing production variables, redeploy the `master` branch and verify the deployment build before testing uploads or authentication.
