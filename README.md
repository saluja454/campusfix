# Smart Campus Complaint & Management System

A full-stack campus issue reporting, **manual administrator verification**, staff assignment, and resolution tracking platform built with **React.js** (Vite, JavaScript, React Router, Plain CSS, Fetch API) and **Python FastAPI** (SQLAlchemy, SQLite, JWT authentication, bcrypt password hashing).

---

## Core Workflow

```
Student submits complaint (location, category, description, photo)
        ↓
Status: Pending Verification
        ↓
Administrator / HOD inspects evidence manually
   ├── Rejected → Rejection reason recorded & visible to student
   └── Verified → Assigned to Maintenance Staff
                      ↓
                  In Progress → Resolved (with resolution remarks)
```

---

## Project Structure

- `backend/` — FastAPI REST API, SQLAlchemy models, SQLite database (`campus.db`), local image storage (`uploads/`), and `seed_admin.py`
- `frontend/` — React.js SPA (Vite), role-based dashboards (Student, Admin/HOD, Staff), plain CSS charts, and Fetch API service layer
- `architecture.md` — System architecture, database schema, API routes, and build milestones
- `DOCUMENTATION.md` — Final-year project report (Abstract, Diagrams, Testing, Viva Q&A)

---

## Setup & Running Locally

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm

### 1. Environment Configuration
Copy `.env.example` to `.env` in the project root (already created for local dev) and adjust `SECRET_KEY` or seeded admin credentials if desired.

### 2. Start the FastAPI Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe seed_admin.py
.\.venv\Scripts\uvicorn.exe app.main:app --reload
```
- Backend API: `http://localhost:8000`
- Interactive Swagger Docs: `http://localhost:8000/docs`

### 3. Start the React Frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
- Frontend Application: `http://localhost:5173`

---

## Default Seeded Administrator Credentials
- **Email:** `admin@campus.edu`
- **Password:** `Admin@12345`

Students can self-register at **`/register`**. Staff accounts are created by the Administrator inside **`Admin Console → Staff Management`**.
