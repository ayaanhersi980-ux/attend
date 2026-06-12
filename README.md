# AttendPro — Employee Attendance System

A professional full-stack web application for managing employee attendance, built with **React**, **Node.js/Express**, and **MySQL**.

## Features

- **Dashboard** — Real-time stats: present, late, absent, checked out
- **Mark Attendance** — Employee check-in / check-out with late detection (after 9:15 AM)
- **Employee Management** — Add, edit, delete, and search employees
- **Reports** — Filter attendance records by date or view all

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, React Router, Vite, CSS   |
| Backend  | Node.js, Express                    |
| Database | MySQL (database: `attend`)          |

## Design

- **Colors:** `#222e50` (navy), `#fccb06` (gold), `#edf7f6` (mint)
- **Fonts:** Inter (body), Poppins (headings)

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

### 1. Create the database

```bash
mysql -u root -p123456 < backend/database/schema.sql
```

Or open MySQL and run the SQL file manually.

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

Server runs at **http://localhost:5000**

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**

## Database Configuration

Edit `backend/.env` if needed:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=123456
DB_NAME=attend
PORT=5000
```

## API Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | `/api/health`                     | Health check             |
| GET    | `/api/employees`                  | List all employees       |
| POST   | `/api/employees`                  | Create employee          |
| PUT    | `/api/employees/:id`              | Update employee          |
| DELETE | `/api/employees/:id`              | Delete employee          |
| GET    | `/api/attendance/stats`           | Dashboard statistics     |
| GET    | `/api/attendance/today`           | Today's attendance       |
| POST   | `/api/attendance/check-in`        | Check in                 |
| POST   | `/api/attendance/check-out`       | Check out                |
| GET    | `/api/attendance?date=YYYY-MM-DD` | Filter by date           |

## Project Structure

```
ATTENDANCE/
├── backend/
│   ├── config/db.js
│   ├── controllers/attendanceController.js
│   ├── database/schema.sql
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/api.js
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── index.html
├── PROMPT.md
└── README.md
```
