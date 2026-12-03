# Voice for Her Education — Vercel deployment package

This ZIP contains the React + Vite frontend and the four supplied project photos. It is configured for Vercel deployment.

## Deploy the public website
1. Extract this ZIP on your computer.
2. Open Vercel and choose **Add New → Project**.
3. Import the GitHub repository containing the extracted `frontend` folder, or upload/deploy the project using Vercel's supported workflow.
4. Set the project **Root Directory** to `frontend` if the repository also contains other folders.
5. Framework: **Vite**. Build command: `npm run build`. Output directory: `dist`. These are also recorded in `vercel.json`.
6. Deploy. Vercel will provide a public `*.vercel.app` URL.

## Important: the API/backend is not included
The supplied source ZIP contains only the frontend. The admin and student portals, registration submission, contact submission, database storage, approval workflow, file uploads, and credential emails require the matching backend API and MySQL database. Deploying this frontend alone publishes the public interface, but does not make those server features operational.

After deploying the backend, add this environment variable in Vercel → Project → Settings → Environment Variables:

`VITE_API_URL=https://YOUR-BACKEND-DOMAIN/api`

Replace the example with the real HTTPS API URL, then redeploy the frontend. Configure backend CORS to allow the exact Vercel domain. Do not put database passwords, JWT secrets, SMTP passwords, or admin passwords in Vercel frontend variables.

## Local development
From this folder:

```bash
npm install
cp .env.example .env.local
# Set VITE_API_URL=http://localhost:5000/api in .env.local for local backend development
npm run dev
```

## Production build

```bash
npm run build
```

The output is written to `dist/`.

## Required launch checks
- Confirm the backend and MySQL database are deployed and reachable over HTTPS.
- Confirm the backend creates its initial administrator securely; change all default credentials.
- Test a new student application and verify it is saved with `pending` status.
- Verify pending applicants cannot log in.
- Verify administrator review/approval and account creation are separate actions.
- Verify student credentials are emailed only after the administrator creates the account.
- Verify uploaded documents are private and only authorized administrators can access them.
- Test contact form, course loading, admin login, student login, password change, and mobile layout.

The frontend integration contract and expected API endpoints are documented in `README.md`.
