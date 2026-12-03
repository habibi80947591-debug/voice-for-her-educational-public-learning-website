# Voice for Her Education — Update notes

## Changes in this package
- Student Portal sign-in now uses the student's email address and password. The generated Student ID remains a reference identifier, not a login field.
- Admin Dashboard → Students includes a direct student creation form. It can create a student without a public registration request.
- Temporary passwords are generated securely. When SMTP is configured, credentials are emailed to the student. If sending fails or is unchecked, the admin-only response shows the temporary password once so the administrator can deliver it securely.
- The Students directory has a Resend login details action. It generates a fresh temporary password and emails it.
- Admin Dashboard → Messages now has a reply-by-email form for public contact submissions.
- Light/dark theme contrast has been improved for portal tables, inputs, buttons, status labels, details, and message cards.
- Student email addresses are unique in the fresh-install schema. Existing installations must run the migration in `database/migrations/` after checking for duplicate email addresses.
- Private student-upload files from the source archive have not been included in this distributable ZIP.

## Before public launch
1. Follow `README.md` and `frontend/VERCEL_DEPLOYMENT.md`.
2. Import `database/schema.sql` for a new database, or run the migration for an existing database.
3. Configure production MySQL, `JWT_SECRET`, `CLIENT_URL`, `STUDENT_PORTAL_URL`, and SMTP values on the backend host only.
4. Configure `VITE_API_URL` on Vercel to point to the deployed backend API.
5. Test public application submission, contact submission, admin review, direct student creation, email delivery, student email login, password change, and document upload/download.

The source was syntax-checked for backend JavaScript and the React JSX was transpiled for syntax diagnostics. A full Vite production build and live email/database test still require dependency installation and your hosting/database/SMTP credentials.
