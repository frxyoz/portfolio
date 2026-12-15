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

# Design

<!-- impeccable:design-map -->
Name: Paper Trails
Colors: primary: cloth-brown #76533e; secondary: rose-ink #99506a; neutral: paper #faf3df; secondary: blue #69bec7; secondary: pink #edb9c1; secondary: sage #bdd4ae; secondary: mustard #dfb64e (+9 more in the sidecar)
Fonts: Archivo (display, body); Special Elite (document); Share Tech Mono (receipt)
Spacing: xs 8px, sm 16px, md 24px, lg 35px, xl 70px
Radius: license 36px, slot 16px, button 50%
North Star: "Paper Trails"
Rules:
- The Ink Rule. Pastels carry shapes; brown ink carries prose.
Don't:
- Don't add tiny license captions, motivational filler, borrowed branding, or shared selected state between stars.
- Don't use pressed leaves, flowers, or botanical decorations.
Do:
- Do derive experience from `src/data/profile.ts`.
- Do preserve keyboard focus and reduced motion.
- Do use keepsakes sparingly.
Map: src/app/globals.css
Map: src/design/tokens.ts
Map: src/app/layout.tsx
Map: src/components/ExperienceSection.tsx
Map: src/components/
Map: src/data/profile.ts
Map: public/interests/
Full: .impeccable/design-full.md (read a section when you need its detail)
