# Profile artwork

| Asset | Use | Size |
| --- | --- | --- |
| [`github-preview.png`](../public/social/github-preview.png) | Website preview in the GitHub profile README | 1200 × 630 |
| [`readme-banner.svg`](../public/social/readme-banner.svg) | README name banner | 1200 × 300 |
| [`linkedin-featured.png`](../public/social/linkedin-featured.png) | LinkedIn Featured link thumbnail and homepage Open Graph / Twitter image | 1200 × 630 |

The banner uses outlined Archivo and Special Elite lettering, brown ink, parchment, and the site's pastel stars. It embeds no external fonts or images and works as a GitHub README image. `readme-banner.png` is a raster fallback.

`linkedin-featured.svg` is the self-contained vector master for the LinkedIn thumbnail. Its portrait is embedded, its lettering is outlined, and its signature uses the original artwork from `src/data/signature.ts`.

`github-preview.png` uses the same clean portrait-and-name artwork as the LinkedIn thumbnail. It contains no license heading, slogans, or website controls.

## GitHub profile README

The matching local profile repository is `../readme/frxyoz`. Replace `assets/intro.svg` with the banner and `og-image.png` with the homepage preview; its existing README references already use those paths.

```html
<p align="center">
  <img src="assets/intro.svg" alt="Olric Zeng · CS @ Cornell" width="560" />
</p>

<p align="center">
  <a href="https://www.olriczeng.com/">
    <img src="og-image.png" alt="Olric Zeng's personal website" width="480" />
  </a>
</p>
```

## LinkedIn

Upload `linkedin-featured.png` as the Featured item's thumbnail. The homepage Open Graph and Twitter image routes serve the same PNG at new `paper-trails-clean` image URLs after deployment. Existing Featured items may retain their saved thumbnail; replacing the image on the item applies it directly.

## Exporting edits

Edit the SVG masters, then export their PNGs with the repository's installed Sharp dependency:

```sh
node --input-type=module -e 'import sharp from "sharp"; for (const name of ["readme-banner", "linkedin-featured"]) await sharp(`public/social/${name}.svg`).png().toFile(`public/social/${name}.png`);'
```

Asset origins are recorded in [`sources.json`](../public/social/sources.json).
