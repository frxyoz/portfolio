---
name: Paper Trails
description: A personal scrapbook of things built and places learned.
colors:
  paper: "#faf3df"
  card-stock: "#f1e7ca"
  receipt-paper: "#fffdf5"
  outro: "#100e0d"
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
  handwriting:
    fontFamily: Caveat
    fontSize: "1.6875rem"
    fontWeight: 500
    lineHeight: 1.1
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

A personal collection of printed receipts, travel documents, postcards, cloth keepsakes, and cut-paper flowers. Warm paper carries the whole site; pastel stars invite exploration. The identity belongs to Olric and uses his real work and biography.

**Key Characteristics:**
- Cream paper, brown ink, cyan, pink, sage, and mustard.
- Typewritten documents, handwritten fields, bold readable titles.
- A compact license, experience receipt, sewn buttons, and a contact postcard.

## Colors

**The Ink Rule.** Pastels belong to shapes and paper; prose uses dark ink. Rose and teal provide legible emphasis. Sources: `src/app/globals.css`, `src/design/tokens.ts`.

## Typography

Self-hosted Archivo carries headings and reading text; Special Elite carries printed details; Caveat carries handwriting. Keep the license sparse and its fields legible. Fonts: `src/app/layout.tsx`.

## Layout

The hero centers an 820px license among twelve interactive stars. Main content uses a 1240px maximum container. Experience places an introduction beside a 555px receipt; mobile stacks them. Preserve real dates, roles, links, and the signature.

## Elevation & Depth

Restrained paper grain, a soft offset paper shadow, subtle folds, and slight rotation. Brown buttons have stitched rims and crossed thread. Continuous motion belongs only to hero stars. The ending pins the viewport while scroll traces the original signature, then fades to a dark outro. Reduced motion shows a static signature and outro without the extended scroll.

## Shapes

Rounded license, rectangular snapshots, a torn receipt edge, six-petal flowers, circular cloth buttons. Decorative keepsakes never impersonate controls.

## Components

`src/components/`: `TravelPortfolio.tsx` owns the homepage; `ExperienceReceipt.tsx` prints dated entries and contact details; `ScrapbookDetails.tsx` draws keepsakes. Native dialogs preserve keyboard navigation; contact fields retain labels and feedback.

## Do's and Don'ts

- Do derive experience entries from `src/data/profile.ts`.
- Do preserve direct navigation, keyboard focus, and reduced motion.
- Do use physical details sparingly.
- Don't add tiny explanatory captions or motivational filler. Each star owns its selected state; anchor its note beside that specific button, within the viewport.
- Don't introduce artist names, album titles, borrowed slogans, or unsupported claims.

Star notes use `StarStory.tsx`, a non-modal portal measured against the clicked star with resize/scroll tracking and viewport bounds. Only one exact star is expanded even when content repeats. Keyboard activation focuses the note; Escape or Close restores focus. Outside-click dismisses without stealing focus.

`SignatureOutro.tsx` shares the original artwork from `src/data/signature.ts` with the static ID signature. The 280svh ending progresses from cream to near-black, traces four SVG paths with scroll, then fades into a simple greeting, social links, and credit. Hidden links are inert until revealed; reduced motion collapses the long scroll and shows a static ending.
