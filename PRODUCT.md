# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: a mixed audience arriving at two different speeds, on the same surface.**

- **Recruiters and university-pipeline sourcers.** Arriving from a resume link, LinkedIn, or a
  referral. On a clock, doing a fast pass over many candidates. They need to place Olric in a
  bucket in roughly twenty seconds and move on.
- **Engineering hiring managers and interviewers.** Arriving with more intent, often with the
  resume already open, looking for evidence of depth. They will read a case study end to end if
  it earns it — the MindDo page at `/projects/minddo` is written on that assumption and runs to
  eleven sections with interactive diagrams.

Both land on the same home page. It has to survive the skim and reward the reader, and neither
group can be served by making the other's experience worse.

## Product Purpose

A personal portfolio for Olric Zeng, a Computer Science student at Cornell, presenting real
engineering work to people evaluating him for internships and roles.

**Success is being remembered.** Not a form submission, not a resume download, not a completed
read — those are all available and none of them is the goal. The site succeeds when a visitor
recalls Olric by name later, when a role opens or a referral comes up. That makes distinctiveness
a functional requirement rather than decoration, and it means conversion metrics are the wrong
instrument for judging this surface.

## Positioning

The work itself is the differentiator, and specifically its *depth relative to career stage*. The
MindDo case study documents a deployed distributed system — queue/worker separation, KEDA
autoscaling on queue depth, four self-found security holes including an SSRF into the EC2 metadata
endpoint, and measurements the author disqualifies when they turn out to be wrong. That is
graduate-level systems reasoning presented by an undergraduate, and it is not something a
neighboring student portfolio could truthfully copy.

The secondary position is range: backend and infrastructure (REST APIs, data models, Kubernetes,
Postgres) and frontend (React, Flutter) in the same person, evidenced on both sides.

## Operating Context

- **Entry is rarely the home page's top.** Deep links to `/projects/minddo` circulate on their own,
  from a resume or a message. Every route has to introduce itself.
- **Evaluation happens alongside other tabs.** A resume PDF, a LinkedIn profile, a GitHub account,
  and four other candidates' sites. The visit is comparative and interruptible.
- **The resume is a parallel artifact, not a downstream one.** `/resume.pdf` is served from the
  site and also circulates independently; the two must not contradict each other.
- **Live production site** at `https://olriczeng.com`, deployed on Vercel with Analytics and Speed
  Insights active.

## Capabilities and Constraints

**Routes**

- `/` — travel ID, clickable star stories, project collection, experience receipt,
  expandable personal interests, contact postcard, and scroll-traced signature outro. MindDo links to its standalone
  case study; the other four projects use a native dialog with Escape, arrow-key
  navigation, focus trapping, and focus restoration. The homepage is implemented in
  `TravelPortfolio.tsx`.
- `/projects/minddo` — a standalone long-form engineering case study with its own sticky table of
  contents, seven interactive SVG diagrams, and an embedded demo video.

**Technical**

- Next.js 16 App Router, React 19, TypeScript, Tailwind v4 (CSS-based `@theme`, no
  `tailwind.config.ts`), and framer-motion.
- Content lives in `src/data/` (`profile.ts`, `projects.ts`, `minddo.ts`) separated from
  presentation. New project entries are data edits.
- Contact form posts to Formspree via `NEXT_PUBLIC_FORMSPREE_KEY`.
- The current theme uses the system cursor. The former custom cursor and tunnel entrance
  are retained as unused components and are not mounted by the root layout.
- Archivo and Special Elite are loaded locally through `next/font/local`.

**Undecided / open**

- Whether other projects get MindDo-depth standalone case study pages, or whether MindDo stays the
  single deep artifact. Currently MindDo is the only one; the other four live in the overlay.

## Brand Commitments

**Binding — must be preserved by any future work:**

- **The scroll-traced signature.** The original SVG artwork now lives in
  `src/data/signature.ts`, used by the static ID signature and a scroll-traced
  ending in `SignatureOutro.tsx` that fades into the closing social links. The user named this explicitly
  as fixed. It is the site's single most memorable moment and, given that success is defined as
  being remembered, it is load-bearing rather than ornamental.
- **Factual content.** The timeline (SiteFit, Hack4Impact, Cornell, Coding Mind), the three awards, org
  names and logos, the MindDo measurements. All real and verified. Nothing here may be embellished,
  softened, rounded, or padded with invented context.

**Visual authority:**

The current visual identity is Paper Trails: a personal scrapbook with a filled ID card,
cream paper, pastel stars, an experience receipt, cloth buttons, and cut-paper flowers.
Gently moving hero stars reveal information on click. The user requires an independent
identity without artist, album, or borrowed slogan references.
The implemented visual system is recorded in `docs/THEME.md` and `src/design/tokens.ts`.
The signature artwork and factual-content commitments remain binding.

**Voice.** First person, plain, specific. Measured claims with the caveats attached — the case
study reports a benchmark number it then disqualifies, and states which results prove nothing.
Marketing register was deliberately removed from the site's copy in a prior pass. Do not
reintroduce it.

## Evidence on Hand

**Real and verifiable:**

- **MindDo AI** (2026) — deployed on AWS, k3s on a t3.large. Measured: 20/20 jobs under load test,
  1→4 worker scale-up in 17 s, 18.9 min queue drain, 257 s median per job, 102.7 s uncontended
  baseline, ~$0.023 per showcase. Demo video embedded from YouTube. Full case study at
  `src/data/minddo.ts` and `src/components/minddo/`.
- **gz-metro** (2026) — Network History, 1997–2026. Live at
  `gzmetro.olriczeng.com`. MapLibre GL over a temporal GeoJSON of real track geometry; 19 lines
  and 140 stations, each filtered by its own opening and closing date.
  Source: `github.com/frxyoz/gz-metro`.
- **Luminary** (2025) — Study Tracker App. *Best Overall App, AppDev Hack Challenge 2025.*
  Source: `github.com/tnt07-t/luminary-backend`.
- **Boroughs** (2025) — NYC Housing Compatibility Finder. *#1 Live Right Award, Cornell Claude
  Hackathon, 100+ participants.* Source: `github.com/aayanhussainw07/Boroughs`.
- **NoteForm** (2024) — iOS Piano Hand Posture Analyzer. *1st Place, IgniteCS Programming Expo
  2024.* Source: `github.com/frxyoz/noteform`.
- **Coding Mind internship** (2024) — AI nutrition app, Flutter/Firebase/Flask, classifying 100K+
  food items.
- **SiteFit internship** (2026) — Software Engineering Intern, recorded in
  `src/data/profile.ts`, with the organization logo at `public/sitefit.webp`. Responsibilities
  and results are not specified in that timeline entry; do not invent them.
- Resume at `/resume.pdf`. Screenshots in `public/`. Org logos for SiteFit, Hack4Impact, Cornell,
  Coding Mind.

**Absences future work must not fabricate:**

- No testimonials, references, quotes, or endorsements from anyone.
- No traffic, user, or download numbers for any project.
- No public repository for MindDo (`githubUrl` is deliberately empty).
- No professional employment beyond the listed SiteFit and Coding Mind internships and the
  Hack4Impact role.
- No claim that any project has real users. MindDo's load numbers come from a synthetic load
  generator, and the case study says so.

## Product Principles

1. **Two reading speeds, every surface.** A twenty-second skim and a twenty-minute read have to
   both succeed on the same page. Depth is layered underneath the skim, never placed in front of
   it as a toll.
2. **Memorability is the metric.** Success is recall, not conversion. When a choice is between
   safe and distinctive, distinctive is the correct answer — and a design that merely avoids
   mistakes has failed the actual brief.
3. **Every claim survives a follow-up question.** The work is real, so it is stated plainly with
   its limits attached. Overstatement is a bigger risk to credibility here than understatement,
   because the audience interviews people for a living.
4. **The engineering is the content.** Evidence of how something was built and reasoned about
   outranks a description of what it does. Show the decision, the failure, and the correction.
5. **Every route is an entry point.** Deep links circulate independently; no page may assume the
   visitor arrived through the home page or read anything before it.

## Accessibility & Inclusion

No product-specific standard has been established. Baseline expectations apply: keyboard operation
of the project overlay (already implemented), sufficient contrast, and respect for reduced-motion
preferences.

Reduced-motion handling uses `prefers-reduced-motion` in `src/app/globals.css` and
`useReducedMotionSafe.ts`. The discovery stars stop moving and the signature is fully
visible when reduced motion is requested. Each hero star has its own selected state and an anchored, viewport-safe note. Star
stories support keyboard activation, Escape dismissal, and focus restoration. The outro
links remain inert during the signature trace and become available as the outro appears. Native project dialogs preserve modal focus behavior. The contact
form retains success, sending, and error states with a direct email fallback. This records
implementation evidence, not a claim of complete accessibility certification.
