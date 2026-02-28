# 💼 JobPortal - Mini Job Portal System

A full-stack job portal connecting candidates and recruiters, built with **React**, **Express**, and **MongoDB**.

## 🏗️ Architecture

```
Client (React + Vite) → Express API → MongoDB
                                    → Local file storage (resumes)
```

## ✨ Features

### 👤 Candidate Module
- Register / Login with JWT
- Edit profile & skills
- Upload resume (PDF only, 5MB max)
- Search & filter jobs (keyword, location, type)
- Apply for jobs with automatic skill match score
- Track application status

### 🏢 Recruiter Module
- Register / Login
- Company profile management
- Post / Edit / Delete jobs
- View applicants ranked by match score
- Shortlist or reject candidates

### ⚙️ Admin Module
- Dashboard with platform statistics
- View & manage all users
- View & delete inappropriate jobs
- Application status breakdown

### 🔍 Smart Features
- **AI-based keyword matching** — auto-calculates match % between candidate skills and job requirements
- **JWT authentication** with role-based access control
- **Password hashing** with bcrypt
- **Pagination** on job listings
- **Text search** with MongoDB text indexes
- **Job filters** — location, salary, job type

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router 6 |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Upload | Multer (PDF only) |
| Styling | Vanilla CSS (dark theme) |

## 📦 Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### Backend
```bash
cd server
npm install
npm start
```
Server runs on `http://localhost:5000`

### Frontend
```bash
cd client
npm install
npm run dev
```
App runs on `http://localhost:5173`

### Default Admin Login
```
Email: admin@jobportal.com
Password: admin123
```

## 🗃️ Database Schema

### Users
| Field | Type | Description |
|-------|------|-------------|
| name | String | Full name |
| email | String | Unique email |
| password | String | Hashed password |
| role | Enum | candidate / recruiter / admin |
| skills | [String] | Candidate skills |
| resume | String | Resume filename |
| company | String | Recruiter's company |

### Jobs
| Field | Type | Description |
|-------|------|-------------|
| title | String | Job title |
| description | String | Full description |
| location | String | Job location |
| salary | String | Salary range |
| skills | [String] | Required skills |
| recruiter | ObjectId | Reference to User |

### Applications
| Field | Type | Description |
|-------|------|-------------|
| job | ObjectId | Reference to Job |
| candidate | ObjectId | Reference to User |
| status | Enum | applied / shortlisted / rejected |
| matchScore | Number | AI match percentage |

## 🔑 API Endpoints

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user
- `PUT /api/auth/profile` — Update profile
- `POST /api/auth/upload-resume` — Upload resume

### Jobs
- `GET /api/jobs` — List (search, filter, paginate)
- `GET /api/jobs/:id` — Details
- `POST /api/jobs` — Create (recruiter)
- `PUT /api/jobs/:id` — Update (owner)
- `DELETE /api/jobs/:id` — Delete (owner/admin)

### Applications
- `POST /api/applications/:jobId` — Apply
- `GET /api/applications/mine` — My applications
- `GET /api/applications/job/:jobId` — Job applicants
- `PUT /api/applications/:id/status` — Update status

### Admin
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — All users
- `GET /api/admin/jobs` — All jobs
- `DELETE /api/admin/jobs/:id` — Delete job

## 💻 Pages

| Page | Route | Access |
|------|-------|--------|
| Home | `/` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| Job Listing | `/jobs` | Public |
| Job Detail | `/jobs/:id` | Public |
| Candidate Dashboard | `/candidate/dashboard` | Candidate |
| Recruiter Dashboard | `/recruiter/dashboard` | Recruiter |
| Admin Dashboard | `/admin/dashboard` | Admin |
