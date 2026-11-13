UMA HOME HEALTH CARE — FRONTEND PACKAGE
======================================

This package follows the approved FRD and architecture:
- Frontend: HTML + CSS + JavaScript
- Backend: Node.js + Express.js (separate project/folder)
- Database: PostgreSQL (connected through the backend)

IMPORTANT FOLDER SPELLING
The existing project used "Frontend/assest/". This package deliberately preserves
that exact spelling to avoid breaking existing paths.

PAGES
Public: index.html, about.html, services.html, how-it-works.html,
        contact.html, faqs.html, privacy-policy.html
Admin:  admin/login.html, admin/dashboard.html, admin/enquiry-details.html

FRONTEND FILES
css/: style.css, responsive.css, admin.css
js/:  api.js, navigation.js, main.js, validation.js, form.js, admin.js

LOCAL PREVIEW
1. Open this folder in VS Code.
2. Use the VS Code Live Server extension and open index.html.
3. The public pages render without the backend, but enquiry submission and
   admin login/dashboard require the Express API to be running.

BACKEND API CONTRACT EXPECTED BY THIS FRONTEND
Base URL is configured in js/api.js (default http://localhost:5000/api).
- POST   /enquiries                 public enquiry submission
- POST   /admin/login               admin sign-in; should set an HttpOnly cookie
- GET    /admin/me                  verify current admin session
- POST   /admin/logout              end session and clear cookie
- GET    /admin/enquiries            list enquiries (admin only)
- GET    /admin/enquiries/:id        view one enquiry (admin only)
- PATCH  /admin/enquiries/:id        update status (admin only)

Expected JSON shapes:
- POST /enquiries body: {name, phone, service, location, preferred_start_date, message}
- GET /admin/enquiries response: {enquiries: [{id,name,phone,service,status,created_at}]}
- GET /admin/enquiries/:id response: {enquiry: {id,name,phone,service,location,preferred_start_date,message,status,created_at}}
- PATCH body: {status: "New" | "Contacted" | "In Discussion" | "Converted" | "Closed"}

SECURITY / PRODUCTION CHECKLIST
- The backend must validate all fields again; browser validation is not security.
- Use HTTPS in production and secure, HttpOnly, SameSite cookies.
- Configure CORS for the exact frontend origin with credentials enabled.
- Protect every /admin route on the server; hiding a page is not access control.
- Hash admin passwords (e.g. bcrypt/Argon2); never store plaintext passwords.
- Rate-limit login and public enquiry submission; validate and sanitize inputs.
- Do not put secrets, database credentials or admin passwords in frontend files.
- Replace the API_BASE URL with the deployed backend URL before launch.
- Review the privacy notice with the business owner before publishing.

CLIENT HANDOVER REMINDER
Before deployment/handover, replace any test admin email with the client's
authorised email and create/update the client's admin access securely.
Never put the admin password in this frontend package.

NOTE
This is the complete frontend layer, not the backend or live deployed website.
The API routes above must be implemented in Express and connected to PostgreSQL.


CLIENT-SUPPLIED IMAGE ASSETS (included)
assest/image/patient-care.jpg
assest/image/elderly-care.jpg
assest/image/logo.png
assest/image/hero-banner.jpg
assest/image/baby-care.jpg

These assets are wired into the home page, services page, shared header/footer,
and admin login branding. Keep the filenames and folder path unchanged.
