/** Small, authored keepsakes shared across the scrapbook surfaces. */
export function Paperclip() {
  const wire = "M23 42V15a8 8 0 0 0-16 0v36a12 12 0 0 0 24 0V12a5 5 0 0 0-10 0v35a2 2 0 0 1-4 0V19";
  return (
    <svg className="snapshot-paperclip" viewBox="0 0 40 70" fill="none" aria-hidden="true">
      <path d={wire} stroke="#71634e" strokeWidth="4" strokeLinecap="round" />
      <path d={wire} stroke="#ddd5bd" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 19v24m14-28v22" stroke="#fffdf5" strokeWidth=".8" strokeLinecap="round" />
    </svg>
  );
}

export function PressedSprig() {
  return (
    <svg className="about-flower pressed-sprig" viewBox="0 0 140 180" fill="none" aria-hidden="true">
      <path d="M62 169C72 130 55 99 76 49M67 131l-27-27m27 10 33-31M69 81 54 61" stroke="#7c8055" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 105C18 106 18 82 15 75c19 2 34 12 26 30Z" fill="#99aa79" />
      <path d="M68 113C68 92 86 80 105 78c-3 19-16 36-37 35Z" fill="#a6b587" />
      <path d="M59 75C40 73 38 56 40 45c15 5 25 14 19 30Z" fill="#b4bc8c" />
      <path d="m20 81 22 23m32 3 24-23M44 51l14 20" stroke="#68794e" strokeWidth=".8" />
      <path d="M77 51C63 54 58 40 65 34c-9-12 1-25 13-18 9-10 24-1 19 11 15 5 12 21-1 23-3 13-18 13-19 1Z" fill="#c99b9f" />
      <path d="M79 40 69 28m14 10 6-15m-3 20 14-5m-18 8 6 10" stroke="#ad7e83" strokeWidth="1" />
      <path d="M76 39c2-5 10-6 13-1 4 7-5 12-10 8-2-1-3-4-3-7Z" fill="#dfb64e" />
      <path d="m50 145 33-8 6 18-34 8Z" fill="#efe3bf" fillOpacity=".8" stroke="#c7b995" strokeWidth=".5" />
    </svg>
  );
}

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

export function CollectionTicket({ count, years }: { count: number; years: string }) {
  return (
    <div className="collection-ticket" aria-hidden="true">
      <div><span>PROJECT COLLECTION</span><strong>{years}</strong><svg className="ticket-route" viewBox="0 0 140 12" fill="none"><path d="M5 6h130" stroke="currentColor" /><circle cx="5" cy="6" r="3" fill="currentColor" /><circle cx="70" cy="6" r="3" fill="currentColor" /><circle cx="135" cy="6" r="3" fill="currentColor" /></svg></div>
      <span className="collection-ticket-stub">{String(count).padStart(2, "0")}<small>PROJECTS</small></span>
    </div>
  );
}

export function StudyTag() {
  return (
    <div className="study-tag" aria-hidden="true">
      <span className="tag-eyelet" />
      <div className="study-tag-print">
        <span>CORNELL UNIVERSITY</span>
        <strong>Computer<br />Science</strong>
        <span className="tag-name">Olric Zeng</span>
      </div>
      <svg className="tag-postmark" viewBox="0 0 92 92" fill="none">
        <circle cx="46" cy="46" r="40" stroke="currentColor" strokeWidth="2" />
        <circle cx="46" cy="46" r="34" stroke="currentColor" strokeDasharray="2 3" />
        <path d="m46 20 6 17 18 1-14 11 4 18-14-10-14 10 4-18-14-11 18-1Z" fill="currentColor" />
        <path d="M2 71h88M0 77h92" stroke="currentColor" strokeWidth="2" />
      </svg>
    </div>
  );
}
