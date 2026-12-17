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
