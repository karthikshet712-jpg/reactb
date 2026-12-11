# HostelHub – Smart Hostel Complaint Management System

HostelHub is a full-stack web application that enables hostel students to report maintenance or facility issues (electrical, plumbing, Wi-Fi, furniture, cleaning, mess, security, and more) and track resolution in real time, while giving wardens/administrators a centralized dashboard to dispatch staff, update status timelines, and monitor analytics.

## Features

- **Role-Based Authentication (JWT + bcryptjs):** Separate portals for Students and Warden/Admin with protected routes and server-side authorization.
- **Student Portal:**
  - Dashboard with ticket counts (`Total`, `Pending`, `In Progress`, `Resolved`) and recent complaints.
  - Raise new complaints with prefilled block/room info, category, priority, and optional image attachment (`multer`).
  - Filter & search personal complaints; edit or delete complaints while still `Pending`.
  - Real-time visual `statusHistory` timeline, warden remarks, assigned staff contact details, and 1–5 star feedback/rating after resolution.
- **Warden / Admin Portal:**
  - Analytics dashboard with summary cards, Chart.js visualizations (by Status and by Category), average resolution time, latest tickets, and open urgent alerts.
  - Full complaint management table with multi-criteria filters (`status`, `category`, `priority`, `block`), search, pagination, staff assignment, and status/remarks modal.
  - Maintenance staff roster management (add, edit, delete, and live availability toggle).

## Tech Stack

- **Frontend:** React 19, Vite, Plain JavaScript, React Router v6, Axios, Chart.js (`react-chartjs-2`), Lucide Icons, Custom CSS3 with CSS Variables
- **Backend:** Node.js, Express.js (CommonJS), Express Validator, Multer, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB with Mongoose ODM
- **Tooling:** `concurrently`, `nodemon`, `dotenv`, `cors`

## Project Structure

```text
hostelhub/
├── client/                  # Vite React frontend
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── components/      # Reusable UI & layout components
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── pages/           # Landing, Auth, Student & Admin pages
│   │   ├── styles/          # variables.css, global.css, components.css
│   │   ├── utils/           # Constants & date formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
├── server/                  # Express REST API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/          # auth, roleCheck, errorHandler, upload
│   ├── models/              # User, Complaint, Staff
│   ├── routes/
│   ├── uploads/
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── .env.example
├── package.json
└── README.md
```

## Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017/hostelhub` (or a MongoDB Atlas URI)

### 1. Environment Variables
Copy the example environment files if they are not already present:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`:**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hostelhub
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**`client/.env`:**
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Seed Sample Data
Populates 1 admin, 3 students, 5 maintenance staff members, and 12 sample complaints:
```bash
npm run seed
```

### 4. Run Development Servers
Starts both the Express backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run backend (nodemon) and frontend (Vite) concurrently |
| `npm run seed` | Reset and seed MongoDB with demo users, staff, and complaints |
| `npm run build` | Build production frontend bundle in `client/dist` |
| `npm run start` | Run production server and Vite preview concurrently |
| `npm run install:all` | Install dependencies across root, server, and client |

## API Summary

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new student account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Get currently authenticated user profile

### Complaints (`/api/complaints`)
- `POST /api/complaints` — Create complaint with optional image upload (Student)
- `GET /api/complaints/mine` — List logged-in student's complaints with filters (Student)
- `GET /api/complaints` — List all complaints with filters, search & pagination (Admin)
- `GET /api/complaints/stats/summary` — Dashboard analytics summary (Admin)
- `GET /api/complaints/:id` — Get single complaint details (Owner or Admin)
- `PUT /api/complaints/:id` — Edit complaint while status is `Pending` (Student)
- `DELETE /api/complaints/:id` — Delete complaint while status is `Pending` (Student)
- `PATCH /api/complaints/:id/assign` — Assign maintenance staff (Admin)
- `PATCH /api/complaints/:id/status` — Update status, remarks, and `statusHistory` (Admin)
- `POST /api/complaints/:id/feedback` — Submit 1–5 rating and feedback when `Resolved` (Student)

### Staff (`/api/staff`) (Admin only)
- `GET /api/staff` — List maintenance staff
- `POST /api/staff` — Add a new staff member
- `PUT /api/staff/:id` — Update staff details or availability
- `DELETE /api/staff/:id` — Delete staff member

## Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Warden / Admin | `admin@hostelhub.com` | `Admin@123` |
| Student 1 | `student1@hostelhub.com` | `Student@123` |
| Student 2 | `student2@hostelhub.com` | `Student@123` |
| Student 3 | `student3@hostelhub.com` | `Student@123` |
