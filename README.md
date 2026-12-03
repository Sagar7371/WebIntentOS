# WebIntentOS

**Intent-Based Web Navigation** — turn natural-language objectives into secure, auditable workflows inside a web application.

## MVP scope
- Interpret a user's objective into a structured workflow.
- Validate each proposed action against an allowlisted action registry and user permissions.
- Execute application actions through backend services (never arbitrary generated code).
- Verify results and record an audit trail.
- Recover gracefully from failed steps and request clarification when needed.

## Architecture
- `client/`: React + Vite interface.
- `server/`: Node.js + Express API and workflow engine.
- MongoDB: users, workflow runs, permissions, and audit events (to be added).
- LLM integration: structured intent extraction (to be added behind server-side validation).

## Getting started
### Requirements
- Node.js 20+
- npm
- MongoDB connection string (needed when database integration is added)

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

Create a `.env` file in `server/` when configuring integrations. Never commit API keys or credentials.

## Development status
- [x] Initial client/server scaffold
- [ ] Intent parsing and workflow planning
- [ ] Permission validation and action registry
- [ ] Workflow execution and audit history
- [ ] MongoDB persistence
- [ ] LLM integration
