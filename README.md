# CloudPulse — Service & Incident Tracker

CloudPulse is a lightweight MERN dashboard for tracking cloud-service health, incident communications, and public operational status.

## Features & functionality

- JWT registration, login, profile checking, and protected management screens.
- Service CRUD with status/search filtering and owner-only modifications.
- Incident logging, status/severity filters, timestamped updates, and resolution actions.
- Automatic status synchronization: critical incidents cause outages; lower severities degrade a service; resolving the final open incident restores it.
- Read-only public status board at `/status`.

## Technologies used

Node.js, Express, MongoDB/Mongoose, Zod, JWT, bcryptjs, Jest, Supertest, React, Vite, Tailwind CSS, Axios, Lucide, and React Hot Toast.

## Application architecture

```mermaid
flowchart LR
  UI[React + Vite UI] --> API[Express REST API]
  API --> Auth[JWT middleware]
  API --> Models[Mongoose models]
  Models --> DB[(MongoDB)]
  API --> Public[Public status endpoints]
```

```
client/src/{api,components,context,pages}
server/src/{config,controllers,middleware,models,routes,utils,validators}
server/tests
docs
```

## Setup & installation

1. Install Node.js 20+ and MongoDB (local or Atlas).
2. Copy `server/.env.example` to `server/.env`, then provide `MONGO_URI` and a secure `JWT_SECRET`.
3. Copy `client/.env.example` to `client/.env` if the API URL differs from the default.
4. Run `npm install` in both `server` and `client`.

## Run the app & tests

```bash
cd server && npm run dev
cd client && npm run dev
cd server && npm test
cd server && npm run seed
```

Visit the Vite URL (normally `http://localhost:5173`); public status is `/status`.

## Screenshots / demo

Run the seed command for a ready-to-demo workspace. The demo account is `demo@cloudpulse.dev` / `password123`.

## AI development experience (Code0)

Code0 was used as a structured development partner to build the project from its PRD and architecture, phase by phase, including tests and verification.

## Specific tasks completed with Code0

1. Implemented the Express foundation and health endpoint; verified the API module loads and exposes the health route.
2. Built validated authentication and protected ownership checks; verified through registration/login integration cases.
3. Implemented incident status synchronization; verified the critical-outage and resolved-operational workflow in integration tests.
4. Built the React dashboard, incident timeline, and public status view; verified production compilation with Vite.
5. Added demo seed data and clear setup instructions for repeatable local demos.

## Known limitations

- The public dashboard is read-only and currently has no organization/tenant model.
- Deleting a service with active incidents is intentionally rejected.
- Email verification, password reset, pagination, and audit logs are not yet included.
