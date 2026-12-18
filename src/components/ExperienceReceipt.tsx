import type { TimelineEntry } from "@/types";
import { profile } from "@/data/profile";
import { Star } from "./Star";

function ReceiptBarcode() {
  // Decorative print pattern; the email below is the accessible contact link.
  const pattern = Array.from("OLRICZENG", (character) =>
    character.charCodeAt(0),
  ).flatMap((code) =>
    Array.from({ length: 5 }, (_, bit) => 1 + ((code >> bit) & 3)),
  );
  let x = 0;
  const bars = pattern.map((width, index) => {
    const bar = <rect key={index} x={x} y="0" width={width} height="64" />;
    x += width + (index % 3 === 0 ? 2 : 1);
    return bar;
  });
  return (
    <svg
      className="receipt-barcode"
      viewBox={`0 0 ${x} 64`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars}
    </svg>
  );
}

export default function ExperienceReceipt({ active, onPreview, onOpen }: {
  onOpen: (entry: TimelineEntry) => void;
  active: number | null;
  onPreview: (index: number | null) => void;
}) {
  return (
    <div className="receipt-machine">
      <div className="receipt-slot" aria-hidden="true" />
      <div className="receipt-feed">
        <article className="experience-receipt" aria-labelledby="receipt-heading">
          <header className="receipt-header">
            <h3 id="receipt-heading">OLRIC ZENG</h3>
            <p>EXPERIENCE</p>
            <div className="receipt-star-row" aria-hidden="true">
              {["pink", "blue", "yellow", "green", "pink"].map((color, index) => (
                <Star key={index} className={`star-${color}`} />
              ))}
            </div>
          </header>
          <div className="receipt-divider" aria-hidden="true" />
          <ol className="receipt-items">
            {profile.timeline.map((entry, index) => {
              const details = (
                <>
                  <span className="receipt-item-line">
                    <span className="receipt-organization">
                      {entry.org}
                      {entry.photos?.length ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                          <path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="receipt-period">{entry.period}</span>
                  </span>
                  <span className="receipt-role">{entry.title}</span>
                </>
              );
              return (
                <li
                  key={entry.org}
                  className={active === index ? "receipt-item is-previewing" : "receipt-item"}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") onPreview(entry.photos?.length ? index : null);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) onPreview(null);
                  }}
                  onFocus={() => onPreview(entry.photos?.length ? index : null)}
                >
                  {entry.photos?.length ? (
                    <button
                      className="receipt-preview-button"
                      data-sound="paper"
                      aria-haspopup="dialog"
                      onClick={() => onOpen(entry)}
                    >
                      {details}
                      <span className="sr-only">View photos</span>
                    </button>
                  ) : <div className="receipt-static">{details}</div>}
                  <a className="receipt-org-link" href={entry.orgUrl} target="_blank" rel="noreferrer" aria-label={`Visit ${entry.org}`}>↗</a>
                </li>
              );
            })}
          </ol>
          <div className="receipt-total">
            <span>ENTRIES</span>
            <strong>{String(profile.timeline.length).padStart(2, "0")}</strong>
          </div>
          <ReceiptBarcode />
          <a className="receipt-email" href="mailto:olriczeng@gmail.com">
            olriczeng@gmail.com
          </a>
        </article>
      </div>
    </div>
  );
}
