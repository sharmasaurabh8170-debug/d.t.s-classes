# D.T.S Classes !!

This is the existing React + Vite / Express + MongoDB project, updated in place rather than replaced with a new application.

## Current role model

There are four roles only:
- `super_admin` — complete institute-wide management and account control.
- `teacher` — assigned teaching and academic workspace.
- `student` — personal learning workspace.
- `parent` — linked child's progress and fee information.

There is no separate Admin account or Admin portal. Public registration creates student accounts only. The Super Admin creates teacher, student and parent accounts. The API enforces this restriction; frontend route hiding is not the security boundary.

## Visual direction

- Public website: KNOWLY-inspired editorial landing page with oversized typography, colorful course tiles and Spatial UI panels.
- Portals: dark navy/charcoal analytics dashboard inspired by the supplied RevenuePulse reference, with blue/cyan highlights and restrained red alerts.
- Official Goddess Saraswati logo: `client/public/assets/dts-saraswati-logo.webp`.
- Courses presented: Nursery, LKG, UKG, Classes 1–12 and CUET preparation. No JEE or NEET offerings are shown.

## Setup

1. Keep your existing `server/.env` file. This ZIP intentionally does not include secrets.
2. From the project root run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:5173`.

The backend expects MongoDB Atlas and the environment variables documented in `server/.env.example`.

## Important implementation status

This release refreshes the public homepage, official logo integration, role-specific dashboard shells, portal navigation and four-role account authorization. Dashboard metrics deliberately show `—` until real institute records are connected. The homepage does not invent phone numbers, email addresses, toppers, fee amounts or an institute address; these must be configured with verified institute information.

The other ERP/LMS modules (batch management, fee collection, attendance, homework, exams, parent-child linking, WhatsApp/email delivery, maps and reports) are not claimed as complete in this release. Their existing routes/placeholders remain to be implemented in subsequent phases.

## Existing database note

This update does not delete MongoDB records. If an old account still has the legacy role value `ADMIN`/`admin`, do not automatically promote it. Confirm which account is the institute owner and set only that account to `super_admin`; legacy admin accounts should be reviewed by the Super Admin before any role is reassigned.

## Security

- Never commit `server/.env`.
- Do not expose MongoDB credentials or JWT secrets in client files.
- Keep privileged role assignment restricted to the Super Admin API.

## Public-site polish (December 2026)

- Added route-aware meta descriptions and Open Graph title/description updates.
- Added a dedicated branded 404 page with links back to the homepage and courses.
- Updated homepage footer navigation to use valid section targets and real About, Courses, Contact, and Portal routes.
- The footer copyright year is generated with `new Date().getFullYear()`, so it rolls over automatically each year.


## Public contact links

The homepage renders working `tel:` and `mailto:` links only when verified institute contact details are configured. Set these Vite build variables in the frontend deployment environment:

- `VITE_PUBLIC_PHONE` — official institute phone number (include country code, e.g. `+91...`).
- `VITE_PUBLIC_EMAIL` — official institute email address.

Do not use a personal number or email unless the institute has approved it for public enquiries. Rebuild and redeploy the frontend after changing these values.
