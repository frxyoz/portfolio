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
    fontSize: "3.375rem"
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: Archivo
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  document:
    fontFamily: Special Elite
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  license: "36px"
  slot: "20px"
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
    padding: "35px 34px 43px"
  cloth-button:
    backgroundColor: "{colors.cloth-brown}"
    rounded: "{rounded.button}"
    size: "35px"
---

## Overview

**Creative North Star: "Paper Trails"**

A personal scrapbook of receipts, travel documents, postcards, stitched buttons, and cut-paper flowers. Warm paper and pastel stars carry Olric’s real work and biography.

## Colors

**The Ink Rule.** Pastels carry shapes; brown ink carries prose. Rose and teal emphasize text. Sources: `src/app/globals.css`, `src/design/tokens.ts`.

## Typography

Self-hosted Archivo: headings and body. Special Elite: printed documents. Share Tech Mono: receipt text. Source: `src/app/layout.tsx`.

## Layout

An 820px license anchors twelve interactive hero stars. Main container: 1240px. Experience pairs an introduction with a 555px receipt; stack on mobile.

## Elevation & Depth

Paper grain, subtle folds, soft offset shadows, slight rotation. Stars pop outward before the license lands and its stamp presses into place. Only visible hero stars move continuously. Project snapshots slide into place once, the straight, centered receipt feeds its full length through a fixed printer aperture over 4.8 seconds with two short pauses, and the contact postcard settles onto the page. Scroll traces the ending signature, then fades to a dusty lavender outro with plum ink. Reduced motion skips spatial entrances and shows a static ending.

## Shapes

Rounded license; torn receipt; rectangular snapshots; circular sewn buttons; six-petal flowers. The license must remain unchanged. Keep added decoration outside the license and portrait. The home page adds a notched pink collection ticket derived from project years and count, two taped snapshots, and a sage study luggage tag with an original star postmark. Cropped pastel stars continue down the project margins. These keepsakes stay decorative and do not cover content or controls.

## Components

Under `src/components/`: `TravelPortfolio.tsx`, `ExperienceReceipt.tsx`, `ScrapbookDetails.tsx`, `StarStory.tsx`, `SignatureOutro.tsx`. Preserve native dialog navigation, labeled contact fields, factual dates, and the original signature.

## Do's and Don'ts

- Do derive experience from `src/data/profile.ts`.
- Do preserve keyboard focus and reduced motion.
- Do use keepsakes sparingly.
- Don't add tiny license captions, motivational filler, borrowed branding, or shared selected state between stars.

## Interests scrapbook

At `/interests`, nine photographic stickers sit on overlapping sage and cream sheets, a blue grid scrap, and a rose torn-paper scrap. Sparse pastel stars and one cloth button use the same keepsakes as the home page. Shared TravelNav, cream page, brown ink, Archivo heading, and StarStory notes keep the experience within Paper Trails. No visible sticker captions, slogans, discovery counters, or cursive font. Accessible button names identify the objects; their notes retain the existing personal copy and links. The transparent sticker atlas and provenance sidecar live under `public/interests/`.

GSAP sequences the backing papers before the stickers settle, with power3.out easing. GSAP hover/focus lifts only artwork within stationary controls; Flip smoothly rearranges the objects between composed slots. Close and Escape return focus, outside-click dismisses, and keyboard activation focuses the shared paper note. Reduced motion skips spatial entrance, hover, and rearrangement. The composition remains compact on desktop and mobile, with all nine objects accessible by touch and keyboard.
