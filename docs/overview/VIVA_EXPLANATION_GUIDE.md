# SwachhCity — Viva Explanation Guide

**Project:** SwachhCity (Civic / Environmental Issue Reporter)  
**Audience:** External evaluator (guidelines: purpose, users, DSA, why this DS, limitations, SDG, future scope)  
**How to use:** Answer in this order. Keep claims limited to what the code actually does.

Related detail: [DSA_ALGORITHMS_AND_DATA_STRUCTURES.md](DSA_ALGORITHMS_AND_DATA_STRUCTURES.md)

---

## 1. Purpose behind the project

Cities face environmental problems that are easy to see and hard to manage: open garbage dumps, plastic waste, blocked drains, polluted water, open burning, and e-waste. Complaints often stay informal (calls, WhatsApp groups, paper registers), so the same dump is reported many times, urgent cases are not ranked, and officers cannot see where problems cluster.

**Purpose of SwachhCity:** give citizens a structured way to report an environmental issue with **photo, GPS location, and description**, and give the administration a way to **avoid duplicates, set priority, assign the least-loaded officer, and see hotspot density**.

In one line:

> SwachhCity turns an unstructured civic complaint into a geo-tagged, prioritized, assigned, and trackable environmental report.

---

## 2. To whom it is useful

| Who | How it helps |
|-----|----------------|
| **Citizens** | Report waste and pollution from the phone with location and photo; see nearby reports; track their own reports; trust score reflects genuine participation. |
| **Municipal / environmental officers (admins)** | Department queue of issues, priority, map and heatmap of complaint density, status updates (in progress / resolved / spam). |
| **City administration** | Less duplicate field work, clearer routing by category (garbage, water, drainage, biomedical waste, etc.), basic accountability. |
| **Public health and nearby residents** | Faster attention to dumps, foul smell, biomedical waste, and contaminated water that affect health. |

The product has two interfaces:

- **Flutter mobile app** — citizen reporting, feed, map, profile.
- **React web dashboard** — admin triage, analytics, heatmap.
- **FastAPI backend** — authentication, storage, NLP priority, assignment, duplicate checks, analytics.

---

## 3. Which DSA is used

These are **implemented** in the project (not only planned).

| DSA / technique | What it does in SwachhCity | Where |
|-----------------|----------------------------|--------|
| **Haversine formula** | Great-circle distance between two GPS points (km). Used for “nearby” reports (~5 km on the mobile map) and for AI duplicate proximity (~0.2 km). | `ai_service.py`, `issue_map_screen.dart` |
| **Jaccard similarity** | Compares two descriptions as **sets of words**: \(\|A \cap B\| / \|A \cup B\|\). High overlap suggests the same complaint in different wording. | `ai_service.py` (`find_duplicates`) |
| **Hash map (dictionary)** | Category → department routing; heatmap buckets keyed by rounded `(lat, lng)`; WebSocket connections per user. | `issue_service.py`, `analytics_service.py` |
| **Set** | Word tokens for Jaccard; allowed YOLO labels. | `ai_service.py` |
| **Greedy algorithm** | Assign the new report to the eligible admin who currently has the **fewest open issues**. | `issue_service._assign_admin` |
| **Sorting** | Admin workload sorted ascending; YOLO detections sorted by confidence; feed “Most Urgent” sorted by priority. | assignment, AI, mobile home |
| **Linear scan** | Walk existing issues once for duplicates or heatmap counts. Complexity **O(n)**. | duplicate check, heatmap |
| **Counter** | Frequency of status and category for dashboard stats. | `analytics_service.py` |
| **Bounding box** | Cheap “near this point” SQL filter (lat/lng range) before a true circle check. | `issue_service.get_issues` |
| **Clamped update** | Trust score +10 on resolve (max 100), −10 on spam (min 0). | `issue_service.py` |
| **NLP weighted scoring** | Keyword lists + sentiment → priority `high` / `medium` / `low` and a severity score in [0, 1]. | `nlp_service.py` |
| **YOLO (AI)** | Optional photo detection; results filtered by a set and sorted by confidence. | `ai_service.py` |
| **AES-GCM, bcrypt, JWT** | Secure password transport, password storage, and session tokens. Supporting security algorithms, not routing DSA. | auth / encryption modules |

**Simple flow to speak:**

1. Citizen sends photo + GPS + text.  
2. **Haversine + Jaccard** ask: is this already reported nearby?  
3. **NLP** sets priority; **YOLO** can tag the photo.  
4. **Hash map** picks the department; **greedy** picks the least-loaded admin.  
5. **Hash-map heatmap** shows where reports are dense.  
6. When the admin resolves or marks spam, **trust** is updated within 0–100.

---

## 4. Why this data structure — and why not another

| Choice we made | Why this one | Why not the alternative |
|----------------|--------------|-------------------------|
| **Hash map** for category → department | Lookup is **O(1)**. Categories are a small fixed set. | A linear list search is unnecessary. A database join for a tiny static map adds complexity with no benefit at this size. |
| **Hash map buckets** for heatmap | One pass over reports; key = rounded coordinates; value = count. Easy to explain and fast enough for a city demo. | **DBSCAN / k-means** need tuning, are harder to defend in a viva, and we do not have a spatial clustering library in the running path. A **graph** of roads is not required to count complaints in a cell. |
| **Set** for Jaccard | Intersection and union are the definition of Jaccard. Sets remove duplicate words automatically. | A **list** would count repeated words and distort similarity. A **trie** is useful for prefix search, not for set overlap. |
| **List + sort** for greedy assignment | Number of admins is small. Sort by open-ticket count and pick the first. | **Hungarian algorithm** (optimal matching) is for assigning many jobs to many workers at once. We assign **one new issue at a time**, so greedy least-load is the right model. A **binary heap** would help if the admin inbox were huge and updated every second; our admin count does not need it yet. |
| **Relational tables** (User, Issue, Upvote) | Reports have fixed fields, relations (who reported, who upvoted), and filters. SQL gives integrity and `ORDER BY`. | A single JSON file or a pure in-memory tree would not survive restarts or multi-user admin work. A **graph database** has no natural “road network” in this version. |
| **Bounding box, then distance** | SQL `BETWEEN` on lat/lng is simple without PostGIS. | **PostGIS** is stronger for true circles and indexes, but it is extra infrastructure. We state the box as an approximation (corners can sit slightly outside the circle). |
| **Keyword maps + thresholds (NLP)** | Rules are transparent: the examiner can see why a report became “high”. | **DistilBERT / a large language model** is heavier, less explainable in a DSA viva, and is **not** what this codebase runs. |
| **Array of detections + sort by confidence** | YOLO returns a small list. Sorting descending shows the best label first. | A **priority queue / heap** is for a stream of tasks, not a handful of boxes from one photo. |

**One sentence if asked “why not Dijkstra / BFS / DFS?”**

> Those algorithms need a graph of nodes and edges (for example roads). SwachhCity’s problem is geo-tagged complaints, similarity, priority, and officer load — not shortest path on a road network — so we use geometry, sets, maps, and greedy assignment instead.

---

## 5. Limitations of the project

Be honest. These limits make the viva stronger.

1. **Duplicate detection is heuristic, not perfect.**  
   AI path uses distance + Jaccard. Create path mainly compares media URLs / filenames. Different photos of the same dump can still both be accepted. Perceptual image hashing is not implemented.

2. **Heatmap is bucket counting, not scientific clustering.**  
   Rounding coordinates is not DBSCAN or kernel density. Two nearby points can fall in different buckets.

3. **Geo filter is a bounding box, not PostGIS.**  
   “Near me” can include points in the corners of the box that are slightly outside the true circle.

4. **Scans are linear — O(n).**  
   Fine for a demo city dataset. A very large city would need a spatial index.

5. **Assignment is greedy, not globally optimal.**  
   Each new issue goes to the current least-loaded admin. We do not rebalance the whole queue.

6. **NLP is rule-based.**  
   Unusual wording or another language may get the wrong priority. It is not a trained transformer.

7. **YOLO is optional.**  
   If the model file is missing, image detection returns nothing. The report still saves.

8. **Free-tier hosting (Render) can sleep.**  
   The first mobile request after idle can be slow until the API wakes.

9. **Not a full municipal ERP.**  
   No road routing for field staff, no legal workflow, no guaranteed SLA, no production-grade push-notification system.

10. **Trust score is simple.**  
    +10 / −10 with caps. It is a participation signal, not a verified scientific eco-audit.

---

## 6. Which SDG the project comes under

**Primary goal**

**SDG 11 — Sustainable Cities and Communities**  
Target direction: make cities inclusive, safe, resilient, and sustainable — including better urban waste and environmental management. SwachhCity directly supports citizens and local authorities in reporting and tracking urban environmental issues.

**Supporting goals** (mention only if asked; do not claim the app “solves” the whole goal)

| SDG | Link to SwachhCity |
|-----|--------------------|
| **SDG 3 — Good Health and Well-being** | Reports of dumps, biomedical waste, and foul sites that create health risk. |
| **SDG 6 — Clean Water and Sanitation** | Categories for water-body pollution, contaminated water, and drainage blockage. |
| **SDG 12 — Responsible Consumption and Production** | Visibility of plastic, e-waste, and illegal dumping so waste is not ignored. |
| **SDG 13 — Climate Action** | Open burning and waste-related emissions can be reported and prioritized. |
| **SDG 15 — Life on Land** | Green-space degradation can be reported as a category. |

**Spoken line:**

> The project primarily comes under **SDG 11 (Sustainable Cities and Communities)**, and it also supports **SDG 3, 6, and 12** because dumps, dirty water, and unmanaged waste affect health and responsible waste handling.

---

## 7. Future scope

Only items that follow from current limitations. Do not claim they are already built.

1. **Spatial database (PostGIS)** so “near me” is a true circle with an index, not only a bounding box.  
2. **Union-Find (Disjoint Set)** to group many duplicate reports into one incident.  
3. **Priority queue (heap)** for the admin inbox: always pop the most urgent open ticket.  
4. **Better duplicate photos** using perceptual hashing or image embeddings, not only filename match.  
5. **Time-window heatmap** (last 7 or 30 days) so old resolved sites do not look like active hotspots.  
6. **Multilingual NLP** so Hindi and regional descriptions get a fair priority.  
7. **Field-worker routing** only if we add a real road graph — then shortest path (Dijkstra / A*) becomes justified.  
8. **Production notifications** (push) and always-on hosting so citizens are not waiting on a sleeping server.

---

## 60-second spoken summary

SwachhCity helps citizens report environmental problems with a photo and GPS, and helps officers manage those reports. It is useful to residents, municipal staff, and public health because dumps and polluted water are tracked instead of lost in informal complaints. For DSA we use the **Haversine formula** for distance, **sets and Jaccard** for similar text, a **hash map** for department routing and heatmap counts, and a **greedy algorithm** to assign the least-loaded admin. We chose these because the data is points, words, and small officer lists — not a road graph — so Dijkstra or a neural NLP model would be the wrong tool. Limitations are linear scans, approximate geo boxes, rule-based language, and greedy (not optimal) assignment. The project mainly supports **SDG 11**, with links to health, water, and responsible waste. Future work is PostGIS, duplicate clustering with Union-Find, and a priority-queue inbox.

---

## If the evaluator asks one follow-up

| Question | Short answer |
|----------|----------------|
| Why Haversine, not Pythagoras on lat/lng? | Lat/lng are angles on a sphere. A straight-line formula in degrees is not kilometres. Haversine gives great-circle distance. |
| Why a hash map for the heatmap? | We need “how many reports in this small area?” A dictionary key of rounded coordinates does that in one pass. |
| Why greedy? | One new complaint arrives at a time. Give it to whoever has the smallest open load. Optimal matching is for a whole batch. |
| What is the complexity? | Distance or Jaccard for one pair is cheap. Checking all existing issues is **O(n)**. |
| Which SDG? | **SDG 11**, supported by **3, 6, and 12**. |
