import type { ReactNode } from "react";

export type StickerKind = "soccer" | "shirt" | "tactics" | "controller" | "pokemon" | "piano" | "record" | "noodles" | "cooking";

/** Cut-paper illustrations: cream edges, pastel stock, and the site's brown ink. */
export default function InterestSticker({ kind }: { kind: StickerKind }) {
  const ink = "#49392d";
  let art: ReactNode;
  switch (kind) {
    case "soccer":
      art = <><circle cx="100" cy="86" r="65" fill="#fffdf5" /><circle cx="100" cy="86" r="58" fill="#bdd4ae" stroke={ink} strokeWidth="3" /><path d="m100 60 25 18-10 29H85L75 78Z" fill={ink} /><path d="m100 28-17 18 17 14 18-14Zm55 37-25-6-5 19 23 14Zm-19 67-4-26-17 1-7 30Zm-72 0 27 5-6-30-18-2ZM45 64l6 29 24-15-5-20Z" fill={ink} /><path d="M83 46 63 58m55-12 15 15m15 31-16 14m-24 31-17 0M67 105 51 93" fill="none" stroke={ink} strokeWidth="2" /></>;
      break;
    case "shirt":
      art = <><path d="m65 31-39 29 22 30 17-10v69h70V80l17 10 22-30-39-29-18 12H83Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="14" strokeLinejoin="round" /><path d="m65 31-39 29 22 30 17-10v69h70V80l17 10 22-30-39-29-18 12H83Z" fill="#e6edf0" stroke={ink} strokeWidth="3" /><path d="m83 31 17 17 17-17M65 80V48m70 32V48M66 133h68" fill="none" stroke="#3d6265" strokeWidth="5" /><path d="m109 67 11 9-5 15h-13l-5-15Z" fill="#3d6265" /><text x="100" y="121" textAnchor="middle" fontSize="23" fontWeight="800" fill="#3d6265">SPURS</text></>;
      break;
    case "tactics":
      art = <><rect x="39" y="21" width="122" height="140" rx="9" fill="#fffdf5" /><rect x="46" y="27" width="108" height="127" rx="4" fill="#bdd4ae" stroke={ink} strokeWidth="3" /><rect x="76" y="16" width="48" height="19" rx="5" fill="#dfb64e" stroke={ink} strokeWidth="3" /><path d="M58 90h84M58 44h84v96H58Z" fill="none" stroke="#fffdf5" strokeWidth="2" /><circle cx="100" cy="90" r="17" fill="none" stroke="#fffdf5" strokeWidth="2" /><g fill="#99506a"><circle cx="80" cy="62" r="6" /><circle cx="118" cy="112" r="6" /><circle cx="76" cy="122" r="6" /></g><path d="m85 65 29 27m-12-1 15 3-3-15M75 109l-5-12m-5 7 5-8 8 4" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" /></>;
      break;
    case "controller":
      art = <><path d="M52 45c-20 3-30 55-31 82-1 25 19 31 34 11l23-26h44l23 26c15 20 35 14 34-11-1-27-11-79-31-82-15-3-22 4-48 4s-33-7-48-4Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="13" strokeLinejoin="round" /><path d="M52 45c-20 3-30 55-31 82-1 25 19 31 34 11l23-26h44l23 26c15 20 35 14 34-11-1-27-11-79-31-82-15-3-22 4-48 4s-33-7-48-4Z" fill="#c9bfdc" stroke={ink} strokeWidth="3" /><path d="M53 65v35M36 82h35" stroke={ink} strokeWidth="10" strokeLinecap="round" /><circle cx="143" cy="71" r="6" fill="#99506a" /><circle cx="156" cy="86" r="6" fill="#dfb64e" /><circle cx="130" cy="86" r="6" fill="#69bec7" /><circle cx="143" cy="101" r="6" fill="#76533e" /><path d="M87 88h9m9 0h9" stroke={ink} strokeWidth="3" strokeLinecap="round" /></>;
      break;
    case "pokemon":
      art = <><circle cx="100" cy="85" r="66" fill="#fffdf5" /><path d="M41 85a59 59 0 0 1 118 0Z" fill="#d78893" /><path d="M41 85a59 59 0 0 0 118 0Z" fill="#fffdf5" /><circle cx="100" cy="85" r="59" fill="none" stroke={ink} strokeWidth="4" /><path d="M41 85h118" stroke={ink} strokeWidth="7" /><circle cx="100" cy="85" r="19" fill="#fffdf5" stroke={ink} strokeWidth="5" /><circle cx="100" cy="85" r="9" fill="#f1e7ca" stroke={ink} strokeWidth="2" /><path d="m65 53 13-8" stroke="#fffdf5" strokeWidth="6" strokeLinecap="round" /></>;
      break;
    case "piano":
      art = <><path d="M32 35h136v110H32Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="14" strokeLinejoin="round" /><rect x="32" y="35" width="136" height="110" rx="4" fill="#69bec7" stroke={ink} strokeWidth="3" /><path d="M40 63h120v73H40Z" fill="#fffdf5" stroke={ink} strokeWidth="2" />{[60, 80, 100, 120, 140].map(x=><path key={x} d={`M${x} 63v73`} stroke={ink} strokeWidth="2" />)}{[55,75,115,135].map(x=><rect key={x} x={x} y="63" width="11" height="44" rx="1" fill={ink} />)}<circle cx="46" cy="49" r="3" fill="#fffdf5" /><path d="M57 49h27m59-3v7m9-7v7" stroke={ink} strokeWidth="3" strokeLinecap="round" /></>;
      break;
    case "record":
      art = <><path d="m35 27 136 11-10 119-136-11Z" fill="#edb9c1" stroke="#fffdf5" strokeWidth="12" strokeLinejoin="round" /><path d="m35 27 136 11-10 119-136-11Z" fill="#edb9c1" stroke={ink} strokeWidth="2" /><circle cx="103" cy="91" r="53" fill="#49392d" /><circle cx="103" cy="91" r="43" fill="none" stroke="#85725e" /><circle cx="103" cy="91" r="35" fill="none" stroke="#85725e" /><circle cx="103" cy="91" r="22" fill="#dfb64e" /><circle cx="103" cy="91" r="4" fill="#fffdf5" /><path d="m67 60-8 18m87 20-8 20" stroke="#fffdf5" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" /></>;
      break;
    case "noodles":
      art = <><path d="M29 83h142c-4 52-36 68-71 68S33 135 29 83Z" fill="#69bec7" stroke="#fffdf5" strokeWidth="12" /><path d="M29 83h142c-4 52-36 68-71 68S33 135 29 83Z" fill="#69bec7" stroke={ink} strokeWidth="3" /><ellipse cx="100" cy="83" rx="71" ry="16" fill="#f1e7ca" stroke={ink} strokeWidth="3" /><path d="M66 80c-13-13 16-20 4-34m18 35c-13-16 16-23 4-37m19 38c-13-16 16-23 4-37m19 39c-13-16 16-23 4-37" fill="none" stroke="#b48536" strokeWidth="4" strokeLinecap="round" /><path d="m101 25 74-16m-70 25 74-16" stroke={ink} strokeWidth="5" strokeLinecap="round" /><path d="M61 115c24 15 52 15 78-1" fill="none" stroke="#fffdf5" strokeWidth="4" strokeLinecap="round" /></>;
      break;
    case "cooking":
      art = <><path d="M65 62c-42-4-36-46-9-45 13-25 54-20 61 2 37-11 54 31 24 46l-5 79H65Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="13" strokeLinejoin="round" /><path d="M65 62c-42-4-36-46-9-45 13-25 54-20 61 2 37-11 54 31 24 46l-5 79H65Z" fill="#fffdf5" stroke={ink} strokeWidth="3" /><path d="m65 117 72 0-1 27H65Z" fill="#edb9c1" stroke={ink} strokeWidth="3" /><path d="M82 60v41m24-45v45m21-38-3 38" stroke="#d9c8a4" strokeWidth="3" strokeLinecap="round" /></>;
  }
  return <svg viewBox="0 0 200 180" aria-hidden="true" className={`interest-sticker sticker-${kind}`}>{art}</svg>;
}
