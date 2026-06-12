# AttendPro — Project Prompt

Use this prompt to recreate or extend the Employee Attendance System.

---

## Prompt

Build a professional **Employee Attendance System** web application with the following specifications:

### Frontend
- **Framework:** React 18 with Vite
- **Routing:** React Router v6
- **Styling:** Custom CSS (no UI library) — professional, modern, corporate design
- **Fonts:** Google Fonts — **Inter** (body text) and **Poppins** (headings, stats)
- **Color palette:**
  - Primary navy: `#222e50`
  - Accent gold: `#fccb06`
  - Background mint: `#edf7f6`
  - White cards on mint background, navy sidebar with gold active nav state

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database driver:** mysql2 (connection pool)
- **Environment:** dotenv for configuration
- **CORS enabled** for frontend dev server

### Database
- **Engine:** MySQL
- **Database name:** `attend`
- **Password:** `123456`
- **User:** `root`
- **Tables:**
  1. `employees` — id, employee_code, full_name, email, department, position, phone, status (active/inactive), timestamps
  2. `attendance` — id, employee_id (FK), date, check_in, check_out, status (present/late/absent/half_day), notes, timestamps
  - Unique constraint on (employee_id, date)
- Include 5 sample employees on schema init

### Pages & Features

1. **Dashboard**
   - Stat cards: total employees, present today, late today, absent today, checked out
   - Table of today's attendance with employee name, department, check-in/out times, status badges

2. **Mark Attendance**
   - Employee dropdown selector
   - Check In / Check Out buttons with disabled states when already done
   - Show today's check-in/out times and status for selected employee
   - Late detection: arrivals after 9:15 AM marked as "late"
   - Quick guide panel with office hours info

3. **Employees**
   - Searchable table of all employees
   - Add / Edit modal form (employee code, name, email, department, position, phone, status)
   - Delete with confirmation
   - Avatar initials, status badges

4. **Reports**
   - Filter attendance by specific date or view all records
   - Full table: employee, date, check-in, check-out, department, status

### UI/UX Requirements
- Fixed sidebar navigation with brand logo "AttendPro"
- Sticky top header with live clock
- Toast notifications for success/error actions
- Loading spinners and empty states
- Responsive layout (mobile-friendly)
- Smooth hover transitions, card shadows, rounded corners
- Status badges color-coded: green (present/active), orange (late), red (absent)

### API Endpoints
- `GET /api/health`
- CRUD `/api/employees`
- `GET /api/attendance/stats`
- `GET /api/attendance/today`
- `POST /api/attendance/check-in` — body: `{ employee_id }`
- `POST /api/attendance/check-out` — body: `{ employee_id }`
- `GET /api/attendance?date=YYYY-MM-DD`
- `GET /api/attendance/employee/:id/today`

### Ports
- Backend: `5000`
- Frontend: `3000` (Vite dev server with proxy to backend)

### Deliverables
- Complete source code for backend and frontend
- SQL schema file with sample data
- README with setup instructions
- `.env` file for database credentials

---

## Extension Ideas

- User authentication (admin vs employee roles)
- Monthly attendance summary PDF export
- Email notifications for late arrivals
- Leave management module
- Biometric / QR code check-in integration
- Dark mode toggle
