# Project accuracy and link audit

Audit date: 2026-12-24
Scope: `src/data/projects.ts`, `src/data/minddo.ts`, `src/components/MinddoShowcase.tsx`, and `src/components/minddo/`.
Method: Unauthenticated public `GET` requests (via `curl` following redirects), GitHub REST API repository/language/README endpoints, and YouTube oEmbed. No authenticated requests; no live link checks added to CI.

No confirmed factual errors or broken links were found. No edits were made to `src/data/projects.ts` or `src/data/minddo.ts`.

## Summary table

| Project | Year | Route / URL | Status | Destination identity | Notes |
| --- | --- | --- | --- | --- | --- |
| MindDo.ai Showcase (`minddo`) | 2026 | `/projects/minddo` (local route `src/app/projects/minddo/page.tsx`) | Local route | MindDo case study (`MinddoShowcase`) | `githubUrl` is empty; no public source repo linked |
| MindDo.ai Showcase | 2026 | `https://www.youtube-nocookie.com/embed/_IFdL_suGr0` | 200 (oEmbed 200) | "MindDo AI Student Showcase - Demo" by Olric Z | Embed endpoint reachable; no redirects |
| MindDo.ai Showcase | 2026 | `https://www.youtube-nocookie.com/embed/vf6gnGhu7rk` | 200 (oEmbed 200) | "MindDo Scaling Demo" by Olric Z | Embed endpoint reachable; no redirects |
| Foxy Scout (`foxy-scout`) | 2026 | `https://github.com/frxyoz/Foxy-Scout` | 200 | `frxyoz/Foxy-Scout` (public, active) | Created 2026-11-11, pushed 2026-12-22; no redirects |
| gz-metro (`gzmetro`) | 2026 | `https://github.com/frxyoz/gz-metro` | 200 | `frxyoz/gz-metro` (public, active) | Created 2026-06-14, pushed 2026-06-22; no redirects |
| gz-metro (`gzmetro`) | 2026 | `https://gzmetro.olriczeng.com` | 200 | "Guangzhou Metro Map History" | Final URL `https://gzmetro.olriczeng.com/` |
| Luminary (`luminary`) | 2025 | `https://github.com/tnt07-t/luminary-backend` | 200 | `tnt07-t/luminary-backend` (public, active) | Created 2025-11-23, pushed 2026-07-08; no redirects |
| Luminary (`luminary`) | 2025 | `https://www.youtube.com/watch?v=ZEVsYJFX-Fc` | 200 (oEmbed 200) | "Luminary Video Demo" by Kaylee | No redirects |
| NoteForm (`noteform`) | 2024 | `https://github.com/frxyoz/noteform` | 200 | `frxyoz/noteform` (public, active) | Created 2023-09-09, pushed 2025-09-01; no redirects |

## Project-by-project findings

### MindDo.ai Showcase (`minddo`)
- Links:
  - Local case study href `/projects/minddo` resolves to `src/app/projects/minddo/page.tsx`.
  - In-page links in `MinddoShowcase.tsx` use `/#projects`, `/#contact`, `#minddo-title`, and `#<section.id>` matching `SECTIONS` in `src/data/minddo.ts`.
  - `demoVideo` (`_IFdL_suGr0`) and `scalingVideo` (`vf6gnGhu7rk`) return HTTP 200 on both the `youtube-nocookie.com/embed/` URLs and YouTube oEmbed (`MindDo AI Student Showcase - Demo` and `MindDo Scaling Demo`, author `Olric Z`).
  - Example URLs inside `src/components/minddo/SsrfGuard.tsx` (`https://my-project.vercel.app`, `http://169.254.169.254/...`, `http://redis.minddoai.svc.cluster.local:6379`, `https://looks-fine.example`) are diagram illustrations, not rendered links.
- Internal consistency:
  - `artifacts` lists 9 table rows covering 11 individual files (`screenshot.png`, `fullpage.png`, `demo.webm`, `showcase_video.mp4`, `showcase_video_zh.mp4`, `captions.vtt`, `captions_zh.vtt`, `qr.png`, `flyer.png`, `flyer.pdf`, `showcase.json`), matching the lede ("eleven files").
  - `clipMetrics` (`1 to 4 workers`, `Jobs completed`, `Scale-down`) match labels in `awsLoad` (`17 s`, `20 / 20`, `3.3 min`).
  - `cost` items sum consistently: `$0.005 + $0.018 + $0.000 = $0.023`.
  - Stack and year (`2026`, AWS, k3s, KEDA, Postgres/Supabase, Celery) match between `src/data/projects.ts` and `src/data/minddo.ts`.
- Limitations: No public GitHub repository is linked (`githubUrl: ''`), so AWS load-test metrics, commit SHAs (`aa86801`, `7ea965b`, `06a2b5e`, `c94a494`), and code-line counts cannot be independently verified from public sources. Preserved as first-party claims without contrary evidence.

### Foxy Scout (`foxy-scout`)
- Repository: `frxyoz/Foxy-Scout` is public and not archived (`created_at: 2026-11-11`, `pushed_at: 2026-12-22`).
- Stack & scope: README confirms "built with Rust, Tauri, React and TypeScript" and Football Manager save scouting (FM24, FM26, FM27). GitHub languages confirm TypeScript and Rust as the top two languages.
- Date, award, mock image: Year `2026` matches repo timestamps; `award: null`; `/projects/foxy-scout.webp` exists under `public/projects/`.

### gz-metro (`gzmetro`)
- Repository: `frxyoz/gz-metro` is public and not archived (`created_at: 2026-06-14`, `pushed_at: 2026-06-22`).
- Live site: `https://gzmetro.olriczeng.com` returns HTTP 200 (title `Guangzhou Metro Map History`) and matches the link in the repo README.
- Stack & scope: README confirms MapLibre GL JS, temporal GeoJSON (`data/guangzhou_metro_temporal.geojson`), and OpenStreetMap geometry. Live page HTML confirms `maplibre`, `carto`, `geojson`, `1997`, and `2026` (29-year span).
- Date, award, mock image: Year `2026` matches repo timestamps; `award: null`; `/projects/gzmetro.webp` exists under `public/projects/`.

### Luminary (`luminary`)
- Repository: `tnt07-t/luminary-backend` is public and not archived (`created_at: 2025-11-23`, `pushed_at: 2026-07-08`), crediting "Olric Zeng and Tran Tran".
- Demo video: `https://www.youtube.com/watch?v=ZEVsYJFX-Fc` returns HTTP 200 and oEmbed title `Luminary Video Demo` by `Kaylee`.
- Stack, award & scope: README confirms Python, Flask, SQLAlchemy, Docker, and "Won *Best Overall* in the 2025 Hack Challenge."
- Limitations: `GCP` deployment and the "AppDev" prefix in the award label are not stated in the backend README (which shows `docker-compose up -d`). Preserved as historical claims without contrary evidence. Mock image `/projects/luminary.webp` exists.

### NoteForm (`noteform`)
- Repository: `frxyoz/noteform` is public and not archived (`created_at: 2023-09-09`, `pushed_at: 2025-09-01`). GitHub repo metadata lists homepage `https://apps.apple.com/us/app/noteform/id6471383301` (not currently linked on the portfolio card; not added).
- Stack & scope: README confirms Flutter (Dart), Mediapipe, and Firebase for piano hand posture analysis (README also mentions a Flask/Render backend omitted from the card summary).
- Limitations: The award `1st Place — IgniteCS Programming Expo 2024` is not stated in the repository README. Year `2024` falls within the repo's 2023–2025 active span. Preserved as historical/personal claims without contrary evidence. Mock image `/projects/noteform.webp` exists.

## Limitations of this audit
- Automated `GET` and oEmbed checks confirm endpoint availability and metadata identity, not full video playback, interactive UI flows, or private/external source materials.
- GitHub REST API calls were unauthenticated; no rate-limit or auth errors occurred during this run.
- `MindDo` source code and AWS artifacts are not public and were only checked for internal consistency.
- `docs/project-audit.md` records a point-in-time snapshot as of 2026-12-24.
