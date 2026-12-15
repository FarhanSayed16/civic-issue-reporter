# Render deploy + Flutter live/local API

## Why Render crashed

```
ModuleNotFoundError: No module named 'psycopg'
```

SQLAlchemy 2.1+ treats `postgresql://` as **psycopg v3**. This project installs **psycopg2-binary**.  
`app/core/db.py` now rewrites URLs to `postgresql+psycopg2://`.

Also pin **Python 3.12.8** (not 3.14):

- `civic_issue_backend/runtime.txt`
- `civic_issue_backend/.python-version`
- `render.yaml` → `PYTHON_VERSION=3.12.8`

## Redeploy checklist (Render)

1. **Commit & push** these fixes to `main`.
2. In Render → Environment, set:
   - `PYTHON_VERSION` = `3.12.8`
   - `DATABASE_URL` = your Supabase pooler URL (`postgresql://...` is fine; app rewrites driver)
   - `SECRET_KEY`, `ENCRYPTION_KEY`
   - `STORAGE_PROVIDER=cloudinary` + Cloudinary keys
   - `CORS_ORIGINS` = your Vercel origin(s) + `http://localhost:5173`
   - `API_PUBLIC_URL` = `https://YOUR-SERVICE.onrender.com` (no trailing slash)
3. **Manual Deploy** / clear build cache if it still picks Python 3.14.
4. Open `https://YOUR-SERVICE.onrender.com/health` → expect `"status":"ok"` and `"db":"ok"`.
5. Optional once: run seed against prod DB from your laptop with `DATABASE_URL` pointing at Supabase.

## Flutter — live vs local

Default API (in `api_config.dart`):

```text
https://swachhcity-api.onrender.com
```

Change the `defaultValue` if your Render hostname differs.

### Live (production API)

```bash
cd frontend/apps/mobile
flutter run
# or
flutter run --dart-define=API_BASE_URL=https://YOUR-SERVICE.onrender.com
```

### Local backend (API must be running on :8585)

```bash
# Android emulator
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8585

# Physical phone (same Wi‑Fi) — use your PC LAN IP
flutter run --dart-define=API_BASE_URL=http://192.168.x.x:8585

# USB
adb reverse tcp:8585 tcp:8585
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:8585
```

Cleartext HTTP for local is enabled in `AndroidManifest.xml`.

## Vercel web

Set build env:

```text
VITE_API_URL=https://YOUR-SERVICE.onrender.com
```

Root directory: `frontend/apps/web`.
