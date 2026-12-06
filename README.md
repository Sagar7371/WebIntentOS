# WebIntentOS

**Intent-Based Web Navigation** — turn natural-language objectives into secure, auditable workflows inside a web application.

## MVP scope
- Interpret a user's objective into a structured workflow.
- Validate proposed actions against a server-side allowlist.
- Execute safe, read-only demo workflows through backend services (never arbitrary generated code).
- Verify and return results, with per-step status and an audit trail.
- Persist workflow runs and audit events in MongoDB when `MONGODB_URI` is configured.
- Recover gracefully from failed steps and request clarification when needed.

## Architecture
- `client/`: React + Vite interface.
- `server/`: Node.js + Express API and workflow engine.
- MongoDB: users, workflow runs, and audit events.
- Intent planning: deterministic server-side rules; an LLM adapter can be added behind the same validation layer.

## API
All endpoints are mounted under `/api/workflows`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/datasets/payments` | Validate and import up to 5,000 normalized payment records for the active backend session. |
| POST | `/preview` | Interpret a command and return a workflow plan and matching demo or imported data. |
| POST | `/execute` | Validate and run a safe, read-only demo workflow. |
| GET | `/audit?limit=50` | Return recent workflow runs and audit events. |

Example request:
```json
{
  "command": "Find failed transactions today and summarize the main reasons."
}
```

The execute endpoint operates on the built-in demo dataset or a selected imported payment dataset. It does not charge, refund, cancel, or modify real payments. If MongoDB is configured, runs and audit events are persisted. Without `MONGODB_URI`, workflow history is held in server memory and is cleared when the server restarts. Imported payment datasets are currently held in bounded server memory (up to 10 imports, 5,000 rows each) and are also cleared when the server restarts.

## Getting started
### Requirements
- Node.js 20+
- npm
- MongoDB connection string for persistent workflow history and account registration

### Backend
```bash
cd server
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

Configure `MONGODB_URI` and `JWT_SECRET` in the server environment. Never commit API keys or credentials.

## Development status
- [x] Initial client/server scaffold
- [x] Deterministic intent parsing and workflow planning
- [x] Demo sales and order datasets with natural-language filters
- [x] CSV / Excel payment import, validation, backend session storage, and workflow analysis
- [x] Payment, sales, and order workflow execution handlers
- [x] Regression tests for payment, sales, order, and clarification intents
- [x] GitHub Actions CI for backend tests and frontend production build
- [x] Server-side allowlisted action validation
- [x] Safe read-only workflow execution endpoint
- [x] Workflow run and audit event models
- [x] MongoDB persistence with in-memory demo fallback
- [x] Activity History loads saved workflow runs from the API
- [ ] Role-based permissions and authenticated audit access
- [ ] LLM-backed intent extraction behind server-side validation
- [ ] Authenticated audit access and role-based permissions
- [ ] Persistent uploaded datasets and CSV-backed workflow execution
- [ ] External payment, commerce, and settlement integrations
- [ ] Deployment smoke tests for Vercel and Render
