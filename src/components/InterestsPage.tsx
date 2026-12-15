import Link from "next/link";
import { interests } from "@/data/interests";
import { Star } from "./Star";

export default function InterestsPage() {
  return (
    <main id="main" className="interest-spread">
      <nav className="spread-nav" aria-label="Main navigation">
        <Link href="/">Home</Link>
        <h1><Link href="/interests" aria-current="page">Interests</Link></h1>
      </nav>
      <div className="spread-stars" aria-hidden="true">
        <Star className="spread-star spread-star-yellow" />
        <Star className="spread-star spread-star-blue" />
        <Star className="spread-star spread-star-green" />
        <Star className="spread-star spread-star-pink" />
        <Star className="spread-star spread-star-bottom" />
      </div>
      <div className="spread-collection">
        {interests.map((interest, index) => (
          <section className={`spread-group spread-group-${index}`} key={interest.name} aria-labelledby={`interest-${index}`}>
            <div className="spread-image-area">
              <div className="spread-photo" role="img" aria-label={`${interest.name} photo placeholder`}>
                <span>Photo placeholder</span>
              </div>
              <div className="spread-sticker" aria-label={`${interest.name} sticker placeholder`}>Sticker</div>
            </div>
            <div className="spread-caption">
              <h2 id={`interest-${index}`}>{interest.name}</h2>
              <p>{interest.notes[0].text}</p>
              <details className="spread-details">
                <summary>More <span aria-hidden="true">+</span></summary>
                <div className="spread-more">
                  {interest.notes.slice(1).map((note) => (
                    <div key={note.title}>
                      <h3>{note.title}</h3>
                      <p>{note.text}</p>
                      {"href" in note && <a href={note.href} target="_blank" rel="noreferrer">{note.label} ↗</a>}
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
