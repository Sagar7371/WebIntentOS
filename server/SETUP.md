# WebIntentOS backend setup

## Install

From `server`, run `npm install`, then copy `.env.example` to `.env`.

## Environment variables

- `MONGODB_URI`: MongoDB Atlas connection string for a database you control.
- `JWT_SECRET`: private random secret with at least 32 characters. Never commit it.
- `CLIENT_URL`: comma-separated frontend origins, including the deployed Vercel domain and `http://localhost:5173`.
- `PORT`: optional; defaults to 5000.

## Start

```bash
npm run dev
```

Health check: `http://localhost:5000/api/health`.

## Frontend hosting

Set `VITE_API_URL` in the frontend hosting environment to the public base URL of this Express API (for example, your Render web-service URL), then redeploy the frontend. Do not set it to the Vercel frontend URL unless the Express API is actually hosted there.

## Authentication endpoints

- `POST /api/auth/register` — `{ "name": "Your Name", "email": "you@example.com", "password": "at-least-8-chars" }`
- `POST /api/auth/login` — `{ "email": "you@example.com", "password": "..." }`
- `GET /api/auth/me` — requires `Authorization: Bearer <token>`

Passwords are hashed with bcrypt before storage. JWT sessions expire after seven days. New public registrations receive the least-privileged `viewer` role. Workflow preview API requests require a valid JWT.

Never commit `.env`, MongoDB credentials, or `JWT_SECRET`.
