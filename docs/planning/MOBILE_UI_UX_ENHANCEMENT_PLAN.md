# Mobile UI/UX Enhancement Plan (End-to-End)

## Product scope (locked)

- **Ship from:** `frontend/apps/mobile/lib` — the app currently running on device.
- **Out of scope:** merging the nested fork `frontend/apps/mobile/mobile/` (chat / Neta dashboard / extra AI).
- **Preserve identity:** primary `#4A90E2`, teal secondary, light gray canvas, Lucide icons, civic copy. No purple/indigo gradients, no cream+terracotta “AI landing” look, no glow stacks, no decorative mesh backgrounds.

## Design principles

1. **Honest UI** — every control either works or is removed/hidden until ready.
2. **One product language** — shared type, spacing (4-pt), radii, AppBar, bottom nav, status chips.
3. **Complete the loop** — Feed ↔ Detail ↔ Map ↔ Report ↔ Profile/My Reports.
4. **Feel fast** — skeletons, pull-to-refresh, compressed images, no giant base64 JSON when avoidable.
5. **Professional, not “redesigned”** — refine layouts; do not invent a new brand.

## Phases

| Phase | Theme | Outcome |
|-------|--------|---------|
| **A — Truth** | Session, real profile, My Reports, hide fake chrome | Trustworthy shell |
| **B — Feed & detail** | Card anatomy, issue detail, map sheet, search/sort | Complete social loop |
| **C — Report & media** | Focused report, compress/upload, success, no GPS jitter | Reliable create flow |
| **D — System** | Tokens, typography, shared components, skeletons, a11y | Coherent design system |

## Explicitly out of scope

- Full visual rebrand or dark mode
- Purple/neon/glassmorphism aesthetics
- Merging Neta/chat fork
- Real push notification infrastructure
- Backend DSA / admin web rewrites

## Verification

After each phase: hot-restart on device; smoke login → create report → open from feed/map → My Reports → logout/login.

## Implementation status

Implemented on `frontend/apps/mobile/lib` (Phases A–D). Hot-restart the app and smoke-test the flows above.
