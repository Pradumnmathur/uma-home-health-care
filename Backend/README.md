
# Uma Home Health Care — Backend

This backend is built for the Uma Home Health Care website.

**Technology Stack:** Node.js, Express.js, PostgreSQL, HTML, CSS and JavaScript.

It provides APIs for customer enquiries, admin authentication, enquiry management and database operations.

---

## 1. Requirements

Before running the project, install:

- Node.js 22 or 24 LTS (recommended for deployment; check supported LTS at deployment time).
- PostgreSQL 14 or later.
- pgAdmin 4.
- Visual Studio Code.
- Node Package Manager (npm).

---

## 2. Project Structure

Keep the Frontend and Backend folders inside the same project root.

```text
uma-home-health-care/
│
├── Backend/
│   ├── src/
│   ├── scripts/
│   ├── database/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── README.md
│
├── Frontend/
│   └── assest/
│       ├── index.html
│       ├── contact.html
│       ├── admin/
│       ├── css/
│       ├── js/
│       └── image/
│
└── .gitignore
```

**Important:**
- Do not rename `assest` to `assets`.
- Do not rename `image` to `images`.
- The frontend references these exact folder names.

---

## 3. Create PostgreSQL Database

1. Open pgAdmin 4.
2. Connect to your PostgreSQL server.
3. Open Query Tool.
4. Execute:

```sql
CREATE DATABASE uma_home_health_care;
```

The backend initializes the required database tables and indexes.


The main tables include:

- `admins`
- `enquiries`
- `user_sessions` (managed automatically by the PostgreSQL session store).

The backend also adds the enquiry consent columns when initializing the database.

The PostgreSQL user must have permission to create and modify the required tables.


The backend also adds the enquiry consent columns when initializing the database.

The PostgreSQL user must have permission to create and modify the required tables.

---

## 4. Environment Configuration

Inside the `Backend` folder, create a `.env` file using `.env.example` as a reference.

On Windows CMD:

```bash
copy .env.example .env
```

Configure the following environment variables in `.env`:

```env
NODE_ENV=development

PORT=5000

DATABASE_URL=postgresql://postgres:YOUR_DATABASE_PASSWORD@localhost:5432/uma_home_health_care

DB_SSL=false

CORS_ORIGIN=http://127.0.0.1:5500,http://localhost:5500

SESSION_SECRET=YOUR_LONG_RANDOM_SECRET

SESSION_COOKIE_NAME=uma_admin_session

SESSION_SAME_SITE=lax

SESSION_COOKIE_SECURE=false

SESSION_MAX_AGE_DAYS=1

ADMIN_EMAIL=your-admin-email@example.com

ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
```

**Important security instructions:**

- Replace all placeholder values with your actual configuration.
- Never share your `.env` file publicly.
- Never upload `.env` to GitHub.
- Use a unique, randomly generated `SESSION_SECRET` of at least 32 characters.
- Use a strong admin password of at least 12 characters.
- Keep database credentials private.
- Use `DB_SSL=true` when required by your hosted PostgreSQL provider.

For production deployment, update the environment variables according to the hosting provider:

- `NODE_ENV=production`
- `SESSION_COOKIE_SECURE=true`
- Use HTTPS.
- Configure the production frontend origin in `CORS_ORIGIN`.
- Configure the production database connection and SSL settings.
- Configure `SESSION_SAME_SITE` according to the frontend and API hosting arrangement.

---

## 5. Install Dependencies

Open the VS Code terminal.

Navigate to the Backend folder:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

This installs the packages specified in `package.json` and `package-lock.json`.

---

## 6. Start the Backend Server

For development:

```bash
npm run dev
```

For normal startup:

```bash
npm start
```

Expected server address:

```text
http://localhost:5000
```

To verify the backend and database connection, open:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Keep the backend terminal running while testing the website.

---

## 7. Create Admin Account

Configure these variables in the Backend `.env` file:

```env
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
```

Run:

```bash
npm run create-admin
```

This script creates the admin account or updates the password if the email already exists.

**Security:**

- Passwords are hashed using bcrypt.
- Plain-text passwords are not stored in the database.
- Never share admin credentials publicly.
- Before client handover, replace the test admin email with the client's authorized email and create or update the client's admin account.

---

## 8. Run the Frontend

1. Keep the backend server running.
2. Open the project in VS Code.
3. Open:

```text
Frontend/assest/index.html
```

4. Start the page using the VS Code Live Server extension.

The local customer website URL is:

```text
http://127.0.0.1:5500/Frontend/assest/index.html
```

The admin login page is:

```text
http://127.0.0.1:5500/Frontend/assest/admin/login.html
```

The admin dashboard is:

```text
http://127.0.0.1:5500/Frontend/assest/admin/dashboard.html
```

The frontend API configuration is located in:

```text
Frontend/assest/js/api.js
```

Current local API configuration:

```javascript
window.API_BASE = "http://127.0.0.1:5000/api";
```

**Important:** Update `API_BASE` to the final production backend URL before deployment.

Customers do not need to register or log in to submit enquiries. Only authorized administrators can access the admin dashboard.

---

## 9. API Routes

The backend provides the following API endpoints:

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Check API and database health |
| POST | `/api/enquiries` | Public | Submit customer enquiry |
| POST | `/api/admin/login` | Public | Admin login |
| GET | `/api/admin/me` | Admin | Verify admin session |
| POST | `/api/admin/logout` | Public | Logout admin |
| GET | `/api/admin/enquiries` | Admin | Get all enquiries |
| GET | `/api/admin/enquiries/:id` | Admin | Get enquiry details |
| PATCH | `/api/admin/enquiries/:id` | Admin | Update enquiry status |

Admin-protected endpoints require a valid authenticated session.

---

## 10. Customer Enquiry System

Customers can submit enquiries through the public website.

The enquiry form collects:

- Customer name
- Phone number
- Required service
- Location
- Preferred start date
- Message
- Consent confirmation

The backend independently validates submitted data.

The consent checkbox is required before an enquiry can be submitted.

The following consent information is stored in PostgreSQL:

- `consent`
- `consent_at`

This helps maintain a record of customer consent.

Submitted enquiries are displayed in the admin dashboard.

---

## 11. Admin Dashboard Features

The admin portal provides:

- Secure admin login.
- Session-based authentication.
- Enquiry dashboard.
- Customer enquiry details.
- Enquiry status management.
- Admin logout.
- Protected dashboard routes.

Available enquiry statuses:

- New
- Contacted
- In Discussion
- Converted
- Closed

Only authenticated administrators can view and manage customer enquiries.

---

## 12. Common Issues

### PostgreSQL password authentication failed

Check the PostgreSQL username and password configured in `.env`.

### Database does not exist

Create the database:

```sql
CREATE DATABASE uma_home_health_care;
```

### CORS error

Check that `CORS_ORIGIN` contains the exact frontend origin, including protocol and port.

Restart the backend after changing `.env`.

### 401 Unauthorized on dashboard

- Open the admin login page.
- Sign in using valid credentials.
- Ensure browser cookies are enabled.
- Check that frontend and backend are using consistent hostnames.

### Session cookie not working in production

- Use HTTPS.
- Set `SESSION_COOKIE_SECURE=true`.
- Configure `SESSION_SAME_SITE` correctly.
- Check the hosting provider's proxy configuration if the backend runs behind a reverse proxy.

### Port 5000 already in use

Change `PORT` in `.env` and update `window.API_BASE` in:

```text
Frontend/assest/js/api.js
```

---

## 13. Security Features

The backend includes:

- bcrypt password hashing.
- Parameterized SQL queries.
- PostgreSQL-backed admin sessions.
- HttpOnly session cookies.
- Helmet security headers.
- CORS origin allowlist.
- Request body size limits.
- Zod input validation.
- Login rate limiting.
- Customer enquiry rate limiting.
- Request-origin validation for mutating requests.
- Protected admin routes.

Additional production security requirements:

- Use HTTPS.
- Keep environment variables private.
- Use strong database credentials.
- Configure production database SSL.
- Review database backup procedures.
- Review privacy notice and customer data retention policy.
- Provide admin access only to authorized business personnel.

This backend is a functional application foundation. A production security review and deployment testing should be completed before public launch.

---

## 14. Production Deployment Checklist

Before making the website publicly available:

- [ ] Configure production environment variables.
- [ ] Use a supported Node.js LTS version.
- [ ] Set up hosted PostgreSQL.
- [ ] Configure database SSL.
- [ ] Deploy the Express backend.
- [ ] Deploy the frontend.
- [ ] Connect the production API URL.
- [ ] Configure CORS for the production frontend domain.
- [ ] Configure HTTPS and secure session cookies.
- [ ] Create the client's authorized admin account.
- [ ] Test customer enquiry submission.
- [ ] Test admin login and logout.
- [ ] Test enquiry status updates.
- [ ] Verify database records.
- [ ] Test the website on mobile and desktop.
- [ ] Review privacy and data retention policies.
- [ ] Configure database backups.

---

**Project:** Uma Home Health Care

**Backend:** Node.js + Express.js

**Database:** PostgreSQL

**Frontend:** HTML + CSS + JavaScript
