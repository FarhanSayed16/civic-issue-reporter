# SwachhCity — Problem, Solution & DSA Documentation

**Project:** SwachhCity (Civic / Environmental Issue Reporter)  
**Stack:** FastAPI (Python) · React (Web Admin) · Flutter (Mobile) · PostgreSQL/SQLite · Cloudinary  
**Document purpose:** Viva / academic explanation of **what problem we solve**, **how the system solves it**, and **which data structures & algorithms are actually used in code** (with file locations).

> This document describes **implemented** logic. Features that appear only in older diagrams or future plans (PostGIS, DistilBERT, DBSCAN clustering, Dijkstra routing) are listed separately under *Not implemented*.

---

## 1. Problem statement

Urban environmental problems (open dumps, plastic waste, drainage blockage, water pollution, e-waste) are hard to manage when:

1. Citizens have no structured way to report **where**, **what**, and **photo evidence**.
2. Multiple people report the **same location**, creating duplicate work.
3. Municipal teams cannot see **where density of complaints is highest**.
4. Incoming reports are not automatically **prioritized** or **routed** to the right department/admin.
5. There is little **accountability / trust** feedback when reports are resolved or marked spam.

**SwachhCity** addresses this with a three-tier product:

| Actor | Interface | Goal |
|-------|-----------|------|
| Citizen | Flutter mobile app | Report with GPS + photo, see nearby issues, track own reports |
| Admin | React web dashboard | Triage queue, map/heatmap, status updates, department scope |
| Platform | FastAPI backend | Auth, storage, duplicates, NLP priority, assignment, analytics, AI helpers |

---

## 2. Solution overview (system flow)

```text
Citizen (Mobile)                    Backend                         Admin (Web)
─────────────────                   ───────                         ───────────
Login (AES-GCM + JWT)  ──────────►  AuthService
Photo + GPS + text     ──────────►  Issue create
                                    ├─ Duplicate check (media)
                                    ├─ NLP priority / severity
                                    ├─ Category → department map
                                    └─ Greedy admin assignment
Feed / Map (Haversine) ◄──────────  Issue list / heatmap API
My Reports / Trust     ◄──────────  Status updates ± trust delta
                                    AI: YOLO, Jaccard+Haversine
                                    duplicates, severity, tags     ◄── Dashboard / AI tools
```

**Core idea:** Treat each environmental complaint as a **geo-tagged record** with media and text; use **spatial distance**, **set similarity**, **hash-map aggregation**, and **greedy load balancing** so the platform stays usable at city scale without claiming heavyweight graph algorithms that are not in the codebase.

---

## 3. Data structures used (summary)

| Data structure | Where used | Role in SwachhCity |
|----------------|------------|--------------------|
| **Relational tables** (SQLAlchemy models) | `app/models/` | Persistent store for users, issues, upvotes, messages, notifications |
| **Hash map / dictionary** | Heatmap bucketing, department mapping, WebSocket fan-out, keyword maps | O(1) lookups and aggregation keys |
| **Set** | Jaccard similarity (token sets), YOLO allowed labels | Overlap measurement; membership filters |
| **List / array** | Issue queues, detections, markers, pagination slices | Ordered collections for scan/sort/display |
| **Counter** (`collections.Counter`) | Analytics stats | Frequency of status/category |
| **Bounding box (axis-aligned range)** | `get_issues` geo filter | Cheap spatial prefilter without PostGIS |
| **TTL key–value cache** | Flutter `CacheService` | Short-lived client cache of issue lists |
| **Connection multimap** `Dict[user_id → List[WebSocket]]` | `websocket.py` | Real-time push to online users |

Classical structures **not** used as product logic: binary heaps / priority queues, graphs + BFS/DFS/Dijkstra, knapsack, DBSCAN/k-means clusters.

---

## 4. Algorithms in use (detailed)

### 4.1 Haversine distance (great-circle geometry)

| Item | Detail |
|------|--------|
| **Problem** | Earth is curved; Euclidean distance on lat/lng is wrong for “how far is this dump from me?” |
| **Algorithm** | **Haversine formula** — great-circle distance on a sphere (Earth radius ≈ 6371 km) |
| **Complexity** | O(1) per pair; O(n) to filter n issues |
| **Backend** | `civic_issue_backend/app/services/ai_service.py` → `_haversine_km`, used in `find_duplicates` (default radius **0.2 km**) |
| **Mobile** | `frontend/apps/mobile/lib/features/issue_map/presentation/issue_map_screen.dart` → `_calculateDistance` — keep issues within **~5 km** of the user (“My locality”) |
| **Inputs** | Two points `(lat1, lng1)`, `(lat2, lng2)` |
| **Output** | Distance in kilometres |

**Viva one-liner:** *We use Haversine so proximity and duplicate checks are geographically meaningful, not raw degree differences.*

---

### 4.2 Jaccard similarity (set-based text similarity)

| Item | Detail |
|------|--------|
| **Problem** | Two reports may describe the same dump with different wording |
| **Algorithm** | **Jaccard index** on word tokens: \( J(A,B) = \|A \cap B\| / \|A \cup B\| \) |
| **Data structure** | Two **sets** of lowercase tokens |
| **Backend** | `ai_service.py` → `_jaccard_similarity`, threshold **≥ 0.3** together with Haversine / category in `find_duplicates` |
| **Also present** | `issue_service.py` has a Jaccard helper (stopword-stripped) used for description similarity experiments — create path mainly relies on media matching (see below) |
| **API** | `POST /ai/duplicates` |

**Viva one-liner:** *Jaccard treats descriptions as bags of words; high overlap + nearby location suggests a duplicate.*

---

### 4.3 Duplicate detection (two pipelines)

SwachhCity uses **two complementary** duplicate strategies:

#### A) AI endpoint — spatial + text (Haversine + Jaccard)

- **File:** `ai_service.py` → `find_duplicates`
- **Logic:** Linear scan of existing issues; keep id if distance ≤ `radius_km` **and** (same category **or** Jaccard ≥ 0.3)
- **Use when:** Admin/tools call AI duplicate check before or alongside reporting UX

#### B) Issue create path — media URL similarity

- **File:** `issue_service.py` → `check_duplicate_issue`, `_check_image_similarity`
- **Logic:** Recent issues (e.g. last 30 days); compare media URL / filename stems (lightweight string heuristics)
- **API behaviour:** `POST /issues` can return **409** with duplicate list; mobile shows “View existing”
- **Note:** Skipped when `DEMO_MODE` is on (so demos can submit freely)

**Viva one-liner:** *We prevent duplicate municipal work by combining geographic proximity, textual overlap, and photo/media identity checks.*

---

### 4.4 Heatmap aggregation (hash-map spatial bucketing)

| Item | Detail |
|------|--------|
| **Problem** | Admins need “where are pollution complaints dense?” without plotting every raw point as noise |
| **Algorithm** | **Grid / hash-bucket aggregation**: round `(lat, lng)` to 4 decimals → dict key → increment count |
| **Data structure** | `Dict[(lat_bucket, lng_bucket) → {count, category, status, …}]` |
| **Backend** | `analytics_service.py` → `get_heatmap_data` |
| **API** | `GET /analytics/heatmap` |
| **Mobile visualization** | Map draws semi-transparent circles per issue (`CircleLayer`) — visual density cue, separate from backend buckets |

**Not** kernel density estimation or DBSCAN — intentionally simple and fast for viva clarity.

**Viva one-liner:** *Heatmap = hash map of rounded coordinates counting how many reports fall in each micro-cell.*

---

### 4.5 Greedy least-workload admin assignment

| Item | Detail |
|------|--------|
| **Problem** | New reports must go to an admin without overloading one officer |
| **Algorithm** | **Greedy load balancing:** filter admins by department (with fallbacks) → count open issues (`new` + `in_progress`) per admin → **sort ascending by load** → pick the lightest |
| **Data structures** | List of candidate admins; map/count of workload; sorted list |
| **File** | `issue_service.py` → `_assign_admin` |
| **Related** | `_map_department` — static **hash map** category → department string |

This is **not** the Hungarian algorithm / optimal bipartite matching; it is a clear greedy heuristic suitable for municipal queues.

**Viva one-liner:** *We assign each new issue to the eligible admin who currently holds the fewest open tickets.*

---

### 4.6 NLP priority & severity scoring (weighted rules)

| Item | Detail |
|------|--------|
| **Problem** | Officers should see urgent health/safety language first |
| **Algorithm** | Keyword frequency (regex word boundaries) + TextBlob sentiment magnitude + urgency pattern score → weighted total → thresholds → `high` / `medium` / `low`; continuous score for `severity_score` |
| **File** | `nlp_service.py` → `detect_priority`, `get_severity_score`, helpers |
| **When** | Applied on issue creation pipeline |

**Viva one-liner:** *Priority is a transparent weighted score over urgency keywords and negative sentiment—not a black-box neural net.*

---

### 4.7 Bounding-box geo query (spatial prefilter)

| Item | Detail |
|------|--------|
| **Problem** | Fetch “issues near me” without PostGIS |
| **Algorithm** | Convert radius (km) ≈ degrees (`/111`, longitude scaled by `cos(lat)`); SQL `BETWEEN` on lat/lng |
| **File** | `issue_service.py` → `get_issues` |
| **Trade-off** | Box includes corners slightly outside the true circle (acceptable approximation) |

---

### 4.8 YOLO image detection + confidence sort

| Item | Detail |
|------|--------|
| **Problem** | Photos should help classify waste / pollution cues |
| **Algorithm** | Ultralytics **YOLO** inference → filter by allowed labels (**set**) → **sort detections by confidence descending** |
| **File** | `ai_service.py` → `detect_issue_from_image` |
| **Related** | `estimate_severity` blends detection confidence/classes with hazard words in text |

---

### 4.9 Analytics frequency counting

| Item | Detail |
|------|--------|
| **Data structure** | `collections.Counter` |
| **File** | `analytics_service.py` → `get_stats` |
| **Use** | Counts by status/category, top category, resolution timing aggregates |

---

### 4.10 Trust score update (bounded arithmetic)

| Item | Detail |
|------|--------|
| **Problem** | Encourage honest reporting; discourage spam |
| **Algorithm** | On resolve: trust +10 (cap 100); on spam: trust −10 (floor 0) |
| **File** | `issue_service.py` → `update_issue_status_with_trust_score` |
| **Mobile** | Profile Eco-Score / trust display from live user + report stats |

---

### 4.11 Security algorithms (supporting product integrity)

| Algorithm | Structure / use | Location |
|-----------|-----------------|----------|
| **AES-256-GCM** | Authenticated encryption of client secrets (nonce + ciphertext) | `app/core/encryption.py`, web/mobile crypto |
| **SHA-256** | Derive 32-byte AES key when needed | Same |
| **bcrypt** | Password hashing | `auth_service.py` |
| **JWT (HS256)** | Access/refresh session tokens | `auth_service.py`, `security.py` |
| **Fixed-window rate limits** | Per-IP request caps (slowapi) | `rate_limiter.py` |

These are standard cryptographic / systems algorithms; include them in viva as **supporting DSA for security**, not as “routing DSA.”

---

### 4.12 Client-side algorithms (Flutter)

| Algorithm / DS | File | Purpose |
|----------------|------|---------|
| Haversine filter (5 km) | `issue_map_screen.dart` | Locality-focused map |
| Bounds min/max scan | `_calculateBounds` | Fit camera to markers |
| Priority rank sort | `home_screen.dart` | “Most Urgent” filter (client sort by `priority`) |
| TTL JSON cache | `cache_service.dart` | Cache public/my issues briefly |
| Retry with backoff policy | `issue_repository.dart` / `retry_service.dart` | Network resilience (no retry on 4xx duplicates) |

---

## 5. Feature ↔ algorithm map (quick viva table)

| Feature (user-facing) | Algorithm / DS | Primary code |
|-----------------------|----------------|--------------|
| Nearby issues on map | Haversine + list filter | Mobile `issue_map_screen.dart` |
| Pollution hotspots (admin) | Hash-map grid aggregation | `analytics_service.get_heatmap_data` |
| Suggest / check duplicates | Haversine + Jaccard **or** media URL match | `ai_service` / `issue_service` |
| Auto priority on new report | Weighted NLP scoring | `nlp_service` |
| Assign officer | Greedy min-load + department map | `issue_service._assign_admin` |
| Photo AI assist | YOLO + sort by confidence | `ai_service.detect_issue_from_image` |
| Trust / Eco-Score | Clamped counters | `issue_service` + Profile UI |
| Secure login | AES-GCM + bcrypt + JWT | Auth stack |
| Live updates | WebSocket multimap | `websocket.py` |

---

## 6. Complexity notes (for examiners)

| Operation | Typical complexity | Comment |
|-----------|--------------------|---------|
| Haversine pairwise filter | O(n) | n = issues scanned |
| Jaccard per pair | O(\|tokens\|) | Tokenize + set ops |
| Heatmap build | O(n) | One pass + dict updates |
| Greedy assignment | O(a log a) or O(a) with linear min | a = candidate admins |
| YOLO | Model-dependent | Treated as black-box CV |
| Geo bounding box SQL | Index-friendly range | Approx. circle |

For city-scale demos, linear scans are acceptable; production hardening would add spatial indexes / PostGIS (future work).

---

## 7. What we are **not** claiming (honesty for viva)

Do **not** claim these unless you implement them later:

- Dijkstra / A\* path routing for field workers  
- BFS/DFS on a city graph  
- DBSCAN / k-means hotspot **clustering** (docs may mention; code uses **bucket counts**)  
- DistilBERT / transformer NLP (we use keywords + TextBlob)  
- Perceptual image hashing (comments may mention; create path uses URL/filename heuristics)  
- Optimal assignment (Hungarian) — we use **greedy** load balancing  

Being precise here strengthens the viva: you know the difference between **implemented heuristics** and **aspirational architecture diagrams**.

---

## 8. How to explain the project in 60 seconds

> SwachhCity lets citizens report environmental issues with GPS and photos. The backend stores each report as a geo-tagged record, scores urgency with NLP rules, maps category to a department, and **greedily assigns** the least-loaded admin. Duplicates are reduced using **Haversine proximity** and **Jaccard text similarity** (AI) plus media matching on create. Admins see density via a **hash-bucket heatmap**. The mobile map filters issues with Haversine within 5 km. Security uses AES-GCM, bcrypt, and JWT. Together these are practical DSA: geometry, sets, maps, sorting, and greedy optimization—applied to a real civic workflow.

---

## 9. Key source file index

| Concern | Path |
|---------|------|
| Haversine + Jaccard + YOLO | `civic_issue_backend/app/services/ai_service.py` |
| Assignment, duplicates on create, trust, bbox query | `civic_issue_backend/app/services/issue_service.py` |
| Priority / severity NLP | `civic_issue_backend/app/services/nlp_service.py` |
| Heatmap + Counter stats | `civic_issue_backend/app/services/analytics_service.py` |
| AI / analytics HTTP APIs | `civic_issue_backend/app/api/ai.py`, `analytics.py`, `issues.py` |
| Mobile Haversine map | `frontend/apps/mobile/lib/features/issue_map/presentation/issue_map_screen.dart` |
| Encryption | `civic_issue_backend/app/core/encryption.py` |
| Product overview (broader) | `docs/overview/PROJECT_OVERVIEW.md` |

---

*Last aligned with the codebase inventory for SwachhCity / civic-issue-reporter. Update this file when you add spatial indexes, true clustering, or change duplicate thresholds.*
