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
| GET    | `/doctors`        | Public    | List doctors with fees |
| PATCH  | `/doctors/:id`    | Doctor    | Toggle `isAvailable` (or set it with `{ "isAvailable": true/false }`) |
| POST   | `/appointments`   | Patient   | Book an appointment |
| GET    | `/appointments/my` | Patient  | List the logged-in patient's appointments, newest first |
| PATCH  | `/appointments/:id/cancel` | Owner only | Cancel own appointment (403 if not the owner) |
| PATCH  | `/appointments/:id/status` | Doctor | Move appointment to the next status |

### Booking rules (`POST /appointments`)

Body: `{ "doctorId": "<id>", "date": "YYYY-MM-DD", "timeSlot": "09:00", "visitType": "video" }`

1. `validateAppointment` returns **400** before any database call if `doctorId` is not a valid ObjectId, the date is invalid or in the past, the slot is not one of `09:00 … 12:30`, or `visitType` is not `in-person`/`video`.
2. **400** if the doctor does not exist or `isAvailable` is false.
3. **409** if the doctor already has a non-cancelled appointment on that date and slot.
4. The fee is computed on the server (any `fee` sent by the client is ignored): `consultationFee`, or `Math.round(consultationFee × 0.8)` for video. ₹500 → ₹400, ₹800 → ₹640.
5. `appointmentNo` = `MS` + timestamp + 3 random digits; the appointment is saved and returned with **201**.

### Status and cancellation rules
- **Cancel** is allowed only while the status is `booked` (otherwise 400). A cancelled slot can be booked again by another patient.
- **Status** moves forward one step only: `booked → checked-in → in-consultation → completed`. Backward or skipped moves, and changes to a completed or cancelled appointment, return 400. Send `{ "status": "<next status>" }`, or an empty body to advance one step.

### Status codes used
| Code | When |
| ---- | ---- |
| 200 | Successful read or update |
| 201 | Patient registered, appointment booked |
| 400 | Validation failure, invalid id (CastError), unavailable doctor, bad cancel or status move |
| 401 | Missing, invalid or expired token; wrong login |
| 403 | Wrong role, or cancelling someone else's appointment |
| 404 | Unknown route, appointment or doctor not found |
| 409 | Email already registered, slot already booked |
| 500 | Unexpected server error (generic message, details only in the server log) |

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

## Caching and Background Events

### In-memory cache (node-cache)
- `utils/cache.js` holds one shared `NodeCache` with a **60-second TTL**.
- `GET /doctors` first looks in the cache: found → `X-Cache: HIT`; not found → query MongoDB, store the result, `X-Cache: MISS`.
- `PATCH /doctors/:id` deletes the cached key after saving, so the next `GET /doctors` is a **MISS** and shows the updated availability.

### Event-driven reminder (EventEmitter)
- `events/appointmentEvents.js`: a custom class extending Node's `EventEmitter`; one shared instance is exported. It has an `error` listener and `captureRejections: true`, so a failing listener cannot crash the server.
- `listeners/reminderListener.js`: registered once at startup in `server.js`. It handles `appointment-booked` by simulating a 2-second SMS, logging `[REMINDER] start` and `[REMINDER] done` with timestamps. Errors are caught and logged as `[REMINDER] failed`.
- `POST /appointments` emits `appointment-booked` with `appointmentNo`, doctor name, date and time slot after saving, then sends **201** without waiting for the reminder.

Set `SIMULATE_REMINDER_FAILURE=true` in `backend/.env` to see a failure being caught while the API keeps responding.

## Environment Variables

**backend/.env**

| Key            | Example                                  |
| -------------- | ---------------------------------------- |
| PORT           | 5000                                     |
| MONGO_URI      | mongodb://127.0.0.1:27017/medislot       |
| JWT_SECRET     | a long random string                     |
| JWT_EXPIRES_IN | 1h                                       |
| CLIENT_URL     | http://localhost:5173                    |
| SIMULATE_REMINDER_FAILURE | false (set true to demo error handling) |

**frontend/.env**

| Key          | Example                          |
| ------------ | -------------------------------- |
| VITE_API_URL | http://localhost:5000/api/v1     |
