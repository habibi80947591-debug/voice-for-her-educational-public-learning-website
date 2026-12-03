# Voice for Her Education — Frontend

React + Vite frontend for the public website, student portal, and administrator portal.

## 1. Requirements

- Node.js 18 or newer
- npm
- The matching Voice for Her Education backend and MySQL database

## 2. Install and run locally

From this `frontend` directory:

```bash
npm install
cp .env.example .env.local
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`.

The frontend `.env.local` contains only the API address:

```env
VITE_API_URL=http://localhost:5000/api
```

The backend's `.env` is a different file and belongs only in the backend project directory. Do not copy backend secrets (`DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, `SMTP_PASSWORD`, etc.) into this frontend or expose them in browser code.

## 3. Backend environment

Use the backend's own `.env.example` as the source of truth. The sample supplied for this project uses:

- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`
- MySQL database `voice_for_her_education`
- JWT authentication
- SMTP email delivery for account credentials and additional-information requests

Create the backend `.env` on the server, fill in real credentials, and keep it out of Git and public hosting. Change all example passwords and secrets before deployment. Use a long, randomly generated JWT secret. For Gmail, use a Google App Password with 2-Step Verification; never use the normal Gmail password.

## 4. Frontend features and expected API

This frontend is wired to the following API paths. The backend must implement compatible paths, HTTP methods, request fields, and response shapes:

### Public website
- `GET /public/courses`
- `GET /public/announcements`
- `GET /public/team`
- `POST /public/contact`
- `POST /public/applications` (multipart form; `documents` files)

### Authentication
- `POST /auth/admin/login` — `{ email, password }`
- `POST /auth/student/login` — `{ studentId, password }`
- `POST /auth/change-password` — `{ currentPassword, newPassword }`

Successful login is expected to return `{ token, user }`. The user object is expected to include a `role` value of `admin` or `student`.

### Administrator portal
- `GET /admin/overview`
- `GET /admin/applications`
- `GET /admin/applications/:id/documents`
- `GET /admin/documents/:id`
- `POST /admin/applications/:id/review` — `{ decision: "approved" | "rejected" }`
- `POST /admin/applications/:id/request-information` — `{ message }`
- `POST /admin/applications/:id/create-account`
- `GET /admin/students`
- `PATCH /admin/students/:id/status` — `{ isActive }`
- `GET, POST /admin/courses`
- `GET, POST /admin/team`
- `GET, POST /admin/announcements`
- `GET /admin/messages`
- `PATCH /admin/messages/:id/read`

The intended registration sequence is: public application submission → administrator review → approval → separate administrator action to create the student account and email credentials. A pending applicant does not receive Student Portal access.

### Student portal
- `GET /student/dashboard`

All protected routes use a bearer JWT token.

**Important:** These endpoint names and payloads are the frontend's current integration contract, derived from its source code. The backend source code was not included in the supplied ZIP, so route compatibility, database behavior, password generation, email delivery, CORS, and security controls still need to be verified against the actual backend before launch.

## 5. Production build

Set the production API URL in the hosting provider's frontend environment settings (Vite variables are compiled into the frontend at build time):

```env
VITE_API_URL=https://your-api-domain.example/api
```

Then run:

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static frontend host. Configure the backend's `CLIENT_URL` to the exact public frontend origin and configure the backend's CORS policy to allow it. If the frontend and backend use different domains, enable HTTPS for both.

## 6. Before going public

- Replace all example secrets and passwords.
- Use HTTPS.
- Restrict database access; do not expose MySQL publicly.
- Confirm the admin account is created securely and change its initial password.
- Verify SMTP with a real test email.
- Test that pending/rejected applications cannot log in.
- Test approval and account creation as separate actions.
- Confirm uploaded documents are private and downloadable only by authorized administrators.
- Confirm API authorization checks roles on the server (frontend route guards are not security boundaries).
- Test the website on mobile, desktop, light mode, and dark mode.
