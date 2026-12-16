# DealScope Frontend

Plain HTML, CSS, and JavaScript. Preferred deployment on Vercel, with the Spring Boot API on Northflank and PostgreSQL on Neon.

## Vercel

Import this repository from the `main` branch. Framework: `Other`, repository root directory, output `public`. The `vercel.json` file configures static assets and the same-origin proxy function.

Set `BACKEND_ORIGIN` in the project's environment variables (Production/Preview as needed). Use the actual HTTPS origin of the backend without a path. Do not include passwords, tokens, Neon credentials, or login credentials in Vercel.

The proxy function forwards `/api/v1`, `/login`, and `/logout` while preserving cookies and CSRF headers. Private requests must not be cached. Without `BACKEND_ORIGIN`, the API returns `503`. After configuring, deploy and test login, session, search, favorites, monitors, and logout.

The previous Docker/Nginx support remains available as a local alternative. The Vercel proxy still requires integration testing against the published backend. No mock data is included.

## Northflank

The backend is maintained at https://github.com/arthurSchgg/dealscope-backend. See `docs/NORTHFLANK_DEPLOY.md` in that repository. The existing database remains on Neon.

## Local Development

Compose/Nginx uses `BACKEND_HOST` (hostname without scheme); for Vercel use `BACKEND_ORIGIN` (full HTTPS origin). Do not commit `.env`.
