# Olric Zeng — portfolio

Paper Trails is a personal scrapbook: a filled travel ID, floating interactive stars, an experience receipt, stitched cloth buttons, engineering projects, and a contact postcard. Built with Next.js App Router, React, TypeScript, GSAP, Lenis, and Framer Motion.

## Development

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). Profile, project, case-study, and interest content live in `src/data/`. The homepage is implemented in `src/components/TravelPortfolio.tsx`; the engineering case study remains at `/projects/minddo`.

## Validation

```sh
npm run lint
npm run build
```

Run `npm start` to preview the production build. The contact form uses the existing `NEXT_PUBLIC_FORMSPREE_KEY` environment variable as its full submission endpoint. If it is unset, the postcard offers a direct email link.

See [DESIGN.md](DESIGN.md) for the palette, typography, materials, and interactions. Raster provenance is stored beside each image; skill-icon attribution lives in `public/skills/`. All fonts are self-hosted.

## Performance

Browser fonts use lossless WOFF2 without glyph subsetting. The receipt font loads only on the homepage. The two TrueType files retained in `src/app/fonts/` are build inputs for social images. ScrollTrigger loads with the homepage; other routes keep Lenis on the shared animation clock without that plugin. Home animations use Motion’s `LazyMotion` and `domAnimation` features.

Cold-cache local production measurements at 1440×1000, with reduced motion, sampled after three seconds. Sizes are encoded same-origin resource bodies, excluding the HTML document and third-party content.

| Route | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Home | 559.4 KiB | 488.8 KiB | 12.6% |
| Interests | 886.2 KiB | 788.9 KiB | 11.0% |
| MindDo | 509.9 KiB | 419.7 KiB | 17.7% |

Font transfers fell from 220.9 KiB per route to 158.5 KiB on home and 142.3 KiB elsewhere. These are payload measurements, not field Core Web Vitals. Before/after screenshots preserve the design; the case study’s cold-load SVG edge rasterization varies, while geometry and styles match. The same route reached from home matches the baseline exactly.
