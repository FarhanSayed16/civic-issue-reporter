# Free-Tier Production Deployment Plan

**Project:** SwachhCity (Environmental & Waste Monitoring Platform)  
**Goal:** Deploy a real, usable product on free tiers now, without locking out future scaling  
**Status:** In execution — Batches 1–4 applied in code; Batch 5 (live host wire) next  
**Last Updated:** 2026-08-03  

### Active isolation rules (shared Supabase / Cloudinary account)
| Resource | Value | Purpose |
|----------|--------|---------|
| Postgres schema | `swachhcity` | Tables never overlap `billpush` |
| Cloudinary folder | `swachhcity` | Media namespace per product |
| SECRET_KEY | dedicated SwachhCity value | JWT not shared with other apps |
| DEMO_MODE | `false` in env | Real product defaults |  

---

## 1. Target Stack (Free Now → Scale Later)

| Layer | Free tier (now) | Later upgrade path | Dependency on app code |
|--------|------------------|--------------------|-------------------------|
| **Frontend (Web)** | Vercel Free | Vercel Pro / same deploy | Low — env + URLs only |
| **Backend (API)** | Render Free | Paid Render / Fly / Railway / container host | Low — start command + env |
| **Database** | Supabase Free (Postgres) | Paid Supabase or any managed Postgres | Low if we use standard SQL |
| **PostGIS** | Optional on Supabase | Same | **Not required for v1** (lat/lng floats already work) |
| **Redis / Cache** | **Skip for v1** | Upstash free/paid when needed | Redis is unused in code today |
| **Images / Media** | Cloudinary Free **or** Supabase Storage / S3-compatible | Same provider or any S3 API | **Must replace local disk** |
| **Mobile (Flutter)** | Not part of this free web deploy | Play Store / App Store / separate build | Point API base URL later |

**Principle:** Deploy config stays host-agnostic (env vars, external DB, external storage). Free vs paid = capacity and uptime, not a rewrite.

---

## 2. Current State (Honest Snapshot)

### Ready enough
- FastAPI app structure (`civic_issue_backend/app/…`)
- React + Vite web app (`frontend/apps/web`)
- JWT auth, issues, admin, analytics flows
- Main API client respects `VITE_API_URL`
- SQLAlchemy models work with generic Postgres once a driver is installed
- Storage service has an S3/MinIO path (not default)

### Not production-ready
- Default DB is **SQLite** (`civic_issues.db`)
- **No** `psycopg2` / Postgres driver in production requirements
- Storage defaults to **local disk** (ephemeral / broken on Render)
- Heavy deps: **`torch` + `ultralytics`** (poor fit for free Render memory/disk)
- **No** Dockerfile / Procfile / `render.yaml` / `vercel.json`
- WebSockets + hCaptcha still hardcode **localhost**
- CORS tailored for local dev
- `DEMO_MODE` defaults **true** in `config.py`
- Weak defaults (`SECRET_KEY=supersecret`)
- No dedicated `/health` readiness endpoint (only `/`)
- Migrations are SQLite-oriented in code; Alembic under `frontend/apps/api` is **not** the active backend path
- Redis/Celery listed in requirements but **not used**

### Product reality for free tiers
- Render free **sleeps** after idle (cold starts)
- Uploads on server disk **die on redeploy/restart**
- YOLO on free web process is **risky**; ship product without blocking on it for v1

---

## 3. Deployment Principles (Do Not Violate)

1. **Persist anything important outside the API process** → Supabase + object storage.
2. **Config only via environment variables** → no secrets in repo; no hardcoded prod hosts in committed defaults except safe localhost fallbacks for local dev.
3. **Prod demo mode off** → `DEMO_MODE=false`, `VITE_DEMO_MODE` unset/false unless intentionally demoing.
4. **Keep AI optional for free deploy** → product works without torch if YOLO fails/not installed.
5. **CORS allow-list** → Vercel production (+ preview domains as needed), not `"*"` in real prod.
6. **Skip unused services** → do not add Upstash until Redis is actually used.
7. **Scale-friendly splits** → later: AI worker, Redis, paid plans — without rewriting auth/issues/storage APIs if this plan is followed.

---

## 4. Work Phases Overview

| Phase | Name | Goal | Blocks deploy? |
|-------|------|------|----------------|
| **P0** | Inventory & secrets | Know what env vars and accounts exist | Soft gate |
| **P1** | Backend deploy hardens | Render can run API + Postgres | **Yes** |
| **P2** | Storage | Images survive restarts | **Yes** (if you need photo reports) |
| **P3** | Frontend production wiring | Vercel talks to Render securely | **Yes** |
| **P4** | Security & prod flags | Safe for public URL | **Yes** |
| **P5** | Service provisioning | Create free accounts + wire envs | **Yes** |
| **P6** | Deploy + smoke test | Live stack works end-to-end | **Yes** |
| **P7** | Docs & ops | Team can redeploy | No (but do it) |
| **P8** | Scale-later backlog | Explicit non-goals / next upgrades | Post-v1 |

Work **P1 → P4** in code first (or in parallel with account setup), then **P5 → P6** once external services exist.

---

## 5. Detailed Gaps & Required Changes

### 5.1 Backend — runtime & packaging

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| B1 | No production process definition | Render needs start command + `$PORT` | Add `Procfile` and/or `render.yaml`; document start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| B2 | `start.py` uses `--reload` + fixed 8585 | Dev-only | Keep for local; do **not** use as Render start |
| B3 | Missing Postgres driver | SQLAlchemy cannot talk to Supabase | Add `psycopg2-binary` (or `psycopg[binary]`) to prod requirements |
| B4 | Fat ML deps | Free build/memory failure risk | Split: `requirements.txt` (core) vs optional AI extras **or** make ultralytics/torch optional install with graceful AI fallback |
| B5 | Redis/Celery unused | Extra install cost & confusion | Remove from **prod** requirements until used; keep local optional if needed |
| B6 | No `/health` or `/ready` | Hosts & you need status checks | Add lightweight health (optionally DB ping) |
| B7 | `create_tables()` on every startup | OK for first launch; not full migration story | Accept for v1; document tables auto-create; plan Alembic for backend later |
| B8 | SQLite-only lightweight migrations in `db.py` | Supabase will not run PRAGMA branch | Ensure Postgres columns are complete in models so `create_all` is enough for v1 |
| B9 | Static files / local upload path | Fine for dev; bad sole storage path | Keep static for branding; do not rely on `static/uploads` in prod |
| B10 | Working directory / import path | Render root must be `civic_issue_backend` | Set Render root dir correctly; verify `app.main:app` |

**Files likely touched:**  
`civic_issue_backend/requirements.txt` (or new `requirements-prod.txt`), `civic_issue_backend/app/main.py`, `civic_issue_backend/app/core/db.py`, `civic_issue_backend/app/core/config.py`, new `Procfile` / `render.yaml`, `civic_issue_backend/app/services/ai_service.py` (optional import guard).

---

### 5.2 Backend — config, security, CORS

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| C1 | `DEMO_MODE` defaults `true` | Disables duplicate detection; demo mocks leak into “prod” | Default **false** in code **or** force env in prod docs + Render env `DEMO_MODE=false` |
| C2 | `SECRET_KEY` default `supersecret` | JWT forgeable | Require env in production; generate strong random secret |
| C3 | `ENCRYPTION_KEY` | Payload encryption | Strong dedicated key in Render; rotate only with planned downtime |
| C4 | CORS origins | Browser blocks or over-permissive | Env-driven allow list: localhost (dev) + Vercel prod URL(s) |
| C5 | `allow_origins` includes `"*"` with credentials | Spec/security smell | Remove `*` for production; explicit origins only |
| C6 | `/encryption/config` public | By design for client crypto | Keep if needed, but never ship weak keys |
| C7 | Rate limiter | Depends on setup | Confirm works without Redis; configure behind free quotas |
| C8 | hCaptcha | Optional in backend | Decide: disable for free v1 or set real keys; do not leave half-broken |

**Files:**  
`app/core/config.py`, `app/main.py`, possibly `app/services/hcaptcha_service.py`, frontend captcha hooks.

---

### 5.3 Backend — database (Supabase)

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| D1 | Default SQLite | Not for multi-instance / durable free cloud | `DATABASE_URL` = Supabase Postgres URI |
| D2 | Connection string format | SQLAlchemy often wants `postgresql://` not `postgres://` | Normalize URL if needed |
| D3 | SSL | Managed Postgres usually requires SSL | Use Supabase URI query params (`sslmode=require`) |
| D4 | Pooler / IPv4 | Free Render may need pooler | Prefer Supabase **pooler** connection when direct fails |
| D5 | PostGIS extension | Nice-to-have only | **Do not block** on PostGIS; keep `lat`/`lng` floats for v1 |
| D6 | Seed / demo users | Useful for demos, risky if public passwords stay forever | Seed only intentionally; change passwords for public deploys |
| D7 | Schema drift | SQLite PRAGMA migrations won’t apply | Rely on models + `create_all` for first deploy; schedule real Alembic later |

**Files:**  
`app/core/db.py`, `init_db.py` (optional seed strategy), ops docs.

---

### 5.4 Backend — media storage

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| S1 | Default `STORAGE_PROVIDER=local` | Files gone on free host restart | Force prod to `s3` / Cloudinary / Supabase Storage |
| S2 | Existing S3 path | Good for Cloudinary raw S3 / R2 / MinIO-compatible | Wire env: bucket, endpoint, keys, region, public URL base |
| S3 | Public URL construction | Frontend must load remote images | `_build_public_url` must match real CDN/bucket public base |
| S4 | Upload flow consistency | Web may mix relative `/static/...` and absolute URLs | Ensure presign → PUT → store absolute `media_urls` |
| S5 | Cloudinary “native” SDK | Not required if S3 API works | Prefer existing S3 path; add native SDK only if needed |
| S6 | CORS on storage bucket | Browser put_object can fail | Configure bucket CORS for Vercel origin |

**Files:**  
`app/services/storage_service.py`, issue upload routes, frontend report/upload components.

**Decision for v1 (pick one):**
- **Option A (recommended):** S3-compatible (Cloudinary upload API / Cloudflare R2 / Supabase S3) via existing service  
- **Option B:** Supabase Storage SDK integration (more code)  
- **Option C:** Backend multipart upload proxies to Cloudinary (keeps secrets server-side; more server bandwidth)

---

### 5.5 Frontend (Web) — Vercel

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| F1 | API base URL | Prod must not hit localhost | Set `VITE_API_URL=https://<render-service>.onrender.com` (no trailing slash issues) |
| F2 | WebSocket hardcoded | Realtime broken on Vercel | Derive from `VITE_API_URL`: `http→ws`, `https→wss` |
| F3 | `notifications.api.js` uses `localhost:8000` | Wrong host and port | Same WS helper as above |
| F4 | `useHCaptcha.js` hardcoded API | Captcha site-key fetch fails | Use `VITE_API_URL` |
| F5 | Demo mode | Mock analytics / AI | `VITE_DEMO_MODE=false` or unset for real product |
| F6 | Build root & command | Vercel must build correct app | Root: `frontend/apps/web`; `npm install` / `npm run build`; output `dist` |
| F7 | SPA routing | Refresh on `/admin` etc. may 404 | Add `vercel.json` rewrites → `index.html` |
| F8 | Absolute media URLs | Relative `/static/...` points at Vercel | Backend should return absolute media URLs; frontend helpers if needed |
| F9 | Maps / Leaflet tiles | External tile policy | Confirm OSM tiles OK; no API key secrets in client if any |
| F10 | Env sample | Onboarding | Expand `.env.sample` with all `VITE_*` keys |

**Files (must fix before deploy):**
- `frontend/apps/web/src/services/websocketService.js`
- `frontend/apps/web/src/features/api/notifications.api.js`
- `frontend/apps/web/src/hooks/useHCaptcha.js`
- optionally shared `src/utils/apiBase.js` for one source of truth
- `frontend/apps/web/vercel.json` (new)
- `frontend/apps/web/.env.sample`

---

### 5.6 AI / YOLO (product vs free deploy)

| ID | Item | Why | Suggested change |
|----|------|-----|------------------|
| A1 | torch/ultralytics size | Break free builds / OOM | Optional deps; AI endpoints return clear “unavailable” or demo stubs when model missing |
| A2 | Model weights (`best.pt`) | May not be in repo / large | Do not block core deploy; host model later or use demo detections |
| A3 | Autotag `AI_ENABLE_AUTOTAG` | Can slow requests | Default **false** in production |
| A4 | Future scale | GPU needs separate service | Document “Phase AI-worker” after product is live |

**v1 product stance:** Core flows work **without** live YOLO. Map, report, admin, analytics remain the product.

---

### 5.7 Redis / Upstash

| ID | Item | Action |
|----|------|--------|
| R1 | Not used in codebase | **Do not provision Upstash for v1** |
| R2 | Redis in requirements | Drop from slim prod deps to speed install |
| R3 | Later use cases | Celery queue, rate-limit store, cache analytics — add Upstash when code exists |

---

### 5.8 Mobile (out of free web deploy)

| ID | Item | Action |
|----|------|--------|
| M1 | Flutter API base | After web API is stable, set prod base URL + rebuild |
| M2 | Duplicate mobile trees | Tracked historically; consolidate only if shipping mobile next |
| M3 | Not required for Vercel/Render go-live | Park under P8 / separate milestone |

---

### 5.9 Repo hygiene / secrets / docs

| ID | Item | Action |
|----|------|--------|
| H1 | `.env` must stay gitignored | Verify never committed |
| H2 | Docker-compose passwords in repo | Local-only; do not reuse as production secrets |
| H3 | Demo credentials in README | Fine for demos; change if public prod has seed users |
| H4 | Deployment runbook | This file + short `docs/setup/DEPLOYMENT_GUIDE.md` after first successful deploy |
| H5 | Health of dead codepaths | `frontend/apps/api` Alembic — clarify unused vs future |

---

## 6. Environment Variable Matrix

### Backend (Render)

| Variable | Required | Example / notes | Prod value |
|----------|----------|-----------------|------------|
| `DATABASE_URL` | **Yes** | Supabase Postgres (+ ssl) | Secret |
| `SECRET_KEY` | **Yes** | Long random string | Secret |
| `ENCRYPTION_KEY` | **Yes** (recommended) | 32-byte base64 or agreed format | Secret |
| `DEMO_MODE` | **Yes** | `false` for real product | `false` |
| `AI_ENABLE_AUTOTAG` | Recommended | `false` on free | `false` |
| `CORS_ORIGINS` | **Yes** (if implemented) | `https://your-app.vercel.app` | Explicit list |
| `STORAGE_PROVIDER` | **Yes** if photos | `s3` / agreed value | Not `local` |
| `S3_BUCKET` | If S3 path | bucket name | — |
| `S3_ENDPOINT_URL` | If non-AWS | Cloudinary/R2/Supabase endpoint | — |
| `S3_REGION` | If S3 | e.g. `auto` / region | — |
| `AWS_ACCESS_KEY_ID` | If S3 | — | Secret |
| `AWS_SECRET_ACCESS_KEY` | If S3 | — | Secret |
| `PUBLIC_MEDIA_BASE_URL` | Recommended | CDN/public base if URL builder needs help | — |
| `HCAPTCHA_SECRET_KEY` | Optional | Empty = disabled path | Secret |
| `HCAPTCHA_SITE_KEY` | Optional | — | — |
| `REDIS_URL` | **No for v1** | Skip | Unset |
| `YOLO_MODEL_PATH` | Only if AI shipped | — | Optional |
| `PORT` | Provided by Render | Do not hardcode | Host-injected |

### Frontend (Vercel)

| Variable | Required | Notes |
|----------|----------|--------|
| `VITE_API_URL` | **Yes** | Full HTTPS backend URL, no trailing slash preferred |
| `VITE_DEMO_MODE` | Recommended | unset or `false` for real product |
| Future: `VITE_WS_URL` | Optional | Only if not derived automatically |

### Local `.env` (developer machines)

Keep separate from production. Defaults may remain localhost + SQLite for day-to-day coding.

---

## 7. Infrastructure Setup Checklist (Accounts)

### Supabase
- [ ] Create project (region near users)
- [ ] Copy **database connection string** (prefer pooler if Render networking needs it)
- [ ] Confirm SSL requirement
- [ ] (Optional) Enable PostGIS — **not required for v1**
- [ ] Decide: SQL editor seed vs `init_db` once against prod DB (prefer careful one-time ops)
- [ ] Network: allow server connections (Supabase defaults usually OK with pooler)

### Render
- [ ] New **Web Service** from GitHub repo
- [ ] Root directory: `civic_issue_backend`
- [ ] Runtime: Python 3.11+ (pick one supported version and pin)
- [ ] Build: `pip install -r requirements.txt` (or prod requirements after split)
- [ ] Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- [ ] Set all backend env vars from §6
- [ ] Confirm free instance plan + sleep behavior accepted
- [ ] Note public URL: `https://xxx.onrender.com`

### Vercel
- [ ] Import repo / monorepo subdirectory `frontend/apps/web`
- [ ] Framework: Vite
- [ ] Install / build commands standard
- [ ] Set `VITE_API_URL` to Render URL
- [ ] Add SPA rewrite (`vercel.json`)
- [ ] Confirm production domain HTTPS works

### Media (Cloudinary **or** Supabase Storage)
- [ ] Create bucket / cloud
- [ ] Create keys with least privilege
- [ ] Configure CORS for browser uploads (Vercel origin)
- [ ] Wire backend env to use non-local storage
- [ ] Test one upload; verify public URL loads from CDN/domain

### Upstash
- [ ] **Skip for v1**

### DNS / custom domain (optional later)
- [ ] App: `app.example.com` → Vercel  
- [ ] API: `api.example.com` → Render  
- [ ] Update CORS + `VITE_API_URL`

---

## 8. Code Implementation Checklist (Ordered)

Use this as the engineering backlog when executing changes.

### Phase P1 — Backend hardens
- [ ] **B3** Add Postgres driver to requirements
- [ ] **B4/B5** Slim or split production requirements (no forced torch if possible)
- [ ] **B1** Add `Procfile` and/or `render.yaml` + document start command
- [ ] **B6** Add `/health` (and optional DB check `/ready`)
- [ ] **B10** Verify import paths with package layout Render expects
- [ ] **A1** Guard AI imports so missing YOLO doesn’t crash app on boot
- [ ] **D2/D3/D8** Smoke-test engine against a temp Postgres (local Docker or Supabase)

### Phase P2 — Storage
- [ ] **S1–S4** Force external storage in prod config path
- [ ] Verify presigned upload end-to-end from browser
- [ ] Fix any absolute URL / image display bugs on issue cards
- [ ] Document chosen provider steps in deployment guide

### Phase P3 — Frontend wiring
- [ ] **F2/F3** Central `getApiBase()` / `getWsBase()` helpers
- [ ] Fix all hardcoded localhost API/WS/captcha calls
- [ ] **F7** `vercel.json` SPA rewrites
- [ ] **F10** Expand `.env.sample`
- [ ] Local test: `VITE_API_URL=http://localhost:8585` still works
- [ ] Build test: `npm run build` in `frontend/apps/web` succeeds

### Phase P4 — Security & product flags
- [ ] **C1** `DEMO_MODE=false` for prod
- [ ] **C2/C3** Strong secrets
- [ ] **C4/C5** Env-driven CORS (no `*` in prod)
- [ ] Captcha enable/disable decision locked
- [ ] Confirm `/docs` OpenAPI: leave on for internal beta or disable in prod

### Phase P5–P6 — Wire & deploy
- [ ] Provision Supabase, storage, Render, Vercel
- [ ] Deploy backend first → health OK
- [ ] Confirm tables created (or migrate)
- [ ] Deploy frontend with API URL
- [ ] Full smoke test (§9)
- [ ] Fix regressions; redeploy

### Phase P7 — Ops
- [ ] Write short post-deploy runbook (how env vars are set, who owns accounts)
- [ ] Document cold-start expectations on free Render
- [ ] List seed credentials policy for public demo vs private

---

## 9. End-to-End Smoke Test Checklist (Post-Deploy)

Run against **production URLs** (not localhost).

### Infrastructure
- [ ] `GET /` or `GET /health` → 200
- [ ] `GET /docs` or health only (per policy)
- [ ] Render logs show tables created / no crash loop
- [ ] Supabase Table Editor shows `users`, `issues`, etc.

### Auth
- [ ] Register (if enabled) or login with test user
- [ ] JWT stored and subsequent API calls authorized
- [ ] Logout clears session
- [ ] Wrong password fails cleanly

### Citizen flows
- [ ] Open map / home feed (empty or with seed data)
- [ ] Create environmental issue with description + location
- [ ] Upload photo → media URL is **HTTPS absolute**, image loads
- [ ] View “My reports” / issue detail
- [ ] Upvote (if exposed)
- [ ] Status reflects after admin update (refresh if realtime delayed)

### Admin flows
- [ ] Admin login
- [ ] List / filter issues
- [ ] Assign department / change status
- [ ] Internal notes if used
- [ ] Analytics dashboard loads (real or acceptable empty)

### Realtime (best effort on free)
- [ ] WebSocket connects over **wss** (not ws/localhost)
- [ ] Note: free sleep may drop sockets; reload recovers

### Cross-origin
- [ ] Browser console free of CORS errors on main flows
- [ ] No mixed content (https page calling http API)

### Resilience
- [ ] After Render cold start, first request succeeds within ~1 minute
- [ ] Redeploy does **not** wipe DB or cloud images

### Negative checks
- [ ] Demo banners off if real product
- [ ] Duplicate detection behaves with `DEMO_MODE=false`
- [ ] No fatal error when YOLO/model missing (if AI optional)

---

## 10. Execution Order Recommendation

```text
1.  P0  List secrets / choose media provider (Cloudinary vs Supabase Storage)
2.  P1  Backend requirements + health + AI optional + Process file
3.  P2  External storage wiring + upload E2E on local pointing at cloud bucket
4.  P3  Frontend URL/WS/CORS helpers + vercel.json
5.  P4  Prod flags & CORS env
6.  P5  Create Supabase + Storage + Render + Vercel, paste env vars
7.  P6  Deploy backend → smoke health → deploy frontend → full §9 checklist
8.  P7  Short ops doc + status update
9.  P8  Park mobile, Redis, PostGIS features, AI worker for later
```

Estimate (rough): **2–4 focused sessions** for code prep if storage is S3-compatible path; **1 session** for account + first deploy; **1 session** for smoke fixes. AI weights/model hosting can stay out of v1.

---

## 11. Explicit Non-Goals for First Deploy

Do **not** block go-live on:
- Full PostGIS spatial SQL / geo indexes
- Upstash Redis / Celery workers  
- Mobile App Store release  
- Perfect zero-cold-start latency  
- YOLO training pipeline / large model hosting  
- Multi-region HA / blue-green  
- Custom domains (nice later)  
- Full Alembic migration suite for backend (plan soon after, not same day as v1)  
- Removing every demo artifact from the repo (just **disable** in prod env)

---

## 12. Scale-Later Backlog (After Free Deploy Works)

| Priority | Item | When it becomes necessary |
|----------|------|---------------------------|
| High | Paid Render (or always-on host) | Real users hate cold starts |
| High | Real Alembic migrations on backend | Schema changes in shared prod |
| High | CDN + storage lifecycle | Image volume grows |
| Medium | Optional AI microservice | When detection is a product differentiator |
| Medium | Redis cache (Upstash) for analytics/hot endpoints | When DB/read load hurts |
| Medium | Connection pooling / PgBouncer awareness | More concurrent users |
| Medium | Structured logging + error monitoring (Sentry) | Public beta |
| Low | WebSocket sticky sessions / PubSub | Multi-instance API |
| Low | Mobile prod API + push notifications | Mobile release |
| Low | Rate limits + abuse tooling beyond free | Public anonymous traffic |

Following §§3–5 means these upgrades are mostly **infra + small adapters**, not greenfield.

---

## 13. Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| Render free sleep | First click slow; WS drop | Document; consider paid later; UX retry |
| torch install fail | Deploy never completes | Optional AI; slim requirements |
| Local storage | Lost photos | External storage mandatory for photos |
| Weak secrets | Account takeover | Strong `SECRET_KEY` / encryption keys |
| `DEMO_MODE=true` in prod | Wrong product behavior | Explicit env false + checklist |
| CORS misconfig | Blank SPA errors | Env allow-list + smoke test |
| Hardcoded WS | “Realtime never works” | Fix WS URL helper before go-live |
| Public seed passwords | Abuse | Rotate / don’t seed public long-term |
| SQLite habits in code | Hidden Postgres breaks | Test once on real Supabase pre-launch |
| Monorepo wrong root | Wrong app deploys | Document Vercel / Render roots |

---

## 14. Definition of Done (v1 Free Deploy)

The project is **deployed and acceptable for product foundation** when:

1. Frontend is live on **Vercel HTTPS** and loads without console CORS/API base errors.  
2. Backend is live on **Render HTTPS** and `/health` (or `/`) returns success after cold start.  
3. Data lives in **Supabase Postgres** and survives redeploys.  
4. Issue photos (if enabled) live in **external storage** and load via stable HTTPS URLs.  
5. Login → report → list → admin status update works on production URLs.  
6. Prod envs use **strong secrets** and **`DEMO_MODE=false`**.  
7. AI failure does **not** take down the API.  
8. Team has a short runbook to redeploy and rotate env vars.  
9. Scale path (this doc §12) remains valid without rewriting the core domain model.

---

## 15. Suggested Implementation Batches (When We Work Them)

Work these as ordered PRs / sessions so progress stays reviewable:

| Batch | Title | Delivers |
|-------|--------|----------|
| **Batch 1** | Backend prod skeleton | requirements split/driver, Procfile, health, AI optional boot |
| **Batch 2** | Storage for cloud | non-local storage env path + upload verification |
| **Batch 3** | Frontend production URLs | api/ws helpers, vercel.json, env sample |
| **Batch 4** | Security defaults | CORS config env, demo mode defaults, secret guidance |
| **Batch 5** | Deploy day | Accounts, envs, first live smoke, fix list |
| **Batch 6** | Ops polish | Runbook, status update, optional mobile URL prep |

---

## 16. File Touch Map (Reference)

### Backend
```
civic_issue_backend/
  requirements.txt              # or requirements-prod.txt + README note
  Procfile                      # new
  render.yaml                   # optional new
  app/main.py                   # CORS, health, startup
  app/core/config.py            # env, DEMO_MODE, CORS list
  app/core/db.py                # Postgres connect/ssl notes if needed
  app/services/storage_service.py
  app/services/ai_service.py    # optional import
```

### Frontend
```
frontend/apps/web/
  vercel.json                   # new
  .env.sample
  src/utils/apiBase.js          # new recommended
  src/services/websocketService.js
  src/features/api/notifications.api.js
  src/hooks/useHCaptcha.js
  src/features/api/apiSlice.js  # already uses VITE_API_URL
```

### Docs
```
docs/planning/FREE_TIER_DEPLOYMENT_PLAN.md   # this file
docs/setup/DEPLOYMENT_GUIDE.md             # create after first success
docs/status/PROJECT_STATUS.md              # update when live
```

---

## 17. Next Step

When ready to execute: start with **Batch 1** (backend prod skeleton), then **Batch 2** (storage), then **Batch 3** (frontend URLs). Keep Supabase / Render / Vercel account creation parallel so Batch 5 is not blocked by product keys.

**Command to begin coding:**  
“Implement Batch 1 of the free-tier deployment plan.”

---

## Appendix A — Current Architecture vs Deploy Target

```text
LOCAL (today)                          FREE PROD (target)
-----------------                      -------------------
SQLite file                     →      Supabase Postgres
static/uploads (disk)           →      Cloudinary / S3-compatible / Supabase Storage
redis://localhost (unused)      →      (none)
uvicorn --reload :8585          →      Render uvicorn :$PORT
Vite :5173 → localhost:8585     →      Vercel → https://api...
ws://localhost:*                →      wss://api.../notifications/...
YOLO optional/local             →      optional / disabled / mock graceful
DEMO_MODE often true            →      false for product
```

## Appendix B — Quick Decision Log (fill during execution)

| Decision | Choice | Date | Notes |
|----------|--------|------|-------|
| Image provider | **Cloudinary** | 2026-08-03 | Folder `swachhcity/` for isolation; S3 keys were placeholders (`xxx`) — not used for v1 |
| Database isolation | **Schema `swachhcity`** on shared Supabase | 2026-08-03 | Same Postgres host as other projects; tables live under schema `swachhcity` (not `billpush` / public app tables) |
| JWT secret | **Dedicated SwachhCity secret** | 2026-08-03 | Not reusing billpush JWT so tokens cannot cross-verify |
| Ship YOLO on free Render? | **Soft-optional / not required** | 2026-08-03 | `requirements-ai.txt` separate; core `requirements.txt` has no torch |
| Redis / Upstash | **Saved for later** | 2026-08-03 | URL reserved in `.env`; app does not use Redis yet |
| Seed demodata on public URL? | ☐ No ☐ Private only ☐ Yes temporary | | TBD at go-live |
| Leave `/docs` public? | ☐ Yes beta ☐ No prod | | Yes during beta by default |
| Captcha on register/login | ☐ Off for v1 ☐ On with keys | | Off unless keys set |

### Credentials storage (ops)
- Real secrets live only in **gitignored** `civic_issue_backend/.env` and host dashboards (Render / Vercel).
- Committed templates: `civic_issue_backend/.env.sample`, `frontend/apps/web/.env.sample`.
- **Never** put production secrets in this plan file.
- **Rotate** passwords/API keys if this chat/logs were shared beyond your machine (credentials appeared in clear text once).

### Execution status
| Batch | Status |
|-------|--------|
| 1 Backend prod skeleton | **Done** (requirements split, Procfile, render.yaml, health, schema, config) |
| 2 Cloudinary storage | **Done** (folder `swachhcity/`; upload verified) |
| 3 Frontend URL/WS + vercel.json | **Done** |
| 4 Security defaults (CORS, DEMO_MODE=false) | **Done** |
| 5 Deploy day (Render/Vercel wire) | **Pending** — paste env on hosts + deploy |
| 6 Ops runbook | Pending after first live smoke |

### Verified on workspace (2026-08-03)
- [x] Supabase schema `swachhcity` created with tables: `users`, `issues`, `upvotes`, `messages`, `notifications`
- [x] Cloudinary upload returns HTTPS under folder `swachhcity/`
- [x] Real secrets only in gitignored `.env` / `.env.local`

---

**End of plan.** Use §8 and §9 as living checklists; tick items as Batches complete.
