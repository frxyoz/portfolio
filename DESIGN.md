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

A personal scrapbook of receipts, travel documents, postcards, stitched buttons, and cut-paper flowers. Warm paper and pastel stars carry Olric’s real work and biography.

## Colors

**The Ink Rule.** Pastels carry shapes; brown ink carries prose. Rose and teal emphasize text. Sources: `src/app/globals.css`, `src/design/tokens.ts`.

## Typography

Self-hosted Archivo: headings and body. Special Elite: printed documents. Caveat: handwriting. Source: `src/app/layout.tsx`.

## Layout

An 820px license anchors twelve interactive hero stars. Main container: 1240px. Experience pairs an introduction with a 555px receipt; stack on mobile.

## Elevation & Depth

Paper grain, subtle folds, soft offset shadows, slight rotation. Only hero stars move continuously. Scroll traces the ending signature, then fades to a dark outro. Reduced motion shows a static ending.

## Shapes

Rounded license; torn receipt; rectangular snapshots; circular sewn buttons; six-petal flowers.

## Components

Under `src/components/`: `TravelPortfolio.tsx`, `ExperienceReceipt.tsx`, `ScrapbookDetails.tsx`, `StarStory.tsx`, `SignatureOutro.tsx`. Preserve native dialog navigation, labeled contact fields, factual dates, and the original signature.

## Do's and Don'ts

- Do derive experience from `src/data/profile.ts`.
- Do preserve keyboard focus and reduced motion.
- Do use keepsakes sparingly.
- Don't add tiny license captions, motivational filler, borrowed branding, or shared selected state between stars.
