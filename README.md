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

### Frontend
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
App runs at `http://localhost:5173`.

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
