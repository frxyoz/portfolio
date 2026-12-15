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

export default function ExperienceReceipt() {
  return (
    <div className="receipt-machine">
      <div className="receipt-slot" aria-hidden="true" />
      <div className="receipt-feed">
        <article className="experience-receipt" aria-labelledby="receipt-heading">
          <header className="receipt-header">
            <h3 id="receipt-heading">OLRIC ZENG</h3>
            <p>EXPERIENCE & EDUCATION</p>
            <a href="https://olriczeng.com">olriczeng.com</a>
            <div className="receipt-star-row" aria-hidden="true">
              {["pink", "blue", "yellow", "green", "pink"].map((color, i) => (
                <Star key={i} className={`star-${color}`} />
              ))}
            </div>
          </header>
          <div className="receipt-divider" aria-hidden="true" />
          <ol className="receipt-items">
            {profile.timeline.map((entry) => (
              <li key={entry.org}>
                <div className="receipt-item-line">
                  <a href={entry.orgUrl} target="_blank" rel="noreferrer">
                    {entry.org} <span aria-hidden="true">↗</span>
                  </a>
                  <span className="receipt-leader" aria-hidden="true" />
                  <span className="receipt-period">{entry.period}</span>
                </div>
                <p>{entry.title}</p>
              </li>
            ))}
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
