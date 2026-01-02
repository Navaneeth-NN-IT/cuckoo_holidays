# Backend (PHP)

This is a minimal PHP backend scaffold for development.

To use with XAMPP:
- Place this project inside your web root (already at htdocs/cuckoo)
- Ensure `backend/public` is reachable at `/backend/public` or configure Apache to serve `backend/public` as the API root.
- Create the database using `db/migrations/init.sql` and update `.env` or environment variables for DB credentials.

Health check:
- GET /api/health

Contact POST (form-data):
- POST /api/contact.php  (fields: name, phone, destination, date)

Note: This is a light scaffold for development — hardening, validation and routing improvements are recommended before production.
