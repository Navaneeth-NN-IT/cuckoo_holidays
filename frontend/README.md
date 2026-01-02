# Frontend (React + Vite + Tailwind)

Quick start (once Node.js is installed):

```powershell
cd frontend
npm install
npm run dev
```

The dev server runs on http://localhost:5173 by default. To produce a production build run `npm run build`.

Notes:
- Tailwind is configured via `tailwind.config.cjs` and PostCSS via `postcss.config.cjs`.
- Put API calls to `/api/*` to hit the PHP backend served under `backend/public` when using the same host or configure a proxy during development.
