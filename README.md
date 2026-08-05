# SwachhCity

**National-level environmental & waste monitoring platform**

Citizens report waste, pollution, and environmental issues with photos and location. Authorities monitor hotspots, assign work, and track cleanup from reported → in progress → resolved — on a modern web dashboard, with Flutter mobile apps in progress.

**Engineered by Farhan Sayed** · Team: Manas Sawant, Simran Singh, Om Parab  
**All rights reserved with Farhan Sayed**

![Python](https://img.shields.io/badge/Python-3.12-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-green.svg)
![React](https://img.shields.io/badge/React-Vite-blue.svg)
![Flutter](https://img.shields.io/badge/Flutter-mobile-blue.svg)
![Postgres](https://img.shields.io/badge/PostgreSQL-Supabase-336791.svg)

---

## Overview

SwachhCity connects neighbours who spot environmental problems with the municipal and pollution-control teams who clean them up.

| For citizens | For authorities |
| --- | --- |
| Photo + GPS reporting | Department queues & assignment |
| My reports & status trail | Status & priority workflows |
| Hotspot map awareness | City dashboard KPIs |
| Simple phone login | Live feed, filters, maps |
| Upvotes & notifications | Issue chat for field clarity |

Optional AI tooling (YOLO-based detection, text category hints) is available for self-hosted setups with GPU/model packs — not required for the default free-tier API deploy.

### Product screenshots

Screenshots live under `images/` (source) and are also served by the web app from `frontend/apps/web/public/product/`.

| Web | Mobile |
| --- | --- |
| <img src="images/web/1.png" alt="City environmental dashboard" width="500"/> | <img src="images/mobile/1.jpg" alt="Sign-in & citizen feed" width="230"/> |
| <img src="images/web/2.png" alt="Hotspots map + live reports" width="500"/> | <img src="images/mobile/2.jpg" alt="Report map" width="230"/> |
| <img src="images/web/3.png" alt="Assigned reports queue" width="500"/> | <img src="images/mobile/3.jpg" alt="Report details" width="230"/> |
| | <img src="images/mobile/4.jpg" alt="Home feed" width="230"/> |
| | <img src="images/mobile/5.jpg" alt="Profile and tracking" width="230"/> |

Open the marketing site at `/` after starting the web app to see them on the landing page.

---

## Team & credits

| Role | Name |
| --- | --- |
| **Lead Engineer** | **Farhan Sayed** |
| AI/ML Engine Lead | Manas Sawant |
| System Architect, Research and Frontend Planning | Simran Singh |
| UI/UX Designer and Tester | Om Parab |

Farhan Sayed conceived the project and led primary engineering (architecture, backend, web platform, product direction). Manas, Simran, and Om contributed as teammates across development and delivery.

**National-level project.** Engineered by Farhan Sayed. **All rights reserved with Farhan Sayed.**

---

## Repository structure

```
civic-issue-reporter/
├── civic_issue_backend/     # FastAPI API, SQLAlchemy, auth, issues, analytics
├── frontend/
│   └── apps/
│       ├── web/             # React + Vite dashboard + landing page
│       └── mobile/          # Flutter mobile app
├── images/                  # Product screenshots (web + mobile)
│   ├── web/
│   └── mobile/
├── docs/                    # Planning, setup, status notes
├── Model_training/          # Optional YOLO training artifacts
└── README.md
```

---

## Tech stack

### Backend (`civic_issue_backend/`)

- **FastAPI** + SQLAlchemy  
- **PostgreSQL** (production / Supabase) or SQLite for light local use  
- JWT auth, bcrypt, schema isolation for multi-project hosting  
- Cloudinary (or compatible) object storage for issue photos  
- WebSockets for real-time notifications / chat  
- Optional AI: install `requirements-ai.txt` (heavier; not on lean free-tier deploy)

### Web (`frontend/apps/web/`)

- React + Vite + Redux Toolkit  
- Tailwind CSS + Radix-inspired UI  
- Leaflet maps  
- Public landing at `/`; app routes under authenticated layouts  
- Env-driven API base (`VITE_API_URL`)

### Mobile (`frontend/apps/mobile/`)

- Flutter (Dart)  
- Camera, GPS, API client aligned with backend  

---

## Prerequisites

- Python **3.11+** (3.12 recommended)  
- Node.js **18+**  
- PostgreSQL URL for production (optional SQLite/local for experiments)  
- Flutter **3.6+** only if you run the mobile app  

---

## Quick start (local)

### 1. Backend

```bash
cd civic_issue_backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt
```

Create `civic_issue_backend/.env` (never commit this file) with at least:

```env
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:5432/DB?options=-csearch_path%3Dswachhcity
SECRET_KEY=use-a-long-random-string-unique-to-swachhcity
DEMO_MODE=false
CORS_ORIGINS=http://localhost:5173
# Cloudinary (recommended for uploads)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Then:

```bash
# From civic_issue_backend with PYTHONPATH set to this folder
# Windows PowerShell example:
$env:PYTHONPATH = (Get-Location).Path
uvicorn app.main:app --host 0.0.0.0 --port 8585 --reload
```

- API: `http://localhost:8585`  
- OpenAPI: `http://localhost:8585/docs`  
- Health: `http://localhost:8585/health`

### 2. Seed demo data (optional)

```bash
cd civic_issue_backend
python seed_all.py
```

See also `civic_issue_backend/DEMO_CREDENTIALS.md` when present.

| Role | Phone | Password |
| --- | --- | --- |
| Admin | `9876543210` | `admin123` |
| Citizen | `9876543215` | `password123` |

Additional seed phones exist in the seed script (admins `9876543211`–`14`, citizens `3216`–`19`).

### 3. Web frontend

```bash
cd frontend/apps/web
npm install
```

Create `frontend/apps/web/.env.local`:

```env
VITE_API_URL=http://localhost:8585
```

```bash
npm run dev
```

- App + landing: `http://localhost:5173`  
- Landing: `/` · Login: `/login` · Signup: `/signup`

### 4. Mobile (optional)

```bash
cd frontend/apps/mobile
flutter pub get
flutter run
```

Point the mobile API base at your backend host (LAN IP / emulator loopback as appropriate).

---

## Free-tier style deploy (summary)

Designed so credentials and stack can be free-tier friendly:

| Piece | Typical host |
| --- | --- |
| API | Render (or similar) — `Procfile` / `render.yaml` in backend |
| Web | Vercel — `frontend/apps/web` + `vercel.json` |
| DB | Supabase Postgres (`swachhcity` schema isolation) |
| Images | Cloudinary folder `swachhcity/` |

Set production env vars on each host:

- Backend: `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS` (include your Vercel origin), storage keys, `DEMO_MODE=false`  
- Frontend: `VITE_API_URL=https://your-api.example.com`  

Detailed plan notes: [docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md](./docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md)

---

## Core features

### Citizens

- Register / login with phone  
- Create environmental reports with photo + map pin  
- Browse locality / urgency-style feeds (mobile)  
- Track personal reports and status updates  
- Upvote and receive notifications  

### Authorities / admin

- City environmental dashboard (KPIs: reported / in progress / resolved)  
- Hotspot map + filters by status and category  
- Assigned reports queue (start work, spam, chat, details)  
- Department-oriented workflows  

### Platform

- JWT-secured API  
- Upload pipeline for issue imagery  
- Analytics endpoints for ops insights  
- Marketing landing page with product proof and team credits  

---

## Environment variables (reference)

### Backend (high level)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy URL (prefer Postgres + schema) |
| `SECRET_KEY` | JWT signing — unique per project |
| `CORS_ORIGINS` | Comma-separated allowed web origins |
| `DEMO_MODE` | Keep `false` for real deployments |
| `CLOUDINARY_*` | Media storage |

### Web

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend origin (no trailing slash issues handled in helpers) |
| `VITE_MOBILE_COMING_SOON` | Optional; store buttons on landing |
| `VITE_ANDROID_DOWNLOAD_URL` / `VITE_IOS_DOWNLOAD_URL` | Optional store links |

Do **not** commit `.env` or `.env.local`. Prefer project-specific secrets (not shared with other apps).

---

## Documentation

| Doc | Description |
| --- | --- |
| [docs/README.md](./docs/README.md) | Documentation index |
| [docs/setup/QUICK_START.md](./docs/setup/QUICK_START.md) | Short setup path |
| [docs/setup/COMPLETE_SETUP_GUIDE.md](./docs/setup/COMPLETE_SETUP_GUIDE.md) | Extended setup |
| [docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md](./docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md) | Free-tier deploy plan |
| [docs/planning/LANDING_PAGE_PLAN.md](./docs/planning/LANDING_PAGE_PLAN.md) | Landing page design plan |
| `http://localhost:8585/docs` | Interactive API (when running) |

---

## Security notes

- Hash passwords (bcrypt); JWT for sessions  
- Encrypt sensitive fields where the app design requires it  
- CORS limited to known origins  
- Separate JWT secret and DB schema from any other product on the same cloud account  
- Never ship production secrets in the repository  

---

## License & rights

**All rights reserved with Farhan Sayed.**

This repository is a national-level project artifact. Unauthorized commercial use, rebrand, or redistribution without permission of the rights holder is not allowed. Contact the project lead for collaboration or licensing questions.

**Engineered by Farhan Sayed.**  
Team contributors: Manas Sawant, Simran Singh, Om Parab.

---

## Support

1. Check [docs/fixes/](./docs/fixes/) for known issues  
2. Confirm API `/health` and OpenAPI `/docs`  
3. Verify `VITE_API_URL` and `CORS_ORIGINS` match your hosts  
4. For seed logins, re-run `seed_all.py` after a clean database  

---

**SwachhCity** — Report waste. Track cleanup. Protect your city.  
© Farhan Sayed · All rights reserved
