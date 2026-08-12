# Study Planner

A full-stack study planner that combines task management, a recurring class/work
schedule, study session time tracking, and progress stats — with dark mode.

## Features

- **Auth** — JWT-based registration/login, passwords hashed with bcrypt
- **Tasks** — create, prioritize, tag to a class/work item, track status
  (pending → in progress → completed), custom color per task
- **Calendar** — recurring weekly classes/work shifts (optionally bounded to a
  date range, e.g. a semester) plus one-off events, shown alongside task due
  dates; click any item for full details (time, location, repeat schedule)
- **Study sessions** — live stopwatch timer or manual time entry, tagged to a
  class/work item
- **Stats** — 7-day study time trend and a breakdown by class/work, plus task
  completion counts
- **Dark mode** — toggle in the navbar, persisted across sessions

## Tech stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Recharts, Axios
- **Backend**: Node.js, Express, MySQL (via `mysql2`)
- **Auth**: JSON Web Tokens, bcrypt

## Project structure
study-planner/
backend/
config/db.js MySQL connection pool
middleware/auth.js JWT verification middleware
routes/ auth, tasks, events, sessions, stats
data.sql fresh-install database schema
server.js Express app entry point
src/
api/axios.js configured HTTP client (attaches JWT, handles 401s)
context/ AuthContext, ThemeContext (React Context for global state)
components/ reusable UI pieces (Navbar, TaskCard, Timer, ColorDot, DetailModal)
pages/ one component per route (Dashboard, Tasks, Calendar, StudySessions, Stats, Login, Register)
utils/ date parsing helpers, tag deduplication

## Getting started

### Prerequisites
- Node.js 18+
- MySQL 8+

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your MySQL credentials and a JWT secret
mysql -u root -p < data.sql
npm run dev
```

### Frontend

```bash
npm install
cp .env.example .env   # set VITE_API_URL to match your backend's port
npm run dev
```

Visit the printed local URL (usually `http://localhost:5173`).

## Environment variables

**`backend/.env`**
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=study_planner
JWT_SECRET=
**`.env`** (project root)
VITE_API_URL=http://localhost:5001/api

## API overview

All routes except `/api/auth/*` require a `Bearer <token>` header.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET/POST/PUT/DELETE | `/api/tasks` | Task CRUD |
| PATCH | `/api/tasks/:id/status`, `/:id/color` | Quick partial updates |
| GET/POST/PUT/DELETE | `/api/events` | Class/work CRUD |
| PATCH | `/api/events/:id/color` | Quick color update |
| GET/POST/DELETE | `/api/sessions` | Study session log |
| GET | `/api/stats/summary` | Aggregated stats for charts |

## Database schema

Four tables: `users`, `events` (classes/work, recurring or one-off),
`tasks`, `study_sessions`. Both `tasks` and `study_sessions` optionally
link to an `events` row via `event_id` for tagging.
