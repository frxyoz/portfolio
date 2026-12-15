---
name: Paper Trails
description: A personal scrapbook of things built and places learned.
colors:
  paper: "#faf3df"
  card-stock: "#f1e7ca"
  receipt-paper: "#fffdf5"
  outro: "#c9bfdc"
  plum-ink: "#493751"
  muted-plum: "#604c68"
  ink: "#352c23"
  muted-ink: "#71634e"
  cloth-brown: "#76533e"
  rose-ink: "#99506a"
  blue: "#69bec7"
  pink: "#edb9c1"
  sage: "#bdd4ae"
  mustard: "#dfb64e"
  teal-ink: "#3d6265"
  rule: "#c7b995"
typography:
  display:
    fontFamily: Archivo
    fontSize: "clamp(32px, 3.6vw, 48px)"
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: Archivo
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  document:
    fontFamily: Special Elite
    fontSize: "20px"
    fontWeight: 400
  receipt:
    fontFamily: Share Tech Mono
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  license: "36px"
  slot: "16px"
  button: "50%"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "35px"
  xl: "70px"
components:
  paper-note:
    backgroundColor: "{colors.card-stock}"
    textColor: "{colors.ink}"
    padding: "26px"
  receipt:
    backgroundColor: "{colors.receipt-paper}"
    textColor: "{colors.ink}"
    padding: "40px 28px 42px"
  postcard-action:
    textColor: "{colors.ink}"
    padding: "13px 18px"
  cloth-button:
    backgroundColor: "{colors.cloth-brown}"
    rounded: "{rounded.button}"
    size: "35px"
---

## Overview

**Creative North Star: "Paper Trails"**

A personal scrapbook of receipts, travel documents, postcards, stitched buttons, paperclips, and folded tape. Warm paper and pastel stars carry Olric’s real work and biography.

## Colors

**The Ink Rule.** Pastels carry shapes; brown ink carries prose. Rose and teal emphasize text. Primary: cloth brown for stitched details. Secondary: rose and teal ink for emphasis, blue/pink/sage/mustard for pastel shapes. Neutral: paper, card stock, receipt paper, brown ink, rules, and the lavender/plum ending. Sources: `src/app/globals.css`, `src/design/tokens.ts`.

## Typography

Self-hosted Archivo: headings, body, navigation, actions, and form labels. Special Elite: printed artifact titles and document details. Share Tech Mono: receipt text. Main section titles use a shared 32–48px scale; secondary chapter headings use 27–34px; project titles use 26–32px. Browser faces use losslessly compressed WOFF2; the receipt face is scoped to Experience. Font configuration: `src/app/layout.tsx`, `src/components/ExperienceSection.tsx`.

## Layout

An 820px license anchors twelve interactive hero stars. Shared outer container: 1280px with 22–64px responsive gutters and 64–96px section spacing. Home sections, navigation, interests heading, and case-study introduction align to this frame. The compact sticker composition stays centered within it. Experience pairs an introduction with a 490px receipt; stack on mobile.

## Elevation & Depth

A single subtle page grain, paper-specific folds, shared soft offset shadows, and slight rotation. Paper and note elevations are consistent across projects, contact, experience previews, and interests. A three-second paper-star opening starts with a falling mustard star, gathers eleven pastel stars into an orbit, then expands a star-shaped aperture to reveal the license as the stars fan into place and its stamp presses down. A replay control is available; scrolling more than four pixels, Tab, Escape, and resizing finish the opening immediately. The first-paint curtain is set before hydration only for a top-of-page visit without a hash and with motion enabled. Deep links and reduced motion bypass it. Only visible hero stars move continuously. Project snapshots slide into place once, the straight, centered receipt feeds its full length from above its printer slot over 2.2 seconds, and the contact postcard settles onto the page. Scroll traces the ending signature, then fades to a dusty lavender outro with plum ink. Reduced motion skips spatial entrances and shows a static ending.

## Shapes

Rounded license; torn receipt; rectangular snapshots; circular sewn buttons; folded tape. The license must remain unchanged. Keep added decoration outside the license and portrait. The home page adds a notched pink collection ticket derived from project years and count, two taped snapshots, and a sage study luggage tag with an original star postmark. Cropped pastel stars continue down the project margins. These keepsakes stay decorative and do not cover content or controls.

## Components

### Shared artifacts

Under `src/components/`: `TravelPortfolio.tsx`, `ExperienceReceipt.tsx`, `ScrapbookDetails.tsx`, `StarStory.tsx`, `SignatureOutro.tsx`. Preserve native dialog navigation, labeled contact fields, factual dates, and the original signature.

### Postcard controls

Outlined rectangular actions invert brown ink and paper on hover; padding is 13px 18px. Labels and actions use bold Archivo at 13px/1.5. Fields have a single bottom rule, transparent fill, 16px Archivo text, and a rose caret. Keyboard focus uses a three-pixel rose outline.

### Receipt and navigation

The receipt uses Share Tech Mono at 18px/1.4, an italic Archivo heading, a torn edge, and 40px 28px 42px padding. Its maximum width is 490px; mobile padding becomes 36px 22px 38px. Hover, focus, or activation of a receipt row previews photographs; organization links remain separate. Shared navigation uses Archivo with 44px minimum-height destination links; the active Interests link is rose and underlined, and the résumé control hides below 700px. Sources: `src/components/experience.css`, `src/components/travel-nav.css`.

### Interests scrapbook

At `/interests`, nine photographic stickers sit on overlapping sage and cream sheets, a blue grid scrap, and a rose torn-paper scrap. Sparse pastel stars and one cloth button use the same keepsakes as the home page. Shared TravelNav, cream page, brown ink, Archivo heading, and StarStory notes keep the experience within Paper Trails. No visible sticker captions, slogans, discovery counters, or cursive font. Accessible button names identify the objects; their notes retain the existing personal copy and links. The transparent sticker atlas and provenance sidecar live under `public/interests/`.

GSAP sequences the backing papers before the stickers settle, with power3.out easing. GSAP hover/focus lifts only artwork within stationary controls; Flip smoothly rearranges the objects between composed slots. Close and Escape return focus, outside-click dismisses, and keyboard activation focuses the shared paper note. Reduced motion skips spatial entrance, hover, and rearrangement. The composition remains compact on desktop and mobile, with all nine objects accessible by touch and keyboard.

### Shared composition and controls

Layout, type scales, rule color, paper elevations, and navigation height are centralized in `globals.css`. `TravelNav` serves home, interests, and the MindDo reading page; the case study retains its sticky contents and reader-specific layout. Utility links, navigation and form labels use Archivo, while printed keepsakes retain their document fonts. Contact aligns its heading with other sections and groups its two pastel stars as an accent. The smallest interests layout uses an accessible icon control for rearrangement. Preserve the hero's authored star burst and ID/stamp sequence, receipt feed, photo-preview crossfades, sticker Flip rearrangement, and signature ending.

## Do's and Don'ts

- Do derive experience from `src/data/profile.ts`.
- Do preserve keyboard focus and reduced motion.
- Do use keepsakes sparingly.
- Don't add tiny license captions, motivational filler, borrowed branding, or shared selected state between stars.
- Don't use pressed leaves, flowers, or botanical decorations.
