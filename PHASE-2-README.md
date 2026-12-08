# D.T.S Classes — Phase 1 + Phase 2 (updated role model)

This cumulative release contains the Phase 1 foundation and Phase 2 account-management foundation, with the current D.T.S Classes public-site and portal UI refresh.

## Current roles

- Super Admin: complete institute-wide control and account management.
- Teacher: teaching and academic workspace.
- Student: personal learning workspace.
- Parent: linked-child monitoring workspace.

There is no separate Admin role or Admin portal. Only Super Admin can create and manage teacher, student and parent accounts. Public registration is student-only. Server routes enforce these rules.

## What's included in this refresh

- Official Saraswati logo integrated into public and portal branding.
- Public homepage rebuilt around Nursery, LKG, UKG, Classes 1–12 and CUET preparation.
- Four independent role dashboard entry components with role-specific labels, stats, actions and navigation.
- Dark charcoal/navy dashboard Spatial UI, with cyan/blue highlights and restrained red alerts.
- Super Admin-only People & Accounts route and API permissions.
- Existing Phase 1 authentication and Phase 2 account-management baseline retained.

## Setup

1. Preserve your existing `server/.env` file.
2. Run `npm install` from the project root.
3. Run `npm run dev`.
4. Open `http://localhost:5173`.

## Notes

This release is a UI and access-control foundation refresh. Dashboard metrics display placeholders until real ERP data endpoints are implemented. Course cards show the approved course range, but batch scheduling, fee workflows, attendance, homework, examinations, parent-child linking, messaging delivery, maps and full reports still require their respective implementation phases. Do not treat placeholder panels as completed live modules.
