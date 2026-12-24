<div align="center">
  <img src="src/app/icon.svg" width="64" height="64" alt="" />
  <h1>Olric Zeng · Portfolio</h1>
  <p><a href="https://olriczeng.com">olriczeng.com</a> · <a href="https://github.com/frxyoz">GitHub</a> · <a href="https://linkedin.com/in/olriczeng">LinkedIn</a></p>
  <p>Next.js 16 · React 19 · TypeScript · GSAP · Motion · Lenis</p>
</div>

---

A personal portfolio for Olric Zeng, a Computer Science student at Cornell University. The **Paper Trails** design uses a travel ID, pastel stars, paper project cards, an experience receipt, a contact postcard, and original signature artwork.

## Routes

| Route | Content | Entry point |
| :--- | :--- | :--- |
| `/` | Travel ID, interactive stars, projects, experience photos, education, skills, contact, signature outro | [`TravelPortfolio.tsx`](src/components/TravelPortfolio.tsx) |
| `/projects/minddo` | Engineering case study with architecture, request lifecycle, autoscaling, security, reliability, performance, and cost | [`MinddoShowcase.tsx`](src/components/MinddoShowcase.tsx) |
| `/interests` | Soccer, games, music, and food | [`InterestsPage.tsx`](src/components/InterestsPage.tsx) |
| `/resume.pdf` | Downloadable résumé | [`public/resume.pdf`](public/resume.pdf) |

MindDo has a dedicated case study. The other cards open a project viewer with stack roles, awards, repository links and available demos. Receipt entries with photos open an album. Both viewers support swiping and arrow keys. The hero stars retain playful interactions; their personal story notes are currently disabled by `HERO_STAR_STORIES_ENABLED` in `TravelPortfolio.tsx`.

## Portfolio checks

Run `npm run build && npm run test:portfolio` after installing dependencies. The tests read the generated HTML, sitemap, and robots file from `.next/server/app` and exercise the intro bootstrap without a browser. Rebuild after source changes to avoid testing stale output.

For browser checks against the production server, install Playwright's browsers once and run the end-to-end suite:

```sh
npx playwright install chromium webkit
npm run test:e2e
```

`npm run test:e2e` runs the Playwright suite in `e2e/` in Chromium and WebKit against `npm run start -- -H 127.0.0.1 -p 3100` (single worker, no stale server reuse). Screenshots and test reports are written under ignored `coverage/`.

### CI workflow

[`.github/workflows/portfolio.yml`](.github/workflows/portfolio.yml) runs on `push` and `pull_request` on `ubuntu-latest` with `contents: read`, `persist-credentials: false`, no secrets, and a 25-minute timeout (Node.js 22 with npm cache, Python 3.12).

- **Blocking checks:** `npm ci`, `npm run lint`, `npm run build`, `npm run test:portfolio`, `python3 -B -m unittest discover -s scripts`, `npx playwright install --with-deps chromium webkit`, and `npm run test:e2e` (`playwright.config.ts` manages the server on port 3100). Any failure in these steps fails the job.
- **Non-blocking audits:** `npm audit` and `npm audit --omit=dev` run with `continue-on-error: true` to report advisories without failing the workflow.
- **Failure artifacts:** On job failure, `coverage/playwright`, `coverage/playwright-report`, and `coverage/screenshots` are uploaded as `playwright-failure-artifacts` with a 7-day retention (`if-no-files-found: ignore`).
- **Scope:** The workflow does not probe external project links or deploy.

## Local development

**Requirements:** Node.js **20.9.0 or newer**, as required by the installed Next.js version, and npm. The repository includes `package-lock.json`; use `npm ci` for a reproducible install.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

The portfolio does not require a local database, authentication provider, or the infrastructure described in the MindDo case study. That page documents a separate project.

### Commands

| Command | Purpose |
| :--- | :--- |
| `npm ci` | Install the dependency versions recorded in the lockfile |
| `npm run dev` | Start the Next.js development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production build, including Next.js TypeScript validation |
| `npm start` | Serve an existing production build locally |
| `npx tsc --noEmit` | Run TypeScript checking separately |

There is currently no automated browser-test suite or `npm test` script. Use the manual checks below alongside lint and build.

### Contact configuration

The only application environment variable currently referenced in `src/` is:

| Variable | Required? | Value |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_FORMSPREE_KEY` | Optional | The **full Formspree submission URL**, despite the variable's name |

To enable the postcard form, create `.env.local` in the repository root:

```dotenv
NEXT_PUBLIC_FORMSPREE_KEY=https://formspree.io/f/REPLACE_WITH_FORM_ID
```

Replace the example with the real endpoint. When the variable is absent, the postcard displays a direct email link instead of a form.

The browser posts JSON containing `name`, `email`, and `message` directly to the endpoint. The UI includes sending, success, and error states, plus a direct email fallback. Delivery still needs to be verified against the configured Formspree account.

`NEXT_PUBLIC_` values are included in the browser build. Use the public submission endpoint here; keep private credentials out of this variable. Restart development after changing environment values, and rebuild or redeploy production for changes to take effect. `.env*` files are ignored by Git.

## Content editing

Most structured content lives in [`src/data/`](src/data), with shared shapes in [`src/types/index.ts`](src/types/index.ts). Some visible identity and contact copy also lives directly in components.

| Information | Where to edit | Notes |
| :--- | :--- | :--- |
| Institution, degree, coursework | [`profile.ts`](src/data/profile.ts) | `current: true` displays “Taking now” |
| Technical skills | [`profile.ts`](src/data/profile.ts) | Grouped by category; icon mapping is in `SkillMark.tsx` |
| Roles, organizations, dates, experience photos | [`profile.ts`](src/data/profile.ts) | Drives the receipt and photo previews |
| Social links and résumé URL | [`profile.ts`](src/data/profile.ts) | Shared by contact and closing components |
| Projects, repository links, thumbnails, stack | [`projects.ts`](src/data/projects.ts) | Drives the homepage project collection |
| MindDo facts, measurements, tables, video URLs | [`minddo.ts`](src/data/minddo.ts) | Narrative also lives in `MinddoShowcase.tsx` and the diagram components |
| Original signature paths | [`signature.ts`](src/data/signature.ts) | Shared by the ID and scroll-traced outro; preserve the artwork |
| Visible ID fields, contact address, hero story copy | [`TravelPortfolio.tsx`](src/components/TravelPortfolio.tsx) | These are not all derived from `profile.ts` |
| Receipt email address | [`ExperienceReceipt.tsx`](src/components/ExperienceReceipt.tsx) | Update alongside the contact postcard if the address changes |
| Résumé document | [`public/resume.pdf`](public/resume.pdf) | Replace the PDF at the same path to preserve existing links |
| Default title, description, domain | [`layout.tsx`](src/app/layout.tsx) | Route-specific metadata lives in the relevant `page.tsx` |
| Social preview artwork and text | [`SocialImage.tsx`](src/components/SocialImage.tsx) | Used by the Open Graph and Twitter image routes |
| Sitemap and crawler configuration | [`sitemap.ts`](src/app/sitemap.ts), [`robots.ts`](src/app/robots.ts) | Domain is explicitly configured in these files |

### Local résumé PDF sync

Requires Git and Python 3.9+. The optional local hook copies only the committed PDF at `HEAD` from a separate source Git repository into this checkout's existing tracked `public/resume.pdf`. It stores its hook and settings in the source repository's Git metadata and never compiles TeX, stages, commits, pushes or deploys. The portfolio PDF is updated without staging, so a later portfolio commit and deploy publishes the new public PDF. Commit the built PDF with its source to trigger an update.

Setup:

```sh
python3 scripts/resume_sync.py install "/path/to/resume-source" "resume.pdf" "/path/to/portfolio"
```

Manual sync and removal:

```sh
python3 scripts/resume_sync.py sync "/path/to/resume-source"
python3 scripts/resume_sync.py uninstall "/path/to/resume-source"
```

`install` seeds the portfolio PDF immediately. The PDF argument must be one root-level `.pdf` filename. Custom `core.hooksPath` values, unrelated hooks and modified hooks are refused. If sync reports a conflict from staged or manual portfolio edits, restore `public/resume.pdf` to the committed portfolio version or the last synced bytes, then rerun `sync`. If the destination checkout is moved or replaced, run `install` again explicitly.

```sh
python3 -B scripts/test_resume_sync.py -v
```

### Adding a project

1. Add an entry to `projects` in `src/data/projects.ts` using the `Project` type.
2. Give it a stable `id`, name, year, specific description, accurate stack roles, and a real destination.
3. Add a thumbnail under `public/projects/` and set `mockImage` to its public URL, for example `/projects/example.webp`.
4. Use `href` for a dedicated page; otherwise the viewer shows `githubUrl`, `liveUrl` and `demoVideo` links when available.
5. Add or update image provenance in [`docs/project-images.json`](docs/project-images.json).
6. Check the card at mobile and desktop sizes, then open its destination.

`liveUrl`, `demoVideo`, descriptions, awards, and stack details exist in the data model but are not all rendered by the current homepage cards. Adding one of those fields alone does not create a new visible control or detail panel.

MindDo's empty `githubUrl` is intentional: no public repository is provided, and its `href` points to the case study. Do not replace it with a guessed repository URL.

### Adding experience photos

Each timeline entry can include `photos` with `src`, `alt`, `caption`, and an optional `aspectRatio`. Use `photoLayout: 'portrait'` for a portrait-oriented spread.

- `photos: []` hides the photo preview for that entry. AWS and Cornell currently use this intentionally.
- Omitting `photos` invokes three placeholder cards. Set the field explicitly for a finished entry.
- Use accurate alt text and identify concepts or generated images as such.
- Record provenance in [`public/experience/image-sources.json`](public/experience/image-sources.json).

## Information to review before merging

These are review items, not claims that the current information is wrong. Verify against your résumé and original project evidence.

### Verify existing information

- [ ] **Résumé:** `public/resume.pdf` is the version you want recruiters to download; names, dates, titles, links, and project claims agree with the site.
- [ ] **Incoming AWS role:** “Incoming 2027” and “Software Development Intern” match the confirmed offer and wording you want public.
- [ ] **Experience dates:** SiteFit's `2026` date and both `2025 — present` entries still describe your status accurately.
- [ ] **Coursework:** the five entries marked “Taking now” still belong to your current term. Remove `current: true` when a course is completed.
- [ ] **Contact identity:** the Gmail address, GitHub account, LinkedIn profile, are correct and public as intended.
- [ ] **SiteFit destination:** the current organization link goes to a LinkedIn profile. Confirm that is the intended public destination.
- [ ] **Project destinations:** all four non-MindDo project sheets link to the intended public repositories; capitalization and repository visibility are correct.
- [ ] **MindDo evidence:** demo and scaling videos are playable; benchmark conditions and limitations remain attached to the reported numbers.
- [ ] **Image accuracy:** experience images are approved for public display, and generated UI concepts remain distinguishable from product screenshots.
- [ ] **Contact delivery:** either the email-only postcard is intentional, or the configured Formspree endpoint delivers a test message to the right inbox.
- [ ] **Domain and sharing:** `olriczeng.com`, social previews, sitemap URLs, and the Google verification file belong to the intended deployment.

### Optional information to supply

None of these is required to build or merge the site. Add them only when useful and accurate; they require presentation changes if there is no existing visible field.

| Information | Why it could help | Current state |
| :--- | :--- | :--- |
| Expected graduation month and year | Gives recruiting readers a clear academic timeline | No field in the current education model |
| Month-level experience dates | Clarifies internship duration and overlapping roles | Timeline uses year-level strings |
| Your contribution to each team project | Distinguishes your work from the team's overall result | Project data has no dedicated ownership field; MindDo states its role separately |
| Concrete responsibilities or outcomes for roles | Adds evidence beyond titles and organization names | Receipt currently presents titles and dates |
| Public demos for other projects | Lets visitors try work where a deployment exists | The viewer links to the gz-metro site and Luminary demo |
| Additional real screenshots | Adds evidence where you have approved source material | Some entries intentionally have no photo preview |
| Reuse/license decision for this repository | Makes permissions clear to readers of the code | No root project license is currently included |

Do not invent impact metrics, testimonials, user counts, responsibilities, dates, or links to fill these gaps. An intentional absence is preferable to an unsupported claim.

## Design system

| Material or color | Value | Use |
| :--- | :--- | :--- |
| Paper | `#faf3df` | Main surface |
| Card stock | `#f1e7ca` | Paper objects |
| Receipt paper | `#fffdf5` | Experience receipt |
| Brown ink | `#352c23` | Primary text |
| Muted ink | `#71634e` | Secondary text |
| Rose ink | `#99506a` | Accent |
| Blue / pink / sage / mustard | `#69bec7` / `#edb9c1` / `#bdd4ae` / `#dfb64e` | Stars and accent shapes |
| Outro | `#c9bfdc` | Closing surface |

| Typeface | Role |
| :--- | :--- |
| Archivo | Display and body text |
| Special Elite | Document-style lettering |
| Share Tech Mono | Experience receipt |

All fonts are self-hosted. Browser font files use WOFF2; the retained TrueType files support generated social images. Share Tech Mono is loaded by the homepage experience component.

The palette and type rules are documented in [`DESIGN.md`](DESIGN.md); CSS variables live in [`globals.css`](src/app/globals.css), and engineering diagram tokens live in [`src/design/tokens.ts`](src/design/tokens.ts).

### Design constraints

The repository's [`AGENTS.md`](AGENTS.md) applies to future edits:

- Preserve the scrapbook identity, original signature artwork, and factual content.
- Keep necessary UI labels concise and provide accessible names where appropriate.
- Do not add slogans, taglines, marketing filler, decorative captions, or unsolicited introductory copy.
- Do not add instructions for obvious interactions.
- Do not add section navigation or a hero call to action unless explicitly requested.

## Motion, sound, and accessibility

GSAP handles paper and star motion. Motion handles component transitions and the signature outro. Lenis uses GSAP's ticker to coordinate desktop smooth scrolling with scroll-linked animation.

- Smooth scrolling is enabled for fine-pointer, hover-capable devices without a reduced-motion preference. Touch scrolling remains native.
- Motion hooks and styles account for `prefers-reduced-motion`. Verify the reduced-motion experience whenever changing an animation.
- The root layout includes a skip link to `#main`.
- Experience previews support pointer and focus interactions, with Escape dismissal.
- Tactile effects use the Web Audio API. The sound toggle stores its preference in local storage under `portfolio-sound`.
- Contact fields have visible labels, native required-field validation, and status feedback.

These describe implemented behavior, not an accessibility audit. Keyboard order, contrast, zoom, screen-reader announcements, and touch behavior still need manual review.

## Repository map

```text
src/
├── app/                       App Router routes, metadata, fonts, global CSS
│   └── projects/minddo/       Case study and route-specific social images
├── components/
│   ├── TravelPortfolio.tsx    Homepage composition, ID, stars, contact
│   ├── ExperienceSection.tsx  Project cards and experience photo previews
│   ├── ExperienceReceipt.tsx  Data-driven role receipt
│   ├── EducationSkills.tsx    Education, coursework, and skills
│   ├── SignatureOutro.tsx     Scroll-traced signature and closing links
│   ├── MinddoShowcase.tsx     Case-study narrative and composition
│   └── minddo/               Interactive diagrams and case-study styles
├── data/                      Profile, projects, case study, signature
├── design/                    Shared diagram design tokens
├── hooks/                     Motion and reduced-motion behavior
├── lib/                       Scroll synchronization and synthesized audio
└── types/                     Content interfaces
public/
├── experience/               Role images and provenance
├── projects/                 Project thumbnails
├── skills/                   Skill icons, sources, and license notices
└── resume.pdf                Public résumé
docs/
└── project-images.json        Project-image provenance
```

[`PRODUCT.md`](PRODUCT.md) records audience, goals, and content commitments. Some historical descriptions there differ from the current homepage; use the implementation for current feature behavior and reconcile the document when changing scope.

## Production deployment

The existing project documentation identifies Vercel as the deployment platform. The root layout includes Vercel Analytics and Speed Insights.

1. Install dependencies from `package-lock.json`.
2. Use a Node.js version compatible with the installed Next.js version.
3. Configure `NEXT_PUBLIC_FORMSPREE_KEY` in the intended deployment environment if the form should be enabled.
4. Build with `npm run build`.
5. Review the deployment preview before merging into `main`.
6. After deployment, verify the custom domain, résumé, contact behavior, deep links, and social images.

For a local production preview:

```sh
npm run build
npm start
```

The current build prerenders the portfolio routes. The application also uses Next.js image optimization and generated metadata images; the repository does not configure a plain static export.

### Domain and search metadata

If the domain changes, review all of these together:

- `src/app/layout.tsx`: `metadataBase` and default Open Graph URL.
- `src/app/projects/minddo/page.tsx`: canonical and Open Graph URLs.
- `src/app/sitemap.ts` and `src/app/robots.ts`: public URLs.
- `src/components/SocialImage.tsx`: domain text in the artwork.
- `public/google4a950588b1b921ca.html`: existing search ownership verification.
- This README and any external résumé or profile links you maintain.

Inspect `/opengraph-image`, `/twitter-image`, and the corresponding routes under `/projects/minddo/` after metadata or font changes.

## Pre-merge checks

### Build and diff

```sh
npm ci
npm run lint
npm run build
git diff --check
git status --short
```

- [ ] Lint and the production build pass.
- [ ] The diff contains only intended changes, with no private environment files, generated build output, or accidental asset removals.
- [ ] Package changes include the corresponding lockfile changes.
- [ ] Content changes pass the information review above.

### Manual preview

- [ ] Open `/` and `/projects/minddo` directly and refresh each route.
- [ ] Check a narrow phone viewport, tablet, and desktop for overflow, clipping, readable text, and image crops.
- [ ] Navigate with Tab, Shift+Tab, Enter, and Escape. Check visible focus and the skip link.
- [ ] Check experience previews with mouse, touch, and keyboard; verify the project collection returns when previews close.
- [ ] Open every project card, social link, organization link, and résumé link.
- [ ] Test the case-study diagram controls.
- [ ] Enable the operating system's reduced-motion setting and revisit the intro, stars, receipt, and signature.
- [ ] Toggle sound and reload; verify that the preference persists.
- [ ] Review the whole signature outro, including focus and access to closing links.
- [ ] Check browser-console errors, missing images, failed requests, and hydration warnings.
- [ ] If enabled, test form success and failure behavior on the preview deployment and confirm delivery.
- [ ] Inspect social previews, `/robots.txt`, and `/sitemap.xml` on the intended host.

### PR description

Include what changed, screenshots for visible changes at mobile and desktop sizes, checks run, and any information still awaiting confirmation. Call out deployment configuration changes if the contact endpoint or domain changed.

## Performance notes

Existing optimizations include local WOFF2 fonts, route-specific receipt-font loading, Motion feature loading through `LazyMotion`, and a shared scroll animation clock. The homepage currently uses `domMax`.

The previous README recorded these local before/after payload samples:

| Route | Before | After | Reduction |
| :--- | ---: | ---: | ---: |
| Home | 559.4 KiB | 488.8 KiB | 12.6% |
| MindDo | 509.9 KiB | 419.7 KiB | 17.7% |

Those historical samples used a cold cache, a local production build at 1440 × 1000, reduced motion, and a three-second sampling window. They measured encoded same-origin resource bodies, excluding the HTML document and third-party content. Font transfers were recorded as falling from 220.9 KiB per route to 158.5 KiB on home and 142.3 KiB elsewhere.

These figures are not current measurements or field Core Web Vitals. Remeasure after asset or animation changes before making new performance claims.

## Assets and attribution

- Raster provenance appears in adjacent `*.json` files and in the project and experience image manifests.
- Some portfolio imagery is generated or composed from references. Keep those records and accurate labels when replacing assets.
- Skill icon sources and notices live in [`public/skills/`](public/skills).
- Font license notices included in the repository live in [`src/app/fonts/`](src/app/fonts).
- Original portrait and signature assets are part of the personal portfolio identity.

There is currently no root project license. Third-party notices apply to their respective assets; they do not establish reuse permissions for the whole portfolio.
