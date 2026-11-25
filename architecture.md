# Smart Campus Complaint & Management System
## Architecture Reference Document — Phase 1

> **Purpose:** This single file is the authoritative blueprint for the entire project.
> Read it before writing any code. Every folder, table, route and milestone described here
> is the exact target every phase must conform to.

---

## Table of Contents

1. [Technology Stack](#1-technology-stack)
2. [Full Folder Tree](#2-full-folder-tree)
3. [Database Schema](#3-database-schema)
4. [API Routes](#4-api-routes)
5. [Build Milestones](#5-build-milestones)

---

## 1. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| **Frontend Framework** | React.js | v18+ via Vite |
| **Frontend Language** | JavaScript (ES2022+) | No TypeScript |
| **Routing** | React Router v6 | Client-side SPA routing |
| **Styling** | Plain CSS + CSS Variables | No Tailwind, no Bootstrap |
| **HTTP Client** | Fetch API (browser built-in) | No Axios |
| **Build Tool** | Vite | Fast dev server + HMR |
| **Backend Framework** | FastAPI | Python 3.11+ |
| **ASGI Server** | Uvicorn | Development: `--reload` |
| **ORM** | SQLAlchemy 2.x | Declarative models |
| **Database** | SQLite | File: `backend/campus.db` |
| **Authentication** | JWT (python-jose) | HS256 algorithm |
| **Password Hashing** | Passlib + bcrypt | bcrypt rounds = 12 |
| **File Uploads** | FastAPI `UploadFile` | Stored in `backend/uploads/` |
| **Environment Vars** | python-dotenv | `.env` at project root |
| **CORS** | FastAPI CORSMiddleware | Allows `http://localhost:5173` |
| **API Docs** | Swagger UI (built-in) | Available at `/docs` |

### What is explicitly NOT used

- MongoDB, Redis, Node.js backend, Docker, Kubernetes
- Machine Learning / AI features
- Cloud infrastructure or external notification services
- Axios, Bootstrap, Tailwind, Material-UI
- Celery, WebSockets (notifications are polling-based)

---

## 2. Full Folder Tree

```
project/                            ← Git repository root
│
├── architecture.md                 ← THIS FILE
├── .gitignore
├── .env.example                    ← Template for environment variables
├── README.md
│
├── backend/                        ← Python FastAPI application
│   │
│   ├── requirements.txt            ← All Python dependencies
│   ├── campus.db                   ← SQLite database (auto-created, git-ignored)
│   ├── seed_admin.py               ← One-time script: seeds the default admin account
│   │
│   ├── uploads/                    ← Uploaded complaint images (git-ignored)
│   │   └── .gitkeep
│   │
│   └── app/
│       ├── main.py                 ← FastAPI app entry point, CORS, router registration
│       ├── database.py             ← SQLAlchemy engine, SessionLocal, Base
│       │
│       ├── models/                 ← SQLAlchemy ORM models (one file per domain)
│       │   ├── __init__.py
│       │   ├── user.py             ← User model (student / admin / staff)
│       │   ├── complaint.py        ← Complaint model
│       │   ├── verification.py     ← ComplaintVerification model
│       │   ├── history.py          ← ComplaintHistory model
│       │   └── notification.py     ← Notification model
│       │
│       ├── schemas/                ← Pydantic request/response schemas
│       │   ├── __init__.py
│       │   ├── auth.py             ← RegisterRequest, LoginRequest, TokenResponse, UserOut
│       │   ├── complaint.py        ← ComplaintCreate, ComplaintOut, ComplaintDetail
│       │   ├── verification.py     ← VerifyRequest, RejectRequest, VerificationOut
│       │   ├── assignment.py       ← AssignRequest, AssignmentOut
│       │   ├── resolution.py       ← ResolutionRequest, StatusUpdateRequest
│       │   ├── history.py          ← HistoryEntryOut
│       │   └── notification.py     ← NotificationOut
│       │
│       ├── routers/                ← FastAPI route handlers (one file per domain)
│       │   ├── __init__.py
│       │   ├── auth.py             ← /api/auth/*
│       │   ├── complaints.py       ← /api/complaints/* (student)
│       │   ├── admin.py            ← /api/admin/* (admin/HOD)
│       │   ├── staff.py            ← /api/staff/* (staff member)
│       │   ├── history.py          ← /api/complaints/{id}/history
│       │   └── notifications.py    ← /api/notifications/*
│       │
│       ├── services/               ← Business logic layer (called by routers)
│       │   ├── __init__.py
│       │   ├── auth_service.py     ← register, login, hash/verify password, create JWT
│       │   ├── complaint_service.py← create complaint, list, get by id
│       │   ├── admin_service.py    ← verify, reject, assign, change priority, dashboard stats
│       │   ├── staff_service.py    ← list assigned, update status, add resolution
│       │   ├── history_service.py  ← append history entry, fetch history
│       │   └── notification_service.py ← create notification, list for user, mark read
│       │
│       └── dependencies/           ← FastAPI dependency injection
│           ├── __init__.py
│           ├── auth.py             ← get_current_user, require_role(role)
│           └── db.py               ← get_db (yields SQLAlchemy session)
│
└── frontend/                       ← React.js application (Vite)
    │
    ├── package.json
    ├── vite.config.js              ← Proxy: /api → http://localhost:8000
    ├── index.html
    │
    └── src/
        ├── main.jsx                ← ReactDOM.createRoot entry point
        ├── App.jsx                 ← Router, protected routes, layout switching
        │
        ├── context/
        │   └── AuthContext.jsx     ← Global auth state: user, token, login(), logout()
        │
        ├── services/               ← All Fetch API calls (one file per domain)
        │   ├── api.js              ← Base fetch wrapper: sets Authorization header, handles errors
        │   ├── authService.js      ← register(), login(), getMe()
        │   ├── complaintService.js ← submitComplaint(), getMyComplaints(), getComplaintById()
        │   ├── adminService.js     ← getDashboard(), verifyComplaint(), rejectComplaint(), assignComplaint(), etc.
        │   ├── staffService.js     ← getAssigned(), updateStatus(), submitResolution()
        │   └── notificationService.js ← getNotifications(), markRead()
        │
        ├── layouts/
        │   ├── PublicLayout.jsx    ← Minimal layout for Login / Register pages
        │   ├── StudentLayout.jsx   ← Sidebar + navbar for student pages
        │   ├── AdminLayout.jsx     ← Sidebar + navbar for admin pages
        │   └── StaffLayout.jsx     ← Sidebar + navbar for staff pages
        │
        ├── components/             ← Reusable UI components
        │   ├── common/
        │   │   ├── Navbar.jsx
        │   │   ├── Sidebar.jsx
        │   │   ├── StatusBadge.jsx     ← Color-coded complaint status pill
        │   │   ├── PriorityBadge.jsx   ← Color-coded priority pill
        │   │   ├── StatCard.jsx        ← Dashboard stats tile
        │   │   ├── ComplaintTable.jsx  ← Reusable sortable complaint list table
        │   │   ├── SearchFilter.jsx    ← Search input + filter dropdowns
        │   │   ├── HistoryTimeline.jsx ← Vertical timeline for complaint events
        │   │   ├── ImagePreview.jsx    ← Upload preview with size validation
        │   │   ├── Notification.jsx    ← Toast/banner notification component
        │   │   ├── ConfirmModal.jsx    ← Generic yes/no confirmation dialog
        │   │   └── ProtectedRoute.jsx  ← Redirects unauthenticated/unauthorized users
        │   │
        │   └── charts/
        │       ├── BarChart.jsx        ← Pure CSS horizontal bar chart
        │       └── DonutChart.jsx      ← Pure CSS donut/ring chart (SVG-based)
        │
        ├── pages/
        │   ├── public/
        │   │   ├── LoginPage.jsx
        │   │   └── RegisterPage.jsx
        │   │
        │   ├── student/
        │   │   ├── StudentDashboard.jsx
        │   │   ├── SubmitComplaint.jsx
        │   │   ├── MyComplaints.jsx
        │   │   ├── ComplaintDetails.jsx   ← Timeline + verification status visible
        │   │   └── Notifications.jsx
        │   │
        │   ├── admin/
        │   │   ├── AdminDashboard.jsx
        │   │   ├── AllComplaints.jsx
        │   │   ├── PendingVerification.jsx
        │   │   ├── VerificationDetails.jsx ← Full complaint + verify/reject action
        │   │   ├── AssignComplaint.jsx
        │   │   ├── StaffManagement.jsx
        │   │   ├── StudentManagement.jsx
        │   │   └── Analytics.jsx
        │   │
        │   └── staff/
        │       ├── StaffDashboard.jsx
        │       ├── AssignedComplaints.jsx
        │       ├── ComplaintDetails.jsx
        │       └── ResolutionUpdate.jsx
        │
        └── styles/
            ├── global.css          ← CSS variables, reset, typography
            ├── layout.css          ← Sidebar, navbar, layout grid
            ├── dashboard.css       ← Stat cards, chart containers
            ├── complaints.css      ← Complaint table, badges, timeline
            ├── forms.css           ← Form fields, file upload, validation messages
            └── auth.css            ← Login/register card styles
```

---

## 3. Database Schema

### Overview — Entity Relationships

```
users (1) ──────< complaints (N)        [submitted_by → users.id]
users (1) ──────< complaints (N)        [assigned_to  → users.id]
complaints (1) ─< complaint_verification (1)   [complaint_id → complaints.id]
complaints (1) ──< complaint_history (N)       [complaint_id → complaints.id]
users (1) ──────< notifications (N)            [user_id → users.id]
complaints (1) ──< notifications (N)           [complaint_id → complaints.id]
```

---

### Table: `users`

| Column | SQLite Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Surrogate primary key |
| `full_name` | VARCHAR(150) | NOT NULL | Display name |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE | Login identifier |
| `roll_number` | VARCHAR(50) | UNIQUE, NULLABLE | Student roll/ID; NULL for admin/staff |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt hash |
| `role` | VARCHAR(20) | NOT NULL | `student` \| `admin` \| `staff` |
| `department` | VARCHAR(100) | NULLABLE | Student department or staff specialization |
| `phone` | VARCHAR(20) | NULLABLE | Optional contact number |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE | Soft-disable accounts |
| `created_at` | DATETIME | NOT NULL, DEFAULT now | Account creation timestamp |

**Indexes:** `email` (unique index auto-created), `role` (non-unique for dashboard queries)

---

### Table: `complaints`

| Column | SQLite Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | |
| `title` | VARCHAR(200) | NOT NULL | Short complaint headline |
| `description` | TEXT | NOT NULL | Detailed problem description |
| `category` | VARCHAR(50) | NOT NULL | See §5 — 10 predefined values |
| `priority` | VARCHAR(20) | NOT NULL, DEFAULT `medium` | `low` \| `medium` \| `high` \| `urgent` |
| `building_name` | VARCHAR(100) | NOT NULL | e.g. "Academic Block A" |
| `department` | VARCHAR(100) | NOT NULL | e.g. "Computer Science" |
| `floor_number` | VARCHAR(20) | NOT NULL | e.g. "Ground", "Second" |
| `room_number` | VARCHAR(50) | NULLABLE | NULL for outdoor/common areas |
| `exact_location` | VARCHAR(255) | NOT NULL | Detailed location description |
| `landmark` | VARCHAR(255) | NULLABLE | Optional additional landmark |
| `location_type` | VARCHAR(30) | NOT NULL, DEFAULT `indoor` | `indoor` \| `outdoor` \| `common_area` |
| `image_path` | VARCHAR(500) | NULLABLE | Relative path: `uploads/<uuid>.<ext>` |
| `submitted_by` | INTEGER | FK → users.id, NOT NULL | Student who filed it |
| `assigned_to` | INTEGER | FK → users.id, NULLABLE | Staff member assigned |
| `verification_status` | VARCHAR(30) | NOT NULL, DEFAULT `pending` | `pending` \| `verified` \| `rejected` |
| `complaint_status` | VARCHAR(30) | NOT NULL, DEFAULT `pending_verification` | See workflow states below |
| `rejection_reason` | TEXT | NULLABLE | Mandatory when rejected |
| `resolution_remarks` | TEXT | NULLABLE | Added by staff on resolution |
| `created_at` | DATETIME | NOT NULL, DEFAULT now | Submission timestamp |
| `updated_at` | DATETIME | NOT NULL, DEFAULT now | Auto-updated on every change |

**Allowed `complaint_status` values (enforced at service layer):**

```
pending_verification → verified → assigned → in_progress → resolved
                               ↘ rejected (terminal, no further transitions)
```

**Indexes:** `submitted_by`, `assigned_to`, `verification_status`, `complaint_status`, `category`, `created_at`

---

### Table: `complaint_verification`

| Column | SQLite Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | |
| `complaint_id` | INTEGER | FK → complaints.id, NOT NULL, UNIQUE | One verification record per complaint |
| `verified_by` | INTEGER | FK → users.id, NOT NULL | Admin/HOD who made the decision |
| `decision` | VARCHAR(20) | NOT NULL | `verified` \| `rejected` |
| `remarks` | TEXT | NULLABLE | Admin's verification remarks |
| `rejection_reason` | TEXT | NULLABLE | Required when decision = rejected |
| `verified_at` | DATETIME | NOT NULL, DEFAULT now | Decision timestamp |

---

### Table: `complaint_history`

| Column | SQLite Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | |
| `complaint_id` | INTEGER | FK → complaints.id, NOT NULL | Parent complaint |
| `changed_by` | INTEGER | FK → users.id, NOT NULL | User who triggered the change |
| `previous_status` | VARCHAR(30) | NOT NULL | Status before change |
| `new_status` | VARCHAR(30) | NOT NULL | Status after change |
| `remarks` | TEXT | NULLABLE | Context note for this history entry |
| `actor_role` | VARCHAR(20) | NOT NULL | `student` \| `admin` \| `staff` |
| `changed_at` | DATETIME | NOT NULL, DEFAULT now | Timestamp of the event |

**Index:** `complaint_id` (all history queries filter by complaint)

---

### Table: `notifications`

| Column | SQLite Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | |
| `user_id` | INTEGER | FK → users.id, NOT NULL | Recipient |
| `complaint_id` | INTEGER | FK → complaints.id, NULLABLE | Related complaint (may be NULL for system msgs) |
| `message` | TEXT | NOT NULL | Human-readable notification text |
| `is_read` | BOOLEAN | NOT NULL, DEFAULT FALSE | Unread indicator |
| `created_at` | DATETIME | NOT NULL, DEFAULT now | |

**Index:** `user_id, is_read` (dashboard unread count query)

---

## 4. API Routes

> All routes are prefixed with `/api`.
> Protected routes require `Authorization: Bearer <token>` header.
> Role enforcement uses FastAPI dependency `require_role(["admin"])`, etc.

### Authentication — `/api/auth`

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | ❌ Public | — | Student self-registration |
| `POST` | `/api/auth/login` | ❌ Public | — | Returns JWT access token |
| `GET` | `/api/auth/me` | ✅ Required | Any | Returns current user profile |

---

### Student Complaints — `/api/complaints`

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/complaints` | ✅ | student | Submit new complaint (multipart/form-data with optional image) |
| `GET` | `/api/complaints` | ✅ | student | List own complaints; supports `status`, `category`, `search` query params |
| `GET` | `/api/complaints/{id}` | ✅ | student | Get single complaint detail (own only) |

---

### Administrator — `/api/admin`

#### Dashboard & Analytics

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/admin/dashboard` | ✅ | admin | Aggregate stats: counts by status, category, priority |
| `GET` | `/api/admin/analytics` | ✅ | admin | Extended analytics: by building/dept, monthly trend |

#### Complaint Management

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/admin/complaints` | ✅ | admin | All complaints; supports extensive filter params |
| `GET` | `/api/admin/complaints/{id}` | ✅ | admin | Full complaint detail including student info |
| `GET` | `/api/admin/pending-verification` | ✅ | admin | Shortcut: complaints with `verification_status=pending` |
| `PATCH` | `/api/admin/complaints/{id}/verify` | ✅ | admin | Mark complaint as verified + write verification record |
| `PATCH` | `/api/admin/complaints/{id}/reject` | ✅ | admin | Mark complaint as rejected + mandatory rejection reason |
| `PATCH` | `/api/admin/complaints/{id}/assign` | ✅ | admin | Assign verified complaint to a staff member |
| `PATCH` | `/api/admin/complaints/{id}/priority` | ✅ | admin | Update complaint priority |

#### User Management

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/admin/users` | ✅ | admin | List all registered students |
| `GET` | `/api/admin/staff` | ✅ | admin | List all staff members |
| `POST` | `/api/admin/staff` | ✅ | admin | Create a new staff account |
| `PATCH` | `/api/admin/staff/{id}` | ✅ | admin | Update staff info or deactivate |

---

### Staff — `/api/staff`

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/staff/dashboard` | ✅ | staff | Stats for assigned complaints |
| `GET` | `/api/staff/complaints` | ✅ | staff | Complaints assigned to this staff member only |
| `GET` | `/api/staff/complaints/{id}` | ✅ | staff | Detail of one assigned complaint |
| `PATCH` | `/api/staff/complaints/{id}/status` | ✅ | staff | Change status: `assigned→in_progress` only |
| `POST` | `/api/staff/complaints/{id}/resolution` | ✅ | staff | Mark resolved + add resolution remarks |

---

### Complaint History — `/api/complaints`

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/complaints/{id}/history` | ✅ | Any (own or admin/staff) | Ordered history timeline for one complaint |

---

### Notifications — `/api/notifications`

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/notifications` | ✅ | Any | All notifications for current user; `?unread_only=true` |
| `PATCH` | `/api/notifications/{id}/read` | ✅ | Any | Mark a single notification as read |
| `PATCH` | `/api/notifications/read-all` | ✅ | Any | Mark all notifications as read |

---

### File Serving

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/uploads/{filename}` | ✅ | Serve complaint image from disk (StaticFiles mount) |

---

### Status Code Reference

| Code | Meaning |
|---|---|
| 200 | OK — read operations |
| 201 | Created — register, complaint submit |
| 400 | Bad Request — validation error |
| 401 | Unauthorized — missing/invalid token |
| 403 | Forbidden — wrong role or access to other user's resource |
| 404 | Not Found — complaint/user not found |
| 409 | Conflict — duplicate email, invalid status transition |
| 422 | Unprocessable Entity — Pydantic validation failure |
| 500 | Internal Server Error |

---

## 5. Build Milestones

> Each milestone produces a fully working slice of the application that can be demonstrated independently.

---

### Milestone 1 — Foundation (Phases 1 + 2 + 3)

**Goal:** Backend is complete and testable via Swagger UI. No frontend yet.

**Deliverables:**
- `architecture.md` and `.gitignore` ✅ *(this phase)*
- SQLite DB with all 5 tables auto-created by SQLAlchemy
- FastAPI server running on `http://localhost:8000`
- All API endpoints returning correct responses (tested in `/docs`)
- JWT register + login working
- Seeded admin account
- Role-based route protection verified

**Definition of Done:**
```
1. Run: cd backend && uvicorn app.main:app --reload
2. Open: http://localhost:8000/docs
3. POST /api/auth/register → 201 Created
4. POST /api/auth/login    → 200 with access_token
5. GET  /api/auth/me       → 200 with user object
6. POST /api/complaints    → 201 (student role)
7. GET  /api/admin/dashboard → 200 (admin role)
8. All unauthorized calls → 401 or 403
```

---

### Milestone 2 — Core Student Flow (Phases 4 + 5)

**Goal:** A student can register, log in, submit a complaint with a photo, and view their complaint list.

**Deliverables:**
- Vite + React app running on `http://localhost:5173`
- Login and Register pages
- Student layout with sidebar
- Submit Complaint page (full form with image upload + preview)
- My Complaints page with status badges
- Complaint Details page with timeline stub
- AuthContext with JWT token persisted in localStorage

**Definition of Done:**
```
1. Student registers via browser form → token stored
2. Submit complaint with image → complaint visible in My Complaints
3. Navigate to complaint detail → shows all submitted fields + image
4. Logout → redirected to login
5. Try to access /admin/* → redirected away (ProtectedRoute)
```

---

### Milestone 3 — Admin & Staff Flows (Phases 6 + 7 + 8)

**Goal:** The complete complaint lifecycle — from pending verification through to resolution — works end-to-end in the browser.

**Deliverables:**
- Admin layout and dashboard with stat cards
- Pending Verification list + verification details page (verify / reject with remarks)
- Complaint assignment to staff member
- Staff layout and dashboard
- Staff complaint list + status update (in_progress → resolved with remarks)
- Notifications written to DB on every status change
- History recorded for every action

**Definition of Done:**
```
Full E2E test flow (from project spec §19):
Test 1–14 all pass manually in the browser using three browser tabs
(one per role).
```

---

### Milestone 4 — Polish & Documentation (Phases 9 + 10 + 21)

**Goal:** Production-ready UX, search/filter, in-app notifications, analytics charts, and final-year project documentation.

**Deliverables:**
- Search + multi-filter UI for admin complaints list
- Student and staff filter panels
- Notifications page with unread count badge in navbar
- History timeline component fully rendered on complaint detail pages
- Admin Analytics page with CSS bar charts (by category, priority, building)
- Dashboard stat cards for all three roles complete
- Pure CSS donut/bar chart components (no external chart library)
- `README.md` with setup instructions
- Final-year project documentation (Abstract → Viva Q&A)
- All 14 test cases from §19 manually verified and documented

**Definition of Done:**
```
1. All 14 test cases from spec §19 pass.
2. Swagger UI shows all routes with correct schemas.
3. .gitignore correctly ignores node_modules, .env, campus.db, uploads/.
4. README has working setup commands for a fresh machine.
5. Project documentation covers all 20 sections from spec §21.
```

---

## Environment Variables

### `.env.example` (to be created in project root)

```dotenv
# Backend
SECRET_KEY=change-this-to-a-long-random-string-in-production
DATABASE_URL=sqlite:///./campus.db
ACCESS_TOKEN_EXPIRE_MINUTES=60

# Default seeded admin credentials (used by seed_admin.py only)
ADMIN_EMAIL=admin@campus.edu
ADMIN_PASSWORD=Admin@12345
ADMIN_NAME=Campus Administrator

# Frontend (Vite reads VITE_ prefixed vars only)
VITE_API_BASE_URL=http://localhost:8000
```

> **Never commit a real `.env` file.** Copy `.env.example` to `.env` and fill in real values locally.

---

## Complaint Category Reference

| # | Category Key | Display Label |
|---|---|---|
| 1 | `electrical` | Electrical Problems |
| 2 | `internet_wifi` | Internet and Wi-Fi |
| 3 | `lab_equipment` | Laboratory Equipment |
| 4 | `classroom` | Classroom Problems |
| 5 | `water_supply` | Water Supply |
| 6 | `furniture` | Furniture |
| 7 | `cleanliness` | Cleanliness |
| 8 | `washroom` | Washroom Maintenance |
| 9 | `projector_display` | Projector and Display Equipment |
| 10 | `other` | Other |

---

## Priority Reference

| Key | Label | Badge Color |
|---|---|---|
| `low` | Low | Grey |
| `medium` | Medium | Blue |
| `high` | High | Orange |
| `urgent` | Urgent | Red |

---

## Complaint Status Reference

| Status Key | Display Label | Badge Color | Actor |
|---|---|---|---|
| `pending_verification` | Pending Verification | Yellow | System |
| `verified` | Verified | Teal/Cyan | Admin |
| `rejected` | Rejected | Red | Admin |
| `assigned` | Assigned | Purple | Admin |
| `in_progress` | In Progress | Blue | Staff |
| `resolved` | Resolved | Green | Staff |

---

*End of architecture.md — Smart Campus Complaint & Management System*
