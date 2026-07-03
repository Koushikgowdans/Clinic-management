# Clinic Management Dashboard

A full-stack MVP: a React (Vite + Tailwind) frontend and a Python (FastAPI) backend
with a SQLite database, three user roles (patient, doctor, clinic staff/admin),
double-booking prevention, and real-time, per-user notifications over WebSockets.

```
clinic-dashboard/
├── backend/     FastAPI app, SQLite database (SQLAlchemy), JWT auth, WebSocket notifications
└── frontend/    React app (Vite), Tailwind CSS, Context API, custom hooks, Recharts
```

## 1. Run the backend (Python / FastAPI)

Requires Python 3.10+.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is now at `http://localhost:8000` (interactive docs at `/docs`).

**Demo logins:**

| Role | Email | Password |
|---|---|---|
| Admin | `admin@clinic.com` | `admin123` |
| Doctor | `doctor@clinic.com` | `doctor123` |
| Patient | `patient@clinic.com` | `patient123` |

...or create your own account from the app's sign-up page (choose Patient,
Doctor, or Clinic staff).

Data is stored in a SQLite file (`backend/clinic.db`), created automatically on
first run and seeded with the demo accounts above plus sample doctors,
patients, and appointments. It persists across restarts — delete `clinic.db`
if you want to reset to a clean, reseeded database.

## Roles at a glance

- **Patient** — signs up with name, email, phone, age, and gender; can book,
  reschedule, and cancel *only their own* appointments; sees a personal
  notification feed (booking confirmations, reschedules, completions) instead
  of the full dashboard.
- **Doctor** — signs up with a specialty; sees only appointments assigned to
  them; can mark an appointment **Completed** or **Cancelled** but can't
  create, reschedule, or touch anyone else's appointments; gets a dashboard
  scoped to their own schedule.
- **Staff / Admin** — full access: manage patients, book/reschedule/cancel/
  delete any appointment, see the clinic-wide dashboard.

**Double-booking is prevented server-side**: the API rejects a booking or
reschedule with a 409 error if the chosen doctor already has a non-cancelled
appointment at that exact date and time, regardless of which patient is
requesting it.

**Notifications are targeted, not broadcast**: booking an appointment sends a
confirmation to that patient, an alert to that doctor, and a general notice to
staff/admin — each delivered only to the relevant logged-in user(s) over the
WebSocket. (This is in-app, real-time delivery; true SMS-to-phone-number
notifications would need a provider like Twilio wired into
`add_notification()` in `app/crud.py`.)

## 2. Run the frontend (React)

Requires Node.js 18+.

```bash
cd frontend
npm install
cp .env.example .env    # points VITE_API_URL at your backend
npm run dev
```

Open `http://localhost:5173`. Log in with the demo credentials above.

## 3. What's implemented

**Auth** — Login and sign-up forms with validation, JWT stored client-side,
protected routes via `ProtectedRoute`, `AuthContext` for global user state,
logout. New accounts are created with the `staff` role; the seeded
`admin@clinic.com` account has the `admin` role.

**Dashboard** — Stat cards (patients / doctors / today's appointments), a bar chart
of appointments by date and a pie chart of appointment status, all sourced from
`GET /api/stats`.

**Patients** — List, debounced search (by name/phone), filter by gender and age
band, add/edit/delete with client-side validation, all wired to
`GET/POST/PUT/DELETE /api/patients`.

**Appointments** — Book, reschedule, cancel, with status badges (Scheduled /
Completed / Cancelled) and native date/time controlled inputs.

**Real-time notifications** — The backend broadcasts over a WebSocket
(`/ws/notifications`) whenever an appointment is booked, rescheduled, or
cancelled. The frontend's `NotificationContext` keeps a persistent connection
(with auto-reconnect), and toasts + a notification bell show new events live —
open two browser tabs and book an appointment in one to see it appear in the
other instantly.

**Global state** — `AuthContext` (user), `ThemeContext` (dark/light, persisted via
`useLocalStorage`), `NotificationContext` (live notifications + toasts).

**Custom hooks** — `useFetch` (GET requests with loading/error state),
`useDebounce` (search input), `useLocalStorage` (theme persistence).

**Performance** — `StatCard` and `StatusBadge` are `React.memo`'d, search is
debounced, and the Patients/Appointments/Dashboard pages are lazy-loaded with
`React.lazy` + `Suspense`.

**Error handling** — A top-level `ErrorBoundary`, per-page error states with
retry buttons, a centralized Axios interceptor that normalizes API errors and
handles 401s, and form-level validation on every form.

**UI** — Mobile-responsive layout with a collapsible sidebar, dark/light theme
toggle, and a small custom design system (teal/amber palette, Fraunces +
Inter type pairing) built with Tailwind CSS.

## 4. API reference (quick)

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create an account (role: patient/doctor/staff), returns JWT + user |
| POST | `/api/auth/login` | Log in, returns JWT + user |
| GET | `/api/auth/me` | Current user |
| GET | `/api/patients/me` | The logged-in patient's own profile |
| GET | `/api/patients` | List (admin/staff only; supports `search`, `gender`, `min_age`, `max_age`) |
| POST | `/api/patients` | Create patient (admin/staff only) |
| PUT | `/api/patients/{id}` | Update patient (admin/staff only) |
| DELETE | `/api/patients/{id}` | Delete patient (admin/staff only) |
| GET | `/api/doctors/me` | The logged-in doctor's own profile |
| GET | `/api/doctors` | List doctors (any authenticated user) |
| GET | `/api/appointments` | List — scoped to "my own" for patient/doctor, all for admin/staff |
| POST | `/api/appointments` | Book (patient books self; staff books for anyone; 409 on double-booking) |
| PUT | `/api/appointments/{id}` | Reschedule / update status (permissions vary by role; broadcasts a notification) |
| DELETE | `/api/appointments/{id}` | Delete appointment (admin/staff only; broadcasts a notification) |
| GET | `/api/stats` | Dashboard stats + chart data (not available to patients; scoped for doctors) |
| GET | `/api/notifications` | Notification history (scoped to the caller) |
| WS | `/ws/notifications?token=...` | Live, per-user notification stream |

## 5. Notes for going to production

- Swap SQLite for Postgres/MySQL when you need concurrent multi-user writes —
  just change `SQLALCHEMY_DATABASE_URL` in `app/database.py` and add a driver
  (e.g. `psycopg2-binary`); the SQLAlchemy models don't need to change.
- Move `SECRET_KEY` in `app/auth.py` into an environment variable.
- Tighten CORS (`allow_origins`) in `app/main.py` to your actual frontend domain.
- Add refresh tokens / shorter-lived access tokens if needed.
- Consider requiring an invite code or admin approval for signup, since it's
  currently open to anyone who can reach the API.
