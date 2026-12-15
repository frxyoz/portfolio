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
