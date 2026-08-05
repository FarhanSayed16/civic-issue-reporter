# SwachhCity Landing Page — Complete Plan

**Product:** SwachhCity — Environmental & Waste Monitoring Platform  
**Purpose:** Public-facing first impression for deployment (Vercel), so visitors understand the product, trust it, and can sign in / register / (soon) download the mobile app  
**Status:** Planning complete — ready for implementation  
**Last updated:** 2026-08-05  

---

## 1. Goals

| Goal | Success look |
|------|----------------|
| **Clarify product** | In 5–10 seconds visitors know what SwachhCity is |
| **Build trust** | Feels civic/real, not a toy or random SaaS template |
| **Convert** | Primary: Sign up / Log in to web; Secondary: “Get the app” (placeholders for now) |
| **Separate marketing from app** | Landing is public; dashboard stays behind auth |
| **Deploy-ready** | Works as site root `/` for free-tier domain |

### Non-goals (this phase)
- Shipping real Android/iOS APKs or store builds  
- Heavy animation libraries or video production budget  
- Multi-language CMS (English first; structure allows i18n later)  
- Collecting marketing leads via forms beyond signup  

---

## 2. Route & integration model

### 2.1 Current state
- `/` redirects into authenticated shell (`/home`)  
- Login/signup are under `/login`, `/signup` with `AuthLayout`  
- No public marketing surface

### 2.2 Target routing

```text
/                    → LandingPage (public, standalone layout — NO MainLayout sidebar)
/login               → Login (existing)
/signup              → Signup (existing)
/home, /issues, …    → Authenticated app (existing MainLayout)

Post-login redirect  → role-based (admin → /home or /my-issues; citizen → citizen home / issues)
Logged-in visit to / → optional “Go to dashboard” CTA instead of full hard redirect (prefer soft CTA on nav)
```

### 2.3 Layout shell for landing
Create **`LandingLayout`** (or page-owned chrome):
- Transparent → solid sticky top nav  
- No app sidebar  
- Footer with legal/demo links  
- Full bleed sections  

### 2.4 Links wiring

| Landing CTA | Destination |
|-------------|-------------|
| Log in | `/login` |
| Get started / Sign up | `/signup` |
| Open web dashboard | `/login` if guest; `/home` or `/my-issues` if session exists |
| Download Android | `#download` section; button **disabled or “Coming soon”** with toast/modal |
| Download iOS | same |
| How it works anchors | `#how-it-works`, `#features`, `#for-citizens`, `#for-authorities`, `#download`, `#faq` |
| Demo credentials | Optional collapsible on login only — not on landing (keep landing clean) |

### 2.5 SEO / share meta (Vite)
- `index.html` title: **SwachhCity — Report. Monitor. Clean.**  
- Meta description, Open Graph image (static asset under `public/og-swachhcity.png` — can add later)  
- Favicon tied to brand  

---

## 3. Brand & visual system (landing-specific)

### 3.1 Positioning
**Not** generic purple SaaS / cream-terracotta.  
**Is:** civic, environmental, India-first practical trust.

| Token | Role | Suggested use (aligns with app) |
|-------|------|----------------------------------|
| **Primary navy** `#0F2A59` | Authority, chrome, depth | Nav scrolled, sections, text |
| **Accent teal** `#0D9488` | Life / environment / CTA | Primary buttons, highlights |
| **Surface** `#F7F8FA` / white | Breathing room | Alternating section backgrounds |
| **Ink** `#101828` / `#344054` | Body & subheads | Long-form copy |

### 3.2 Typography
- **Display:** Poppins (already in app) — brand wordmark + section headlines  
- **Body:** Inter — paragraphs, captions  
- Scale: hero brand ~clamp 2.5rem–4rem; section H2 ~2rem; body 1–1.125rem; max measure ~65ch  

### 3.3 Photography / visual anchors
Landing needs **one real visual idea** (city + waste/environment context), not abstract mesh gradients as the hero.

**Preferred:**
- Full-bleed hero photograph: Indian urban street / riverbank cleanup / waste infrastructure **with careful treatment** (subtle dark gradient scrim for text)  
- Or soft documentary stills in “How it works” steps  
- Product UI screenshots (dashboard map, report flow) in a later section — device frames  

**Avoid:**
- Clipart emoji clusters  
- Stock neon night city clichés  
- Inset “floating card collage” as the only hero (hero should be edge-to-edge per brand rules)

### 3.4 Motion (2–3 intentional)
1. Sticky nav bg/blur fade on scroll  
2. Hero headline + CTA fade/slide-up once  
3. Section cards slight rise on enter (Intersection Observer; keep subtle)  
No infinite parallax, no confetti.

### 3.5 First viewport “hero budget”
First screen should contain **only**:
1. Brand: **SwachhCity**  
2. One headline  
3. One short supporting sentence  
4. CTA group (2 buttons max)  
5. One dominant visual plane (photo or map atmosphere)  

No stats strip, no partner logos, no feature pills in the hero.

---

## 4. Information architecture (page map)

```text
┌──────────────────────────────────────────────────────────┐
│  A. Sticky public nav                                     │
├──────────────────────────────────────────────────────────┤
│  B. Hero (brand + promise + CTAs + full-bleed visual)     │
├──────────────────────────────────────────────────────────┤
│  C. Problem (why this exists)                             │
├──────────────────────────────────────────────────────────┤
│  D. Solution overview (what SwachhCity does)              │
├──────────────────────────────────────────────────────────┤
│  E. How it works (3–4 steps)                              │
├──────────────────────────────────────────────────────────┤
│  F. Features grid (citizens + authorities split)          │
├──────────────────────────────────────────────────────────┤
│  G. Product proof (dashboard / map mock visual)           │
├──────────────────────────────────────────────────────────┤
│  H. Who it’s for (Citizen | Admin dual panels)            │
├──────────────────────────────────────────────────────────┤
│  I. Impact & outcomes (honest metrics framing)            │
├──────────────────────────────────────────────────────────┤
│  J. Get the app (download placeholders)                   │
├──────────────────────────────────────────────────────────┤
│  K. Web access CTA band                                   │
├──────────────────────────────────────────────────────────┤
│  L. FAQ                                                   │
├──────────────────────────────────────────────────────────┤
│  M. Final CTA + footer                                    │
└──────────────────────────────────────────────────────────┘
```

**Scroll depth rule:** Visitor should understand product by end of section **E**; convert by **K/M** even if they skip rest.

---

## 5. Section-by-section specification

### A. Sticky public nav
**Height:** ~64–72px  

**Left:** Wordmark **SwachhCity** (click → top)  
**Center / right (desktop):**  
- How it works → `#how-it-works`  
- Features → `#features`  
- For citizens → `#for-citizens`  
- Authorities → `#for-authorities`  
- Get the app → `#download`  

**Actions:**
- Secondary: **Log in** → `/login`  
- Primary: **Get started** → `/signup`  

**Mobile:** hamburger + drawer with same links + CTAs  
**States:** transparent over hero; solid white/navy on scroll  

---

### B. Hero (`#top`)
**Composition (one frame):**

| Element | Content |
|---------|---------|
| Brand | **SwachhCity** (hero-level, largest type after optional small wordmark in nav) |
| Headline | **Report waste. Track cleanup. Protect your city.** |
| Support | Environmental monitoring for citizens and municipal teams — photo reports, live maps, and accountable status updates. |
| CTA primary | **Start reporting** → `/signup` |
| CTA secondary | **Log in to web** → `/login` |
| Footnote | Free to explore · Works on phone & desktop |

**Visual:** full-bleed city/environment image; dark/left scrim for type legibility; **no** pill badges on the image.

**Optional micro line (below CTA, not hero clutter):** “Also coming to Android & iOS — join on web today.”

---

### C. Problem (`#why`)
**Headline:** Cities struggle when waste goes unseen.  
**Body (2–3 short paragraphs):**
- Illegal dumps, blocked drains, open burning, and polluted water often get reported late — or never traced to action.  
- Citizens lack a simple path; authorities lack a unified, geo-tagged queue.  
- Progress that is not visible is hard to trust.  

**Tone:** civic, factual — not alarmist.  
**Layout:** one column text + optional single large supporting image (not a card grid).

---

### D. Solution overview (`#solution`)
**Headline:** A shared platform for environmental reports.  
**Body:** SwachhCity connects people who notice a problem with teams who can fix it — location-aware, photo-backed, and status-tracked end to end.

**Three pillars (icons, not card-heavy; one row):**
1. **Report** — photo, GPS, category, description  
2. **Monitor** — map hotspots, filters, realtime status  
3. **Resolve** — department assignment, updates, cleanup confirmation  

---

### E. How it works (`#how-it-works`)
**Headline:** How SwachhCity works  
**Steps (horizontal desktop / vertical mobile):**

| # | Title | Copy |
|---|--------|------|
| 1 | Spot an issue | Dirty dump, drain, pollution — anything environmental around you. |
| 2 | Capture & report | Open web or app, add a photo, pin the location, submit in minutes. |
| 3 | Authorities act | Departments see, assign, and move statuses from reported → in progress → resolved. |
| 4 | Track impact | Maps and dashboards show what’s open and what’s cleaned. |

Footer line under steps: **No paperwork for simple reports. All you need is a phone number and a few taps.**

---

### F. Features (`#features`)
**Headline:** Built for real field use  
**Sub:** Citizen tools and authority tools in one system.

**Feature list (implementation map later):**

**Citizens**
- Photo + location reporting  
- My reports status trail  
- Hotspot map awareness  
- Notifications when status changes  
- Eco-oriented participation (Eco-Score where enabled)

**Authorities**
- Department queue & assignment  
- Status & priority workflows  
- Analytics & resolution KPIs  
- Issue chat / clarification threads  
- Heatmap-style geographic overview  

Present as **two-column checklists** or a restrained grid — avoid 12 tiny icon pills.

---

### G. Product proof (`#product`)
**Headline:** See your city as a living map of action  
**Content:**  
- Screenshot or mock of **dashboard + map** (use real production UI capture after deploy polish)  
- Caption: “Environmental hotspots and report lists stay in one place.”  

**Secondary screenshot strip (optional later):** Quick report flow · Assigned queue · Report detail  

---

### H. Audiences (`#for-citizens` / `#for-authorities`)
**Dual panel layout:**

**For citizens**  
- Title: Neighbours who care  
- Copy: Report dumps, pollution, and waste quickly. Follow cleanup without phone calls.  
- CTA: **Create a citizen account** → `/signup`  

**For authorities**  
- Title: Teams who clean  
- Copy: Prioritise by location and severity. Update status so residents see progress.  
- CTA: **Authority login** → `/login` (or contact note if invites-only later)  

---

### I. Impact framing (`#impact`)
**Headline:** Impact you can show  
**Important honesty:** Prefer **framework metrics** over fake exact tons until public data exists.

Suggested blocks (fill with live API later if desired):
- Reports filed on the platform  
- Reports resolved / cleanups marked complete  
- Neighbourhoods covered (wards/areas)  

Until live stats on landing: **illustrative** copy like:
> “Dashboards surface open reports, cleanups in progress, and resolved cases so progress is visible — not buried in offices.”

Do **not** invent “50,000 tons cleaned” without data.

---

### J. Get the app (`#download`)
**Headline:** Take SwachhCity with you  
**Sub:** Field reporting works best on mobile. Native apps are on the way — get notified by signing up on web today.

**Controls:**

| Button | Behaviour (phase 1) | Behaviour (later) |
|--------|---------------------|-------------------|
| **Android** | Renders as store-style button; **not attached to APK**. Click → toast/modal: *“Android app coming soon. Use the web app in the meantime.”* | Google Play / direct APK URL from env `VITE_ANDROID_DOWNLOAD_URL` |
| **iOS** | Same, “coming soon” | App Store `VITE_IOS_DOWNLOAD_URL` |
| **Use web on phone** | Opens `/signup` or `/login` | same |

**UI notes:**
- Use official-style Google Play / App Store **badge silhouettes** or custom branded buttons (check trademark usage; “Download for Android” text is safer than exact badge if unsure)  
- Show gray badge + **Coming soon** chip  
- QR code optional later (points to landing `#download` or web)

**Env placeholders (implementation):**
```env
VITE_ANDROID_DOWNLOAD_URL=
VITE_IOS_DOWNLOAD_URL=
VITE_MOBILE_COMING_SOON=true
```

---

### K. Web access band (`#open-web`)
Full-width navy or teal band (solid, not multicolour gradient noise):

**Copy:** Ready to report from your browser?  
**Primary CTA:** Get started free → `/signup`  
**Secondary:** Already registered? Log in → `/login`  

---

### L. FAQ (`#faq`)
Accordion (Radix already in project):

1. **Is SwachhCity free to use?** — Soft launch / demo: free for participants as configured by the operator.  
2. **Do I need the mobile app?** — No. Web works now; apps will extend offline-friendly field reporting later.  
3. **What can I report?** — Environmental and waste-related issues: dumps, pollution, drains, e-waste, green space damage, etc.  
4. **Who acts on reports?** — Municipal / environmental departments and assigned officers, depending on how your city instance is configured.  
5. **Is my location shared?** — Reports include location to enable field response; follow privacy policy of the operator.  
6. **How do officers use it?** — Login on web, filter assigned queues, update status, communicate on issues.  
7. **When will Android/iOS ship?** — Listed as coming soon; web remains the primary experience until stores are live.  

---

### M. Footer
**Columns:**
1. Brand blurb (1 sentence)  
2. Product links (How it works, Features, Download, FAQ)  
3. Access (Log in, Sign up, Help if public)  
4. Legal placeholders (Privacy, Terms — stub pages or external later)

**Bottom bar:** © year SwachhCity · Built for cleaner cities  

---

## 6. Copy bank (ready to implement)

### Brand name
**SwachhCity**

### Tagline options (pick one for hero)
1. **Report waste. Track cleanup. Protect your city.** ← recommended  
2. Environmental reports that authorities can act on  
3. From litter piles to live cleanup status  

### Supporting sentence
> Photo-backed environmental reports, maps of hotspots, and status updates connecting citizens with the teams that clean them up.

### Button labels (consistent)
- Get started  
- Log in  
- Open web app  
- Get the app (Android)  
- Get the app (iOS)  
- Coming soon  

### Do-not-use (tone hygiene)
- “Revolutionary AI platform that changes everything”  
- Overclaiming “smart city OS”  
- Fake customer logos  
- Forced emoji in headlines  

---

## 7. Responsive behaviour

| Breakpoint | Behaviour |
|------------|-----------|
| **&lt; 768px** | Stack hero text over image; drawer nav; single-column features; sticky bottom optional “Get started” only if it doesn’t fight mobile browser chrome |
| **768–1024** | Two-column how-it-works; dual audience panels |
| **&gt; 1024** | Max content width ~1120–1200px for text; hero still full bleed |

Touch targets ≥ 44px on download/login buttons.

---

## 8. Accessibility & performance

- Colour contrast WCAG AA on text over photo (use scrim)  
- Focus rings on nav and CTAs  
- FAQ accordion keyboard operable  
- Lazy-load below-fold images  
- Prefer one optimised hero image (WebP + fallback) under `public/landing/`  
- No blocking autoplay video in v1  

---

## 9. Auth & session logic on landing

```text
IF user has valid session:
  Nav primary button → "Go to dashboard" → role home route
  Hero secondary could say "Continue to dashboard"
ELSE:
  Nav → Log in / Get started
  Hero → Start reporting / Log in to web
```

Do **not** auto-bounce away from landing immediately; first-time visitors need to read. Exception: only if product owner prefers post-login always skip landing.

---

## 10. Content modules to produce before build

| Asset | Spec | Owner |
|-------|------|--------|
| Hero photo | 2400×1600+ WebP, urban environment relevant to India | Design/dev |
| Product screenshot | Dashboard with map (no private PII) | Dev capture |
| OG image | 1200×630 with logo + tagline | Design |
| App store badge graphics | SVG “Coming soon” variants | Design/dev |
| Optional logo mark | Leaves + city / clean typography only | Brand |

---

## 11. Implementation checklist (when we build)

### Files (proposed)
```text
frontend/apps/web/src/
  pages/LandingPage.jsx          # section composition
  layouts/LandingLayout.jsx      # optional if needed
  components/landing/
    LandingNav.jsx
    LandingHero.jsx
    LandingProblem.jsx
    LandingHowItWorks.jsx
    LandingFeatures.jsx
    LandingAudiences.jsx
    LandingDownload.jsx
    LandingFaq.jsx
    LandingFooter.jsx
  router.jsx                     # / → LandingPage; protect app routes
public/landing/                  # images
```

### Router change summary
1. Remove `index → Navigate /home`  
2. Add public `path="/"` → `LandingPage` **outside** `MainLayout`  
3. Keep app under `MainLayout` as today  
4. Ensure AuthLayout still gates `/home` etc.  

### Config
```env
VITE_ANDROID_DOWNLOAD_URL=
VITE_IOS_DOWNLOAD_URL=
VITE_MOBILE_COMING_SOON=true
```

### QA
- [ ] Anonymous can open `/` fully  
- [ ] CTAs hit `/login` and `/signup`  
- [ ] Logged-in sees dashboard CTA  
- [ ] Download buttons no broken file downloads  
- [ ] Anchors work with sticky nav offset  
- [ ] Mobile drawer close on navigate  
- [ ] Lighthouse: no layout blowout, reasonable LCP on hero  

---

## 12. Wireframe (text)

```text
┌─────────────────────────────────────────────────────────────┐
│ SwachhCity     How  Features  Citizens  App     [Log in][Go]│
├─────────────────────────────────────────────────────────────┤
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  FULL-BLEED VISUAL  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│▓▓  SwachhCity                                     ▓▓▓▓▓▓▓▓│
│▓▓  Report waste. Track cleanup. Protect your city.▓▓▓▓▓▓▓▓│
│▓▓  short sentence…                                ▓▓▓▓▓▓▓▓│
│▓▓  [ Start reporting ]  [ Log in to web ]         ▓▓▓▓▓▓▓▓│
├─────────────────────────────────────────────────────────────┤
│ Why cities need better environmental reporting              │
│ paragraph…                                                  │
├─────────────────────────────────────────────────────────────┤
│ How it works                                                │
│ (1) Spot → (2) Report → (3) Act → (4) Track                 │
├─────────────────────────────────────────────────────────────┤
│ Features         |      Authority tools                     │
├─────────────────────────────────────────────────────────────┤
│        [ Dashboard / map product visual ]                   │
├─────────────────────────────────────────────────────────────┤
│  Citizens panel  |  Authorities panel                       │
├─────────────────────────────────────────────────────────────┤
│ Get the app                                                 │
│ [Android · Coming soon] [iOS · Coming soon] [Use web]       │
├─────────────────────────────────────────────────────────────┤
│ FAQ accordion                                               │
├─────────────────────────────────────────────────────────────┤
│ Final CTA band                                              │
│ Footer                                                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 13. Success metrics (post-deploy)

| Metric | How to measure (later) |
|--------|-------------------------|
| Landing → signup rate | Analytics events on CTAs |
| Landing → login rate | Same |
| Download click (intent) | Event on `#download` buttons even if coming soon |
| Bounce under 10s | Traffic analytics |

---

## 14. Implementation phases

| Phase | Deliverable |
|-------|-------------|
| **P1** | Routing + skeleton LandingPage + nav/footer/hero + how-it-works + dual CTAs to auth | **Done 2026-08-05** |
| **P2** | Features, audiences, FAQ, download section with coming-soon behaviour | **Done 2026-08-05** |
| **P3** | Real photography / OG image, scroll polish, session-aware “Go to dashboard” | **Done** (Unsplash hero; session CTAs; OG meta basic) |
| **P4** | Wire real app download URLs from env when binaries/stores exist | Pending |

---

## 15. Decision log

| Decision | Choice | Reason |
|----------|--------|--------|
| Root URL | Public landing | Marketing + discoverability for free deploy domain |
| Mobile apps | Placeholder only | No binaries yet; avoid fake downloads |
| Stats on landing | Soft / story-based until real public metrics API | No fabricated impact numbers |
| Design language | Navy + teal + documentary photo | Matches product UI & civic trust |
| Hero content | Brand + one headline + one sentence + 2 CTAs | First-viewport budget / brand strength |

---

## 16. Next step

When ready to implement, start with **Phase P1**:  
`LandingPage` at `/`, `LandingNav` + hero + how-it-works + wiring to `/login` and `/signup`.

**Command to begin build:**  
“Implement the SwachhCity landing page per `docs/planning/LANDING_PAGE_PLAN.md`.”

---

**End of plan.**
