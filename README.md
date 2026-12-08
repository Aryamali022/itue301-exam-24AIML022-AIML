# MediSlot – Clinic Appointment Platform

MediSlot is a web platform for a multi-speciality clinic. Patients book and track appointments, doctors move patients through the visit, and frequently read data (the doctor list) is cached so the API stays fast during the morning rush.

## Tech Stack

| Layer    | Technology                                   |
| -------- | -------------------------------------------- |
| Frontend | React (Vite), React Router, Axios            |
| Backend  | Node.js, Express                             |
| Database | MongoDB with Mongoose                        |

## Project Structure

```
practical_exam/
├── backend/     Express REST API (/api/v1)
├── frontend/    React app (Vite)
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### Backend
```powershell
cd backend
npm install
copy .env.example .env
npm run dev
```
API runs at `http://localhost:5000/api/v1` (health check: `GET /api/v1/health`).

### Seed the database
```powershell
cd backend
npm run seed
```
This resets the `doctors` and `appointments` collections and creates the demo accounts below.

| Seeded doctor     | Specialization | Fee (₹) | Available |
| ----------------- | -------------- | ------- | --------- |
| Dr. Meera Shah    | Cardiology     | 800     | Yes       |
| Dr. Rohan Patel   | Dermatology    | 500     | Yes       |
| Dr. Anjali Desai  | Paediatrics    | 600     | Yes       |
| Dr. Vikram Joshi  | Orthopaedics   | 1000    | **No**    |

Demo login accounts (doctor, admin and patient) are listed in [`backend/seed/seed.js`](backend/seed/seed.js). The doctor and admin roles are set directly in the database by the seed script; the public register endpoint always creates a patient.

### Frontend
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
App runs at `http://localhost:5173`.

## Database Design

Three Mongoose models (`User`, `Doctor`, `Appointment`), all with `{ timestamps: true }`.

| Model       | Key validation |
| ----------- | -------------- |
| User        | `name` required; `email` required, unique, lowercase, email pattern; `password` required, bcrypt-hashed, `select: false`; `phone` must match 10 digits; `role` enum patient \| doctor \| admin (default patient) |
| Doctor      | `name`, `specialization` required; `consultationFee` required, min 100, max 5000; `isAvailable` default true |
| Appointment | `appointmentNo` required, unique; `patientId` → User, `doctorId` → Doctor (both required); `date` required, stored at midnight UTC; `timeSlot` enum of the 8 slots (09:00–12:30); `visitType` enum in-person \| video (default in-person); `fee` min 0; `status` enum booked \| checked-in \| in-consultation \| completed \| cancelled (default booked) |

Indexes on `Appointment`:
- `{ doctorId: 1, date: 1, timeSlot: 1 }`: fast slot-clash check when booking
- `{ patientId: 1, date: -1 }`: fast "my appointments" list, newest first

## API Overview

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint          | Access    | Purpose |
| ------ | ----------------- | --------- | ------- |
| POST   | `/auth/register`  | Public    | Register a patient (password hashed with bcrypt, role always `patient`) |
| POST   | `/auth/login`     | Public    | Verify password, return a JWT containing `id` and `role` (expires in 1h) |
| GET    | `/auth/me`        | Logged in | Return the profile for the current token |

### Middleware pipeline

```
request → requestLogger → cors → express.json → route
                                                  ├─ authGuard        (protected routes: verifies Bearer JWT → req.user = { id, role })
                                                  ├─ authorize(role)  (role-restricted routes: 403 if role not allowed)
                                                  └─ controller
        → notFound (404 for unknown routes) → errorHandler (registered last)
```

| Middleware      | File                          | Behaviour |
| --------------- | ----------------------------- | --------- |
| requestLogger   | `middleware/requestLogger.js` | Global. Logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')` |
| authGuard       | `middleware/authGuard.js`     | 401 if the token is missing, invalid or expired |
| authorize       | `middleware/authorize.js`     | `authorize(...roles)`: 403 if `req.user.role` is not allowed |
| notFound        | `middleware/notFound.js`      | 404 `{ success:false, message }` for unknown routes |
| errorHandler    | `middleware/errorHandler.js`  | Structured JSON, no stack trace. Maps `ValidationError` → 400 (with `errors` list), `CastError` → 400, duplicate key `11000` → 409, bad JSON → 400, anything else → 500 |

The password hash is never returned: the field has `select: false` and responses only include `id, name, email, phone, role`.

## Environment Variables

**backend/.env**

| Key            | Example                                  |
| -------------- | ---------------------------------------- |
| PORT           | 5000                                     |
| MONGO_URI      | mongodb://127.0.0.1:27017/medislot       |
| JWT_SECRET     | a long random string                     |
| JWT_EXPIRES_IN | 1h                                       |
| CLIENT_URL     | http://localhost:5173                    |

**frontend/.env**

| Key          | Example                          |
| ------------ | -------------------------------- |
| VITE_API_URL | http://localhost:5000/api/v1     |
