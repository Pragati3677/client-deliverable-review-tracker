# Client Deliverable Review Tracker

A role-based web application for submitting, reviewing, and tracking client project deliverables.

## 1. Features

- Landing page with separate entry points for users and administrators.
- Developer registration and login.
- Developer dashboard to submit a project title, GitHub repository URL, and project summary.
- Developers can view only their own submissions, statuses, and reviewer feedback.
- Reviewer registration requires administrator approval.
- Reviewer dashboard displays all submissions.
- Reviewers can approve projects or request changes.
- Feedback is mandatory when requesting changes.
- Admin login and dashboard to approve or reject reviewer registrations.
- SQLite database persistence across server restarts.
- Server-side input validation.
- Role-based authentication and API authorization.
- Separate dashboards for Developers, Reviewers, and Administrators.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Page structure |
| CSS | Styling and layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | REST API development |
| SQLite | Database storage |
| better-sqlite3 | SQLite integration |
| bcrypt | Password hashing |
| JSON Web Token (JWT) | Authentication and authorization |
| Git and GitHub | Version control and source code hosting |

## 3. Project Structure

```text
client-deliverable-review-tracker/
│
├── backend/
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   └── submissionController.js
│   │
│   ├── database/
│   │   ├── db.js
│   │   └── assign-legacy-submissions.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   └── submissionRoutes.js
│   │
│   ├── server.js
│   └── validation.js
│
├── frontend/
│   ├── index.html
│   ├── landing.js
│   ├── login.html
│   ├── login.js
│   ├── register.html
│   ├── register.js
│   ├── developer-dashboard.html
│   ├── developer-dashboard.js
│   ├── reviewer-dashboard.html
│   ├── reviewer-dashboard.js
│   ├── admin-login.html
│   ├── admin.js
│   ├── admin-dashboard.html
│   ├── admin-dashboard.js
│   ├── app.js
│   ├── common.js
│   └── style.css
│
├── .env                 # Local environment variables (not committed)
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── TEST_LOG.md
```

## 4. Installation and Local Setup

### Prerequisites

- Node.js (LTS version recommended)
- npm
- Git
- VS Code (recommended)

### Step 1: Clone the repository

```bash
git clone https://github.com/Pragati3677/client-deliverable-review-tracker.git
```

### Step 2: Open the project folder

```bash
cd client-deliverable-review-tracker
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure environment variables

Create a `.env` file in the project root.

Add the following configuration:

```env
PORT=5000
JWT_SECRET=replace_with_a_long_random_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=paste_bcrypt_hash_here
```

Generate a bcrypt password hash using:

```bash
node -e "require('bcrypt').hash('ChangeThisPassword123!', 12).then(console.log)"
```

Copy the generated hash into `ADMIN_PASSWORD_HASH`.

**Important:** Store the bcrypt hash, not the plain-text password. Use your own strong password and keep `.env` private.

### Step 5: Start the application

For development:

```bash
npm run dev
```

Or use:

```bash
npm start
```

The server runs at:

```text
http://localhost:5000
```

The SQLite database is created automatically at:

```text
backend/database/submissions.db
```

## 5. Application Pages

| Page | Local URL |
|---|---|
| Landing Page | http://localhost:5000/ |
| User Login | http://localhost:5000/login.html |
| Registration | http://localhost:5000/register.html |
| Developer Dashboard | http://localhost:5000/developer-dashboard.html |
| Reviewer Dashboard | http://localhost:5000/reviewer-dashboard.html |
| Admin Login | http://localhost:5000/admin-login.html |
| Admin Dashboard | http://localhost:5000/admin-dashboard.html |

## 6. Application Workflow

### Developer Workflow

1. Open the landing page.
2. Register as a Developer.
3. Log in using the registered credentials.
4. Access the Developer Dashboard.
5. Enter the project title, GitHub repository URL, and summary.
6. Submit the project.
7. The project is saved with the default status **Pending**.
8. View the submission status and reviewer feedback in My Submissions.

### Reviewer Workflow

1. Register as a Reviewer.
2. Wait for administrator approval.
3. Log in after the account is approved.
4. Access the Reviewer Dashboard.
5. View submitted projects.
6. Select **Approve** or **Request Changes**.
7. Enter feedback when requesting changes.
8. View the updated status and feedback.

### Administrator Workflow

1. Open Administrator Login.
2. Log in using administrator credentials configured in `.env`.
3. Access the Admin Dashboard.
4. View reviewer registration requests.
5. Approve or reject reviewer accounts.

## 7. REST API Endpoints

### Authentication APIs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a Developer or Reviewer |
| POST | `/api/auth/login` | Public | User login |
| POST | `/api/auth/admin/login` | Public | Administrator login |

### Administrator APIs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/admin/reviewers` | Admin | View reviewer accounts |
| PATCH | `/api/admin/reviewers/:id/status` | Admin | Approve or reject reviewer accounts |

### Submission APIs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/submissions` | Developer | Create a project submission |
| GET | `/api/submissions` | Developer / Reviewer | View own submissions or all submissions |
| PATCH | `/api/submissions/:id/review` | Reviewer | Approve or request changes |

Authenticated API requests use the following header:

```http
Authorization: Bearer <JWT>
```

The backend checks the authenticated user's role before allowing protected operations.

## 8. Data Ownership and Database

The application uses SQLite to store project submissions and user information.

- Every new submission is associated with the authenticated developer's database ID.
- Developers can view only their own submissions.
- Reviewers can view all project submissions.
- Reviewers can update submission statuses and feedback.
- New submissions receive the default status **Pending**.
- Existing records remain stored after server restarts.

Older submissions without an assigned developer ID are not automatically assigned to a developer. Their ownership should only be updated when the actual owner is known.

## 9. Testing

The application should be tested using the following scenarios:

1. Register and log in as a Developer.
2. Submit a valid GitHub repository URL.
3. Verify that an invalid GitHub URL is rejected.
4. Register as a Reviewer.
5. Verify that a pending Reviewer cannot log in.
6. Approve the Reviewer account using the Administrator Dashboard.
7. Log in as the approved Reviewer.
8. Request changes without feedback and verify that the request is rejected.
9. Request changes with feedback and verify that the status and feedback are saved.
10. Approve a project and verify its updated status.
11. Log in using a second Developer account and verify submission ownership.
12. Try to access the reviewer operation using a Developer token and verify HTTP 403.
13. Restart the server and verify that existing records remain available.

For detailed test results, refer to [TEST_LOG.md](TEST_LOG.md).

## 10. Bug Found and Fix

**Bug:** Initially, the Developer and Reviewer interfaces were displayed together on the same page, causing confusion between the two roles.

**Fix:** Separate dashboard pages were created for Developers and Reviewers. Login redirection was updated according to the authenticated user's role.

## 11. Security Notes

- Never upload `.env` to GitHub.
- Never commit database files, passwords, or JWT tokens.
- Use a strong and unique JWT secret.
- Change credentials that have been exposed.
- The demo uses browser session storage for JWT handling.
- Production deployment should use secure authentication practices, such as HttpOnly cookies and HTTPS.
- For cloud deployment with SQLite, use persistent storage. Temporary cloud filesystems may lose database records after restarts or redeployments.

## 12. GitHub Repository

**Repository:** https://github.com/Pragati3677/client-deliverable-review-tracker

