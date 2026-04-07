# CRM Activity Dashboard

A full-stack dashboard for visualizing Close CRM activity data. Built with Python (FastAPI) and React.

---

## Tech Stack

**Backend** — Python 3.11, FastAPI, PostgreSQL, SQLAlchemy, Alembic, JWT auth, Close CRM REST API  
**Frontend** — React 18, Vite, Tailwind CSS, Recharts, React Router  
**Infra** — Docker Compose, Nginx

---

## Features

- **Auth** — Register and log in with JWT-protected routes
- **Close CRM sync** — Pull leads and activities on demand via the Close API
- **Dashboard** — Stat cards, 14-day activity trend chart, lead status breakdown
- **Leads** — Searchable, paginated table with status badges and direct Close links
- **Activities** — Chronological feed filterable by type (call, email, task, note, SMS)

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/crm-dashboard.git
cd crm-dashboard
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```
CLOSE_API_KEY=your-close-api-key
SECRET_KEY=your-secret-key-change-this
```

Get your Close API key from: **Close CRM → Settings → API Keys**

### 3. Run with Docker Compose

```bash
docker compose up --build
```

This starts:
- `db` — PostgreSQL on port 5432
- `backend` — FastAPI on port 8000 (runs Alembic migrations on startup)
- `frontend` — React app served by Nginx on port 3000

Open [http://localhost:3000](http://localhost:3000) and register an account.

### 4. Sync your Close data

After logging in, click **Sync Close CRM** in the sidebar. This pulls all leads and activities into your local database in the background.

---

## Development (without Docker)

**Backend**

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Point to a local Postgres instance in .env, then:
alembic upgrade head
uvicorn app.main:app --reload
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
crm-dashboard/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Settings via pydantic-settings
│   │   ├── db.py                # SQLAlchemy engine + session
│   │   ├── auth/                # JWT utils + dependencies
│   │   ├── models/              # SQLAlchemy models (User, Lead, Activity, SyncLog)
│   │   ├── routers/             # API routes (auth, dashboard, leads, activities, sync)
│   │   └── services/
│   │       └── close_sync.py    # Close CRM API sync logic
│   ├── alembic/                 # DB migrations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client
│   │   ├── context/             # Auth context
│   │   ├── components/          # Layout, StatCard, ActivityChart
│   │   └── pages/               # Login, Dashboard, Leads, Activities
│   └── package.json
├── docker-compose.yml
└── .env.example
```

---

## API Reference

All routes except `/api/auth/login` and `/api/auth/register` require a Bearer token.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/dashboard/stats` | Stat card data |
| GET | `/api/dashboard/activity-trend` | 14-day trend data |
| GET | `/api/dashboard/lead-status-breakdown` | Status counts |
| GET | `/api/leads/` | Paginated leads list |
| GET | `/api/leads/{id}` | Lead detail with recent activities |
| GET | `/api/activities/` | Paginated activity feed |
| POST | `/api/sync/full` | Trigger full CRM sync |
| POST | `/api/sync/leads` | Sync leads only |
| POST | `/api/sync/activities` | Sync activities only |

---

## License

MIT
