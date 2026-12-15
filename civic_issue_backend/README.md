# SwachhCity API (FastAPI)

Backend for the SwachhCity environmental reporting platform.

## Stack

- FastAPI + SQLAlchemy
- PostgreSQL (production / Supabase) or SQLite for light local experiments
- JWT auth + optional AES-GCM login payloads
- Storage: `local` (dev) or `cloudinary` (recommended for deploy)
- WebSockets for notifications / chat

The **React web app** lives in `../frontend/apps/web` (Vite on port 5173). Do not expect a full product UI at `/frontend` on the API host.

## Quick start

```bash
cd civic_issue_backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Copy `.env.sample` → `.env` and set at least:

- `DATABASE_URL`
- `SECRET_KEY`
- `API_PUBLIC_URL=http://localhost:8585`
- `CORS_ORIGINS=http://localhost:5173`
- `STORAGE_PROVIDER=local` (or `cloudinary` + keys)

```bash
# Windows PowerShell
$env:PYTHONPATH = (Get-Location).Path
python init_db.py                 # create tables (no wipe)
python seed_all.py --force        # optional demo users + issues
uvicorn app.main:app --host 0.0.0.0 --port 8585 --reload
```

Or: `python start.py` (starts uvicorn; does **not** force-reseed).

- API: http://localhost:8585  
- Docs: http://localhost:8585/docs  
- Health: http://localhost:8585/health  

## Demo credentials (after seed)

| Role | Phone | Password |
|------|-------|----------|
| Admin | `9876543210` | `admin123` |
| Citizen | `9876543215` | `password123` |

See `DEMO_CREDENTIALS.md`.

## Notes

- Redis / Celery appear in some older docs — **not used** by app code today.
- Free-tier deploy: see `../docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md`, `render.yaml`, `Procfile`.
- Optional AI: `requirements-ai.txt` (heavy); keep `DEMO_MODE` / lean requirements for free hosts.
