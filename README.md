# CloudPulse — Service Health & Incident Tracker

CloudPulse is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for engineering teams to monitor cloud service health, log and manage outages, post real-time incident timeline updates, and share a read-only public status page.

> Built as a practical full-stack engineering assessment demonstrating clean architecture, automated business logic, API validation, testing, and AI-assisted development with **Code0**.

---

## 1. Features & Functionality

### Authentication & Security
- **JWT Authentication:** User registration, login, password hashing with `bcryptjs`, and protected routes on both frontend and backend.
- **Ownership & Access Control:** Only authenticated owners can modify or delete their services and incidents.
- **Input Validation & Error Handling:** Request payload validation via `Zod` and centralized Express error handling returning consistent JSON responses (`400`, `401`, `403`, `404`, `409`).

### Service Management
- Full CRUD for cloud services (name, description, endpoint URL, and live status: `Operational`, `Degraded`, `Outage`).
- Search services by name and filter by operational status.

### Incident Management & Automated Status Sync
- Log incidents linked to any service with severity (`Low`, `Medium`, `Critical`) and lifecycle status (`Investigating` → `Identified` → `Resolved`).
- **Automated Service Status Sync:**
  - Opening a `Critical` incident automatically marks the linked service as `Outage`.
  - Opening a `Low` or `Medium` incident marks the linked service as `Degraded` (without downgrading an existing `Outage`).
  - Resolving an incident automatically recalculates the service's status based on any remaining open incidents—returning it to `Operational` when all incidents are resolved.
- **Incident Timeline:** Append timestamped progress updates to any incident.

### Dashboard & Public Status Page
- **Operations Dashboard:** Summary metric cards (Total Services, Operational Count, Active Incidents, Resolved Incidents), quick actions, and multi-criteria filtering.
- **Public Status Page (`/status`):** Clean, read-only overview of all services and recent incidents accessible without login.

---

## 2. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), React Router DOM, Tailwind CSS, Axios, Lucide React, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, Zod, JSON Web Token (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan |
| **Database** | MongoDB (Atlas / Local) |
| **Testing** | Jest, Supertest |
| **AI Tooling** | Code0 VS Code Extension |

---

## 3. Application Architecture

CloudPulse follows a clean monorepo structure separating the React client and Express REST API, with modular backend layers (`routes → validators → controllers → models`).

```mermaid
flowchart LR
    A[React Client<br/>Vite + Tailwind] -->|Axios + JWT| B[Express API<br/>Routes & Middleware]
    B --> C[Zod Validation<br/>& Auth Guard]
    C --> D[Controllers &<br/>Status Sync Logic]
    D --> E[(MongoDB<br/>Users, Services, Incidents)]
```

### Folder Structure
```text
CloudPulse/
├── client/
│   ├── src/
│   │   ├── api/            # Axios instance & API modules
│   │   ├── components/     # Reusable UI components & modals
│   │   ├── context/        # AuthContext for session state
│   │   └── pages/          # Dashboard, Incident Detail, Auth, Public Status
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/         # MongoDB connection setup
│   │   ├── controllers/    # Auth, Service, and Incident business logic
│   │   ├── middleware/     # JWT auth, Zod validation, global error handler
│   │   ├── models/         # Mongoose schemas (User, Service, Incident)
│   │   ├── routes/         # Express route definitions
│   │   ├── validators/     # Zod request schemas
│   │   └── utils/          # AppError class & seed script
│   ├── tests/              # Jest + Supertest integration tests
│   └── .env.example
└── README.md
```

---

## 4. Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (Local instance or MongoDB Atlas URI)
- Git

### 1. Clone the Repository
```bash
git clone [https://github.com/anandku06/CloudPulse.git](https://github.com/anandku06/CloudPulse.git)
cd CloudPulse
```

### 2. Configure & Install Backend
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your values:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Configure & Install Frontend
```bash
cd ../client
npm install
cp .env.example .env
```
Update `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 5. Running the Application & Tests

### Start Backend Server
```bash
cd server
npm run dev
```
*(Optional) Seed sample services and incidents for quick testing:*
```bash
node src/utils/seed.js
```

### Start Frontend Client
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser. The public status page is available at `http://localhost:5173/status`.

### Run Automated Backend Tests
```bash
cd server
npm test
```

---

## 6. Screenshots & Demo

- **Live Demo:** `[Add Vercel / Render link here if deployed]`
- **Demo Video:** `[Add Loom / YouTube unlisted link here if recorded]`

| Operations Dashboard | Incident Timeline & Resolution | Public Status Page |
| :---: | :---: | :---: |
| ![Dashboard](./screenshots/dashboard.png) | ![Incident Detail](./screenshots/incident.png) | ![Public Status](./screenshots/status.png) |

---

## 7. AI Development Experience (Code0)

During development, the **Code0 VS Code Extension** was used as an engineering pair-programmer inside VS Code to audit backend edge cases, refine business logic, expand integration test coverage, and refactor frontend components. Every suggestion generated by Code0 was manually reviewed, tested against live API/UI flows, and adjusted where necessary before committing.

### Specific Tasks Completed with Code0

1. **Auditing & Hardening Global Error Handling (`error.middleware.js`)**
   - **How Code0 helped:** Analyzed Express middleware and controllers to identify unhandled Mongoose `CastError` (invalid ObjectIds) and duplicate key (`11000`) errors that could cause `500` server responses.
   - **Independent Verification:** Manually tested invalid MongoDB IDs and duplicate user registrations via Postman/Thunder Client to confirm clean `400` and `409` JSON responses.
   - **Final Outcome:** Consistent, predictable API error responses across all endpoints with zero unhandled crashes.

2. **Validating Multi-Incident Auto-Status Sync Logic (`incident.controller.js`)**
   - **How Code0 helped:** Reviewed the service-status recalculation logic when multiple open incidents exist on the same service (e.g., resolving a `Critical` incident while a `Medium` incident remains open).
   - **Independent Verification:** Traced the query logic and verified against MongoDB records that resolving a `Critical` incident transitions the service to `Degraded` rather than prematurely resetting it to `Operational`.
   - **Final Outcome:** Accurate, deterministic service status synchronization across all incident lifecycle transitions.

3. **Expanding API Integration Tests (`server/tests/`)**
   - **How Code0 helped:** Assisted in writing Jest + Supertest negative test cases covering unauthorized requests (`401`), invalid Zod payloads (`400`), and cross-user ownership checks (`403`).
   - **Independent Verification:** Executed `npm test` locally, fixed test database teardown/isolation, and confirmed all assertions passed reliably.
   - **Final Outcome:** Automated regression safety net covering core auth, service, and incident workflows.

4. **Refactoring Dashboard UI Components (`DashboardPage.jsx`)**
   - **How Code0 helped:** Identified repeated markup and state logic in the main dashboard view and suggested extracting reusable UI components (`StatusBadge`, modals, and metric cards).
   - **Independent Verification:** Tested desktop and mobile layouts in the browser, verifying loading states, empty states, and `react-hot-toast` error notifications.
   - **Final Outcome:** Cleaner, more maintainable React component hierarchy without breaking existing user flows.

---

## 8. Testing & Known Limitations

### What Was Tested
- Automated Jest + Supertest integration tests for authentication, service CRUD, and incident-to-service status synchronization.
- Manual end-to-end verification of registration, login, service creation, incident logging, timeline updates, resolution, and the public `/status` page.

### Known Limitations
- **No Real-Time WebSockets:** Status updates require a page refresh or re-fetch rather than live push updates via Socket.io.
- **No Automated Health Pinging:** Service statuses are driven by incident workflows and manual updates rather than scheduled cron health checks against `endpointUrl`.
- **No Email/Slack Notifications:** Incident creation and resolution do not currently trigger external webhook or email alerts.