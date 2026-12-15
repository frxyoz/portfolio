import Link from "next/link";
import "./travel-nav.css";
import { profile } from "@/data/profile";
import { Star } from "./Star";
import { ClothButton } from "./ScrapbookDetails";

/** The same navigation and paper details on the portfolio and its scrapbook. */
export default function TravelNav({ current = "home" }: { current?: "home" | "interests" | "case-study" }) {
  const home = current === "home" ? "" : "/";

  return (
    <header className="travel-nav">
      <a className="wordmark" href={`${home}#home`} aria-label="Olric Zeng home">
        oz<Star />
      </a>
      <nav aria-label="Main navigation">
        <a href={`${home}#about`}>About</a>
        <a href={`${home}#projects`}>Projects</a>
        <Link href="/interests" aria-current={current === "interests" ? "page" : undefined}>Interests</Link>
        <a href={`${home}#contact`}>Say hello ↗</a>
      </nav>
      <a className="nav-resume" href={profile.resumeUrl} target="_blank" rel="noreferrer">
        <ClothButton /> Résumé ↗
      </a>
    </header>
  );
}
