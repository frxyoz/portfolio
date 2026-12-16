---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/TravelPortfolio.tsx", "src/components/TravelSignature.tsx", "src/components/Star.tsx", "src/components/StarStory.tsx", "src/components/SignatureOutro.tsx", "src/components/ExperienceReceipt.tsx", "src/components/ScrapbookDetails.tsx", "src/app/globals.css"]
---

## Scope
Home page `/`. Mode: Experience. Serve recruiters skimming the work and engineers seeking detail.

## Chosen direction
Paper Trails, pinned by the user's supplied references: compact filled travel license, moving pastel stars revealing stories, white experience receipt, stitched brown buttons, travel snapshots, contact postcard. Use `DESIGN.md` for tokens and shared rules. Preserve factual data and original signature artwork. No artist or album naming and no borrowed slogans.

## Hero

Temporary override: hero star story popups are disabled through `HERO_STAR_STORIES_ENABLED` in `TravelPortfolio.tsx`. Keep the star artwork, intro, hover response and click burst; preserve the dormant story content for later restoration. Star controls announce their playful action rather than a hidden story title.

Preserve the license composition and portrait. The approved exception is a small rectangular paper button with a typewriter “Résumé” label and outward arrow in place of the Cornell University stamp, using `profile.resumeUrl`, opening in a new tab. Use a brown outline, card-stock fill and lightly rounded corners. No oval, tilt, stamp styling, or stamp-press animation. Remove the résumé button from shared top navigation; retain the secondary Experience résumé link. Do not add stickers, paperclips, or other decoration to the license or portrait.
An 820px license with portrait, heading, three handwritten fields, a factual specialties line, stamp, and static signature. A falling mustard star gathers the others into a rotating cluster, then becomes a growing star-shaped aperture that reveals the license. The surrounding stars fan into place and the card settles into place. The opening lasts about 2.5 seconds after its assets are ready. No replay button or replay event. A large, initially outlined star fills left to right as the hero asset promises settle and waits for the hero fonts and portrait decode, with a 1.8-second deadline. On readiness, finish the fill before entering the intro. On timeout, reveal the page directly instead of falsely reporting full asset completion. No loading caption. Scroll, Escape, Tab, or resize immediately dismiss either loading or the intro. Deep links and reduced motion bypass it. No tiny captions or serial numbers. Twelve background stars open five notes. Track the exact star index and anchor, so repeated content never selects several stars. Notes appear beside the clicked star with viewport clamping. Escape and Close restore focus; outside-click dismisses. Respect reduced motion.

## Experience
The section at `#about` contains introductory copy and `ExperienceReceipt`. Read all dated entries from `profile.timeline`; retain organization links. Receipt includes dark brown printer slot, pale paper, dotted leaders, derived total, decorative barcode, email, and torn edge. Stack on mobile.

## Remaining surfaces
Education and Technical skills sit between Experience and Contact as two open columns, each heading above its content. All typography in this section uses Archivo, including headings, category labels, and course codes. Keep softly rounded sage coursework labels and compact skill logo/name groups. Skill names stay visible on desktop and touch; logos are decorative, with generic pictograms for SQL and REST. Space separates the groups; no divider lines, bullet points, enclosing cards, or skill pills. Stack the columns below 900px. Institution, degree, expected graduation, coursework, and grouped skills come from `profile.education` and `profile.skills`, sourced from `/resume.pdf`. Six course codes were matched to Olric's supplied transcript; CS 4320 was confirmed directly. Do not invent current-course status or tie skills to projects.
Project snapshots open a native dialog except MindDo, which links to its case study. Interests live at `/interests`, a separate photo spread with image and sticker placeholders linked from navigation and the Off the clock star. Contact retains configured Formspree delivery with email fallback. Maintain keyboard focus and modal navigation. Keep stitched buttons sparse. Do not use pressed leaves, flowers, or botanical decoration.

## Ending and copy
Remove auxiliary slogans and explanatory captions. Keep headings, facts, and functional feedback. After Contact, a 280svh scroll section pins a stage, transitions cream to dusty lavender (#c9bfdc) with plum ink (#493751), slowly traces the original four signature paths, and crossfades to a simple greeting, social links, and author credit. The hero signature is static. Hidden outro links stay inert. Reduced motion skips the extended scroll and shows a static signature with the outro.

## Keepsake placement
Use a single metal paperclip on the MindDo snapshot and a folded tape tab on gz-metro. Keep one stitched button on Luminary and leave the remaining project attachments clear. The pink collection ticket uses a small transit route and punch mark; its dates and count remain data-derived. These accents are decorative, static, and outside the license and portrait.

## Tactile sound
Sound is opt-in using a fixed, keyboard-accessible Sound on/off control. Its state carries across client-side route changes and resets to off on reload. Stars, sticker buttons, and receipt previews use short paper rustles; the paperclipped MindDo snapshot uses a restrained metal tick; the résumé link uses the same paper rustle. Hover and keyboard focus feedback is softer than activation and throttled. Touch uses activation only. No entrance, background, or automatic audio. Generate the short effects locally with Web Audio; do not add audio downloads or dependencies.

## Experience photo area override
Place the projects and experience spread before the full project gallery. Keep the left column heading as EXPERIENCE. Below it, show the data-derived pink collection ticket and colored project cards with image previews, opening the existing project dialogs or case study route. Use the existing MindDo artwork where no screenshot exists. Arrange the cards in two columns with MindDo spanning both; retain this compact visual arrangement on mobile. Remove the introductory paragraph. On desktop the left column stays near the receipt as it scrolls. Receipt row hover, focus or activation fades the index into the photo spread; mouse departure from an unfocused row restores the index. SiteFit has two supplied screenshots; Hack4Impact and Coding Mind retain three placeholders; AWS and Cornell show the default project index without photo previews. Reserve 560px for the preview on desktop and below 700px, and 500px below 380px. Keep all rotated frames within that space. Use tighter receipt header and row spacing, and stack both columns on mobile.

## Home navigation override
Remove the entire shared TravelNav bar from the home page, including the wordmark and destination links. All routes omit top navigation bars. The home page opens directly on the hero stars and card, with the card résumé button retained.

The experience receipt starts with Amazon Web Services — Software Development Intern, Incoming 2027, followed by the existing entries. The total is derived from the timeline. No botanical decorations.

The pre-hydration curtain has a six-second failsafe. Deep links and reduced motion bypass both loader and intro. Wait two animation frames after asset readiness before measuring star positions. Keep the SVG mask within its 1000px viewBox rather than a 4000px drawing region.
