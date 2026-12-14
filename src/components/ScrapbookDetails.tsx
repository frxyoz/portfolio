/** Small, authored keepsakes shared across the scrapbook surfaces. */
export function ClothButton({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`cloth-button ${className}`}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" fill="currentColor" />
      <circle
        cx="32"
        cy="32"
        r="25"
        fill="none"
        stroke="#f5e4c0"
        strokeOpacity=".45"
        strokeWidth="1"
        strokeDasharray="1 2.5"
      />
      <circle
        cx="32"
        cy="32"
        r="19"
        fill="none"
        stroke="#32221b"
        strokeOpacity=".3"
        strokeWidth="2"
      />
      {[
        [26, 26],
        [38, 26],
        [26, 38],
        [38, 38],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill="#302119" />
      ))}
      <path
        d="m25 25 14 14m-14-1 13-13"
        fill="none"
        stroke="#eed9af"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="m27 25 12 13m-13 1 12-13"
        fill="none"
        stroke="#fff3d1"
        strokeWidth=".8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PaperFlower({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`paper-flower ${className}`}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse
          key={i}
          cx="60"
          cy="30"
          rx="17"
          ry="27"
          transform={`rotate(${i * 60} 60 60)`}
          fill="currentColor"
        />
      ))}
      <circle cx="60" cy="60" r="19" fill="#f4e6b6" />
    </svg>
  );
}
