# D.T.S Classes — Dashboard & Responsive UI Update

## Included in this update
- Removed the unused dashboard workspace search field.
- Removed inactive notification and decorative menu controls.
- Updated the dashboard top navigation to a deep blue/sky-blue colour treatment.
- Changed the dashboard label to the relevant portal name: Super Admin Portal, Teacher Portal, Student Portal or Parent Portal.
- Added a working profile menu with a profile page.
- Added a change-password form connected to the existing `PATCH /api/v1/users/me/password` endpoint.
- Reworked the four role dashboards so each has its own role-relevant summary cards and module groups.
- Added mobile navigation to the public homepage.
- Added responsive dashboard cards, module links, profile forms, and small-screen spacing.
- Kept the existing authentication, user-management backend, database configuration files, and institute logo source code unchanged.

## Important backend status
The uploaded project currently contains authentication and user-account management APIs. It does not yet contain database models or APIs for courses/batches, attendance, homework, examinations/results, fees/payments, timetable, study materials, announcements, admissions, or reports.

For that reason, those dashboard links currently open clearly labelled module setup screens rather than showing invented records or pretending that those workflows are live. The dashboard summary values use an em dash until real records and summary endpoints exist. The profile/password workflow is connected to the existing backend.

## Run the project
1. Keep your original `server/.env` file private and copy it into the updated project's `server` folder. It is intentionally not included in this archive.
2. Open a terminal in the project folder.
3. Run `npm install`.
4. Run the existing development command from the project root: `npm run dev`.

Do not replace your original database credentials with example values. The `.env.example` files are templates only.
