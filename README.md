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

The initial Next.js foundation is available with an Arabic RTL admin shell, dashboard, project screens, and settings screen. The remaining work is the complete feature and data migration described above.

## Development

```bash
npm install
npm run dev
```

## Database

Copy `.env.example` to `.env.local` and point the MySQL variables at the existing CodeIgniter database. The Next.js project uses the same `projects` and `project_translations` tables and will show an empty state when the database is not configured.
