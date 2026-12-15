import { Star } from "./Star";

const silhouette = "M0-48 12-15 48-14 20 8 29 44 0 23-30 44-21 8-48-14-12-15Z";

/** A paper curtain with a star-shaped aperture, animated by useStarIntro. */
export default function StarIntro() {
  return (
    <>
      {/* Run with the HTML, before hydration, so the card cannot flash first.
          Without JavaScript (or with reduced motion), the page stays visible. */}
      <script dangerouslySetInnerHTML={{ __html: `
        if (!window.location.hash && window.scrollY < 100 &&
            window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
          document.documentElement.classList.add('intro-is-pending');
        }
      ` }} />
      <div className="star-intro" aria-hidden="true">
        <svg className="star-intro-stage" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <mask id="intro-star-aperture" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000" style={{ maskType: "luminance" }}>
              <rect x="-2000" y="-2000" width="4000" height="4000" fill="white" />
              <path className="intro-aperture" d={silhouette} fill="black" transform="scale(0) rotate(-15)" />
            </mask>
          </defs>
          <rect x="-2000" y="-2000" width="4000" height="4000" fill="var(--paper)" mask="url(#intro-star-aperture)" />
          <g className="intro-orbit">
            {Array.from({ length: 11 }, (_, index) => (
              <g className={`intro-satellite star-${["blue", "pink", "green", "yellow"][index % 4]}`} key={index}>
                <path d={silhouette} fill="currentColor" />
              </g>
            ))}
          </g>
          <g className="intro-lead"><path d={silhouette} fill="var(--yellow)" /></g>
        </svg>
      </div>
    </>
  );
}

export function StarIntroReplay() {
  return (
    <button className="intro-replay" onClick={() => window.dispatchEvent(new Event("stars:replay"))}>
      <Star /> Replay intro
    </button>
  );
}
