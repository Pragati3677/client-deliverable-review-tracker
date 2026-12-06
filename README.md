# Client Deliverable Review Tracker

A role-based web application for submitting, reviewing and tracking client project deliverables.

## Features

- Landing page with separate entry points for users and administrators.
- Developer registration and login.
- Developer dashboard to submit a project title, GitHub repository URL and summary.
- Developers can view only their own submissions, statuses and reviewer feedback.
- Reviewer registration requires administrator approval.
- Reviewer dashboard displays all submissions and supports **Approved** and **Changes Requested** decisions.
- Feedback is mandatory when requesting changes.
- Admin login and dashboard to approve or reject reviewer registrations.
- SQLite persistence across server restarts.
- Server-side validation and role-based API authorization.

## Technology

HTML, CSS, JavaScript, Node.js, Express, SQLite (`better-sqlite3`), bcrypt and JSON Web Tokens.

## Project structure

```text
client-deliverable-review-tracker/
├── backend/
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── validation.js
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── developer-dashboard.html
│   ├── reviewer-dashboard.html
│   ├── admin-login.html
│   ├── admin-dashboard.html
│   ├── *.js
│   └── style.css
├── .env                 # Create locally; do not commit
├── .gitignore
├── package.json
└── README.md
```

## Local setup

1. Install Node.js (LTS recommended).
2. Open a terminal in the project root.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a root `.env` file:

   ```env
   PORT=5000
   JWT_SECRET=replace_with_a_long_random_secret
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD_HASH=paste_bcrypt_hash_here
   ```

5. Generate a bcrypt hash for the admin password (replace the sample password):

   ```bash
   node -e "require('bcrypt').hash('ChangeThisPassword123!', 12).then(console.log)"
   ```

   Copy the resulting hash into `ADMIN_PASSWORD_HASH`. Never put the plain password in this variable.

6. Start the server:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5000`.

The SQLite database is created automatically at `backend/database/submissions.db`.

## User workflow

1. Open the landing page and choose **Get Started** or **Login**.
2. Register as Developer or Reviewer.
3. Developers can log in immediately. Reviewer accounts remain pending until an administrator approves them.
4. Admin opens **Administrator access**, logs in, and approves or rejects reviewer requests.
5. Developer login opens `developer-dashboard.html`. Each developer sees only their own records.
6. Reviewer login opens `reviewer-dashboard.html`. Reviewers see all submissions and can approve or request changes.
7. Admin login opens `admin-dashboard.html`.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register developer/reviewer |
| POST | `/api/auth/login` | Public | User login |
| POST | `/api/auth/admin/login` | Public | Admin login |
| POST | `/api/admin/reviewers` | — | Not used |
| GET | `/api/admin/reviewers` | Admin | List reviewer accounts |
| PATCH | `/api/admin/reviewers/:id/status` | Admin | Approve/reject reviewer |
| POST | `/api/submissions` | Developer | Create submission |
| GET | `/api/submissions` | Developer/Reviewer | Own submissions for developer; all submissions for reviewer |
| PATCH | `/api/submissions/:id/review` | Reviewer | Approve or request changes |

Authenticated requests use:

```http
Authorization: Bearer <JWT>
```

## Data ownership and existing records

New submissions are saved with the authenticated developer's database ID. The GET endpoint filters developer results by that ID. Reviewers receive the complete submission list.

If a database already existed before the `developer_id` migration, old submissions are retained but their owner is unknown and the new code will not show those unassigned legacy records in any developer's personal list. They remain visible to reviewers. Do not assign them to a developer unless their real owner is known.

## Test checklist

- Register and log in as a developer.
- Submit a valid GitHub repository and confirm Pending status.
- Register a reviewer and confirm pending reviewers cannot log in.
- Log in as admin and approve the reviewer.
- Log in as the approved reviewer and check all submissions.
- Request changes with empty feedback and confirm it is rejected.
- Request changes with feedback and confirm status and feedback are saved.
- Approve a submission and confirm status changes.
- Log in as a second developer and verify the first developer's submissions are not visible.
- Try calling the review endpoint using a developer token and confirm HTTP 403.
- Restart the server and confirm saved records remain available.

## Security notes

- Never commit `.env`, database files, JWTs or passwords.
- Use a long, unique `JWT_SECRET`.
- Change any credentials or tokens that have been exposed.
- The browser uses session storage for the demo. For a production deployment, consider secure HttpOnly cookies and additional operational hardening.
- For cloud deployment with SQLite, use a host that provides a persistent disk and configure the database path to that disk. A temporary filesystem may erase the database on redeploy/restart.

## GitHub

Repository: https://github.com/Pragati3677/client-deliverable-review-tracker
