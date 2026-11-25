# Smart Campus Complaint & Management System — Final-Year Project Documentation

---

## 1. Project Abstract

Campus maintenance and infrastructure issues—such as malfunctioning projectors, broken laboratory computers, faulty electrical wiring, Wi-Fi outages, water supply interruptions, and sanitation problems—are traditionally reported verbally or through paper registers. Such informal processes lead to lost records, lack of accountability, unverified or duplicate reports, and zero visibility for students.

The **Smart Campus Complaint & Management System** provides a centralized, role-based web platform built with **React.js** and **Python FastAPI** backed by **SQLite** and **SQLAlchemy**. Students submit structured complaints containing auto-filled verified student details, granular campus location metadata, problem category, description, and photographic evidence. Every complaint initially enters a **Pending Verification** state. Unlike unmoderated ticketing portals, an authorized **Administrator / Department Head (HOD)** manually examines the submitted evidence and either **Verifies** genuine complaints for staff assignment or **Rejects** invalid/duplicate submissions with an explicit reason. Assigned **Staff Members** progress verified tasks from **Assigned** to **In Progress** and **Resolved**, while complete chronological audit trails and in-app notifications keep every stakeholder informed.

---

## 2. Introduction

Educational institutions manage dozens of classrooms, laboratories, washrooms, and common facilities daily. Maintaining these facilities requires clear communication between students who encounter problems first, department heads who validate and prioritize resources, and technical staff who perform repairs. This project implements a practical, lightweight, single-server web application tailored for academic deployment without unnecessary cloud or distributed infrastructure overhead.

---

## 3. Problem Statement

Manual and verbal complaint handling in college campuses causes:
1. Complaints being forgotten or miscommunicated.
2. Inability for administrators/HODs to verify authenticity before dispatching technicians.
3. No centralized tracking of complaint progress or resolution remarks.
4. Lack of accountability and historical analytics across buildings and departments.

---

## 4. Project Objectives

- Provide secure JWT-authenticated portals for **Students**, **Administrators / HODs**, and **Staff Members**.
- Capture structured complaint data with read-only verified student identity, exact campus location, category, priority, and validated photo evidence.
- Enforce a strict backend-validated **manual verification gate** so only verified complaints can be assigned to staff.
- Maintain a complete audit timeline (`complaint_history`) and database-backed in-app notifications (`notifications`).
- Deliver role-specific dashboards and CSS-based analytics without external charting bloat.

---

## 5. Existing System vs. Proposed System

| Aspect | Existing Verbal / Paper System | Proposed Smart Campus System |
|---|---|---|
| Submission | Verbal or physical logbook | Digital form with photo evidence & exact room/location |
| Verification | Informal or skipped | Mandatory manual Admin/HOD examination & decision record |
| Staff Assignment | Ad-hoc phone calls | Structured assignment restricted to verified complaints |
| Status Tracking | None | 6-stage lifecycle with full timestamped timeline |
| Analytics | Manual counting | Automated role dashboards & CSS breakdown charts |

---

## 6. Software & Hardware Requirements

### Software Requirements
- **Operating System:** Windows 10/11, macOS, or Linux
- **Frontend:** React.js 18+, React Router v6, Vite 5+, HTML5, Plain CSS, Fetch API
- **Backend:** Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2.x, Pydantic v2
- **Security:** `python-jose` (HS256 JWT), `passlib` + `bcrypt` password hashing
- **Database:** SQLite (`backend/campus.db`)

### Hardware Requirements
- **Processor:** Dual-core 2.0 GHz or higher
- **RAM:** 4 GB minimum (8 GB recommended)
- **Storage:** 500 MB free disk space (plus space for uploaded complaint images)

---

## 7. System Architecture

```mermaid
flowchart LR
    Browser["React SPA (Vite :5173)\nFetch API + JWT"] -->|"HTTP /api & /uploads"| API["FastAPI Backend (:8000)\nRouters + Services + Auth"]
    API -->|"SQLAlchemy ORM"| DB[("SQLite\nbackend/campus.db")]
    API -->|"Local File I/O"| FS["Uploads Folder\nbackend/uploads/"]
```

---

## 8. Database Design & ER Diagram

```mermaid
erDiagram
    USERS ||--o{ COMPLAINTS : "submits (submitted_by)"
    USERS ||--o{ COMPLAINTS : "assigned_to"
    COMPLAINTS ||--o| COMPLAINT_VERIFICATION : "reviewed_in"
    USERS ||--o{ COMPLAINT_VERIFICATION : "verified_by"
    COMPLAINTS ||--o{ COMPLAINT_HISTORY : "logs"
    USERS ||--o{ COMPLAINT_HISTORY : "changed_by"
    USERS ||--o{ NOTIFICATIONS : "receives"
    COMPLAINTS ||--o{ NOTIFICATIONS : "references"
```

Tables implemented in SQLite via SQLAlchemy:
1. **`users`**: `id`, `full_name`, `email`, `roll_number`, `password_hash`, `role`, `department`, `phone`, `is_active`, `created_at`
2. **`complaints`**: `id`, `title`, `description`, `category`, `priority`, `building_name`, `department`, `floor_number`, `room_number`, `exact_location`, `landmark`, `location_type`, `image_path`, `submitted_by`, `assigned_to`, `verification_status`, `complaint_status`, `rejection_reason`, `resolution_remarks`, `created_at`, `updated_at`
3. **`complaint_verification`**: `id`, `complaint_id`, `verified_by`, `decision`, `remarks`, `rejection_reason`, `verified_at`
4. **`complaint_history`**: `id`, `complaint_id`, `changed_by`, `previous_status`, `new_status`, `remarks`, `actor_role`, `changed_at`
5. **`notifications`**: `id`, `user_id`, `complaint_id`, `message`, `is_read`, `created_at`

---

## 9. Data Flow Diagram (DFD — Level 0 & Workflow)

```mermaid
flowchart TD
    S["Student"] -->|"Submit Complaint + Photo"| V["Pending Verification"]
    V -->|"Admin Examines Manually"| D{"Genuine?"}
    D -->|"No"| R["Rejected (Reason Shown to Student)"]
    D -->|"Yes"| VER["Verified"]
    VER -->|"Admin Assigns Staff"| A["Assigned"]
    A -->|"Staff Accepts"| IP["In Progress"]
    IP -->|"Staff Completes & Remarks"| RES["Resolved + Student Notified"]
```

---

## 10. Use Case Summary

- **Student:** Register, Login, View Dashboard, Submit Complaint (with location + photo), Filter Own Complaints, Inspect Verification Remarks/Rejection Reason & History Timeline, Read Notifications.
- **Administrator / HOD:** Login, View Dashboard & Analytics, Examine Pending Complaints, Verify or Reject (with mandatory reason), Assign Verified Complaints to Staff, Adjust Priority, Search/Filter All Complaints, Create/Manage Staff Accounts, View Registered Students.
- **Staff Member:** Login, View Staff Dashboard, Filter Assigned Complaints, Mark Task In Progress, Submit Resolution Remarks to Resolve Complaint, View Notifications.

---

## 11. Module Description

1. **Authentication & Security Module:** JWT generation/validation (`HS256`), `bcrypt` hashing, `require_role()` FastAPI dependency, and `ProtectedRoute` in React.
2. **Complaint Submission & File Upload Module:** Multipart form handler validating extension (`.jpg`, `.jpeg`, `.png`, `.webp`), MIME type, magic file bytes, and 5 MB ceiling before storing in `backend/uploads/`.
3. **Manual Verification Module:** Prevents skipping verification; writes `complaint_verification`, updates `complaints`, logs `complaint_history`, and dispatches `notifications`.
4. **Staff Assignment & Resolution Module:** Blocks assignment of unverified/rejected complaints; enforces `assigned → in_progress → resolved` transitions strictly on the server.
5. **Search, Filter, History & Analytics Module:** Multi-criteria filtering (ID, student name/roll, room, building, department, category, priority, status, date range), vertical audit timeline, and pure CSS/SVG bar & donut charts.

---

## 12. Testing Documentation (Tests 1–14)

| Test | Scenario | Expected Result | Verified |
|---|---|---|---|
| Test 1 | Student registration & login | `201` on register, `200` + JWT on login | ✅ Passed |
| Test 2 | Submit complaint with location & photo | Saved with `pending_verification` & `/uploads/...` path | ✅ Passed |
| Test 3 | Complaint appears in Pending Verification | Visible in `/api/admin/pending-verification` | ✅ Passed |
| Test 4 | Admin inspects student, location, photo | `/api/admin/complaints/{id}` returns full details | ✅ Passed |
| Test 5 | Admin verifies complaint with remarks | Status becomes `verified`, verification record saved | ✅ Passed |
| Test 6 | Admin assigns verified complaint to staff | Status becomes `assigned`, student & staff notified | ✅ Passed |
| Test 7 | Staff logs in and views assigned complaint | Visible in `/api/staff/complaints` | ✅ Passed |
| Test 8 | Staff marks complaint In Progress | Status becomes `in_progress`, history logged | ✅ Passed |
| Test 9 | Staff marks complaint Resolved + remarks | Status becomes `resolved`, remarks saved & notified | ✅ Passed |
| Test 10 | Student views final status & full history | All timeline steps and remarks visible | ✅ Passed |
| Test 11 | Admin rejects complaint with reason | Status becomes `rejected`, reason shown to student | ✅ Passed |
| Test 12 | Student accesses another student's complaint | Blocked with `403 Forbidden` | ✅ Passed |
| Test 13 | Staff accesses/edits another staff's task | Blocked with `403 Forbidden` | ✅ Passed |
| Test 14 | Assign unverified or rejected complaint | Blocked with `409 Conflict` | ✅ Passed |

---

## 13. Advantages, Limitations & Future Scope

- **Advantages:** Simple deployment (no Docker/Redis/cloud needed), strict server-side workflow enforcement, verifiable photo evidence, clean audit trail, and clear role separation.
- **Limitations:** Local disk upload storage is single-server bound; notifications use polling rather than WebSockets/email.
- **Future Scope:** Email/SMS alerts, multi-image attachments, QR code room scanning for instant location pre-fill, and SLA escalation timers.

---

## 14. Conclusion

The **Smart Campus Complaint & Management System** successfully replaces unstructured verbal complaint reporting with an accountable, secure, and transparent digital workflow centered around manual administrator verification and step-by-step resolution tracking.

---

## 15. Viva Questions & Answers

1. **Why is manual verification important instead of letting students assign staff directly?**  
   Manual verification by the Administrator/HOD prevents false, prank, or duplicate complaints from wasting staff time and ensures accurate priority assignment.
2. **How do you prevent a student from spoofing another student's name or roll number on a complaint?**  
   In `POST /api/complaints`, the backend ignores client-supplied identity fields and derives `submitted_by` directly from the verified JWT user (`current_user.id`).
3. **How do you guarantee a rejected or unverified complaint can never be assigned to staff?**  
   `assign_complaint_to_staff()` in `admin_service.py` enforces `complaint.verification_status == "verified"` and `complaint.complaint_status in {"verified", "assigned"}`, returning HTTP `409 Conflict` otherwise.
4. **How are uploaded images validated securely?**  
   Both the frontend preview component and backend `save_complaint_image()` enforce `.jpg/.jpeg/.png/.webp` extensions and a 5 MB limit, and the backend additionally inspects file magic bytes (JPEG/PNG/WEBP headers) before saving under a UUID filename.
5. **Why use SQLite and SQLAlchemy instead of raw SQL strings?**  
   SQLAlchemy provides parameterized queries (preventing SQL injection), declarative schema constraints, clean foreign-key relationships, and easy portability if migrating to PostgreSQL later.
6. **How does React communicate securely with FastAPI?**  
   `apiRequest()` in `src/services/api.js` uses the browser `fetch()` API and attaches `Authorization: Bearer <token>` from `localStorage`, while Vite proxies `/api` and `/uploads` to `http://localhost:8000` during development.
