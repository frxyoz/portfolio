import "./hero-motion.css";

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
          setTimeout(function () {
            document.documentElement.classList.remove('intro-is-pending');
            document.querySelector('.travel-portfolio')?.classList.remove('intro-is-loading', 'intro-is-playing');
          }, 6000);
        }
      ` }} />
      <div className="intro-loader" role="progressbar" aria-label="Loading portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <clipPath id="intro-loading-star"><path d="M50 2 62 35 98 36 70 58 79 94 50 73 20 94 29 58 2 36 38 35Z" /></clipPath>
          </defs>
          <rect className="intro-loading-fill" x="0" y="0" width="0" height="100" fill="currentColor" clipPath="url(#intro-loading-star)" />
          <path d="M50 2 62 35 98 36 70 58 79 94 50 73 20 94 29 58 2 36 38 35Z" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
      <div className="star-intro" aria-hidden="true">
        <svg className="star-intro-stage" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <mask id="intro-star-aperture" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000" style={{ maskType: "luminance" }}>
              <rect x="-500" y="-500" width="1000" height="1000" fill="white" />
              <path className="intro-aperture" d={silhouette} fill="black" transform="scale(0) rotate(-15)" />
            </mask>
          </defs>
          <rect x="-500" y="-500" width="1000" height="1000" fill="var(--paper)" mask="url(#intro-star-aperture)" />
          <g className="intro-flight-lines" fill="none" stroke="var(--yellow)" strokeLinecap="round" aria-hidden="true">
            <path d="M-120-480 Q-140-220 -25-45" strokeWidth="3" />
            <path d="M-140-455 Q-157-210 -42-58" strokeWidth="1.5" />
            <path d="M-100-480 Q-120-220 -10-65" strokeWidth="1" />
          </g>
          <g className="intro-orbit-rings" fill="none" stroke="var(--rose-ink)" opacity="0">
            {[105, 155, 215].map((radius, index) => (
              <ellipse key={radius} cx="0" cy="0" rx={radius} ry={radius * .58} transform={`rotate(${index * 55})`} pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeWidth="1.5" />
            ))}
          </g>
          <g className="intro-orbit">
            {Array.from({ length: 28 }, (_, index) => (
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
