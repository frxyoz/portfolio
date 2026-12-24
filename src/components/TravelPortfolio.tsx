"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { usePaperMotion } from "@/hooks/usePaperMotion";
import { useStarPlay } from "@/hooks/useStarPlay";
import { useStarIntro } from "@/hooks/useStarIntro";
import StarIntro from "./StarIntro";
import Image from "next/image";
import Link from "next/link";
import { LazyMotion, domMax } from "framer-motion";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import TravelSignature from "./TravelSignature";
import StarStory from "./StarStory";
import SignatureOutro from "./SignatureOutro";
import { Star } from "./Star";
import ExperienceSection from "./ExperienceSection";
import EducationSkills from "./EducationSkills";
import pocketStyles from "./InterestPocket.module.css";
import "./paper-motion.css";

function StarBorder() {
  return (
    <div className="star-border" aria-hidden="true">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <div className={`star-border-${side}`} key={side}>
          {Array.from(
            { length: side === "top" || side === "bottom" ? 17 : 14 },
            (_, i) => (
              <Star key={i} />
            ),
          )}
        </div>
      ))}
    </div>
  );
}

// Temporarily keep hero stars playful without opening personal story notes.
const HERO_STAR_STORIES_ENABLED = false;

const discoveries = [
  {
    id: "building",
    title: "What I build",
    color: "blue",
    text: "Fullstack applications, the infrastructure behind them, and a little machine learning. I like projects that push me into something I haven’t used before.",
    link: "#projects",
    action: "Explore my projects",
  },
  {
    id: "cornell",
    title: "Cornell",
    color: "pink",
    text: "I study Computer Science at Cornell University. Outside the classroom, I build web tools for non-profits with Hack4Impact.",
    link: "#about",
    action: "Experience",
  },
  {
    id: "piano",
    title: "NoteForm",
    color: "yellow",
    text: "One of my projects brings music and machine learning together: NoteForm uses real-time hand tracking to help pianists improve their posture.",
    project: "noteform",
    action: "Open NoteForm",
  },
  {
    id: "maps",
    title: "gz-metro",
    color: "green",
    text: "Twenty-nine years of Guangzhou Metro history, in one scrubbable map. My project gz-metro lets you explore how the network grew from 1997 to 2026.",
    project: "gzmetro",
    action: "Explore gz-metro",
  },

];

function EmailLink() {
  const [feedback, setFeedback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const href = profile.socialLinks.find(link => link.href.startsWith("mailto:"))?.href;
  if (!href) return null;
  const email = href.slice("mailto:".length);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("Copied");
    } catch {
      setFeedback("Copy failed. Select the address to copy it.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(""), 3500);
  }

  return (
    <div className="email-row">
      <a className="email-link" href={href}>{email} ↗</a>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copy}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          {feedback === "Copied" ? <path d="m4 12 5 5L20 6" /> : (
            <>
              <rect x="8" y="8" width="12" height="13" rx="2" />
              <path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </>
          )}
        </svg>
      </button>
      <span role="status">{feedback}</span>
    </div>
  );
}

function ContactPostcard() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_KEY;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!endpoint || status === "sending") return;
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error("Failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="contact-postcard paper" data-delivery={status}>
      <div className="postcard-message">
        <h3>Olric Zeng</h3>
        <p>For projects and opportunities.</p>
        <EmailLink />
        <div className="contact-socials">
          {profile.socialLinks
            .filter((l) => l.label !== "Email")
            .map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label} ↗
              </a>
            ))}
        </div>
      </div>
      <div className="postcard-address">
        <div className="postage-stamp">
          <Star />
          <span>OZ · SPECIAL DELIVERY</span>
        </div>
        <svg className="postmark" viewBox="0 0 180 90" fill="none" aria-hidden="true">
          <circle cx="132" cy="44" r="34" pathLength="1" />
          {[30, 43, 56].map((y) => (
            <path key={y} d={`M4 ${y}c14-14 28 14 42 0s28 14 42 0 28 14 42 0`} pathLength="1" />
          ))}
        </svg>
        {endpoint ? (
          <form onSubmit={submit} onChange={() => { if (status === "sent" || status === "error") setStatus("idle"); }}>
            <label>
              Your name
              <input name="name" readOnly={status === "sending"} autoComplete="name" required maxLength={120} />
            </label>
            <label>
              Your email
              <input
                name="email"
                readOnly={status === "sending"}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Your note
              <textarea name="message" readOnly={status === "sending"} required rows={3} maxLength={5000} />
            </label>
            <button
              className="post-button"
              disabled={status === "sending" || status === "sent"}
            >
              {status === "sending"
                ? "Sending…"
                : status === "sent"
                  ? "Message sent"
                  : "Send message ↗"}
            </button>
            <p role="status">
              {status === "error"
                ? "Your note couldn’t be sent. Try again, or email me directly."
                : status === "sent"
                  ? "Thanks for reaching out. I’ll be in touch."
                  : ""}
            </p>
          </form>
        ) : (
          <div className="address-lines">
            <span>To: Olric Zeng</span>
            <span>Cornell University</span>

            <a className="post-button" href="mailto:olriczeng@gmail.com">
              Email me ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TravelPortfolio() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePaperMotion(pageRef);
  useStarIntro(pageRef);
  useStarPlay(pageRef);
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-onscreen", entry.isIntersecting);
      });
    }, { threshold: 0.12 });
    root.querySelectorAll(".id-section").forEach((element) => {
      element.classList.add("motion-ready");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  const [discovery, setDiscovery] = useState<{
    index: number;
    anchor: HTMLButtonElement;
    keyboard: boolean;
  } | null>(null);
  const active =
    discovery === null
      ? null
      : discoveries[discovery.index % discoveries.length];
  function closeStar() {
    setDiscovery(null);
    discovery?.anchor.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (discovery === null) return;
    const dismiss = (e: PointerEvent) => {
      const target = e.target;
      if (
        !(target instanceof Element) ||
        !target.closest(".discovery-star, .discovery-note")
      )
        setDiscovery(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDiscovery(null);
        discovery.anchor.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [discovery]);
  return (
    <LazyMotion features={domMax} strict>
    <div ref={pageRef} className="travel-portfolio">
      <StarIntro />
      <main id="main">
        <section id="home" className="id-section" aria-labelledby="id-heading">
          <div className="hero-stars">
            {Array.from({ length: 12 }, (_, index) => {
              const item = discoveries[index % discoveries.length];
              const positions = [
                [5, 15, 108],
                [86, 9, 135],
                [4, 68, 130],
                [86, 68, 105],
                [25, 82, 94],
                [25, 4, 76],
                [63, 87, 112],
                [65, 1, 80],
                [1, 42, 66],
                [93, 39, 75],
                [43, 91, 55],
                [44, 1, 52],
              ];
              const [x, y, size] = positions[index];
              return (
                <button
                  key={index}
                  data-sound="pop"
                  className={`discovery-star star-${["blue", "pink", "yellow", "green"][index % 4]}`}
                  style={
                    {
                      "--x": `${x}%`,
                      "--y": `${y}%`,
                      "--size": `${size}px`,
                      "--delay": `${index * -1.7}s`,
                      "--drift-duration": `${6 + (index % 4) * 0.8}s`,
                      "--pop-delay": `${index * 35}ms`,
                      "--launch-x": `${(50 - x) * 0.75}vw`,
                      "--launch-y": `${(50 - y) * 0.6}svh`,
                      "--tilt": `${index % 2 === 0 ? -15 : 17}deg`,
                    } as CSSProperties
                  }
                  onClick={(event) => {
                    if (!HERO_STAR_STORIES_ENABLED) return;
                    setDiscovery(
                      discovery?.index === index
                        ? null
                        : {
                            index,
                            anchor: event.currentTarget,
                            keyboard: event.detail === 0,
                          },
                    );
                  }}
                  aria-expanded={HERO_STAR_STORIES_ENABLED ? discovery?.index === index : undefined}
                  aria-controls={
                    HERO_STAR_STORIES_ENABLED && discovery?.index === index
                      ? `star-note-${index}`
                      : undefined
                  }
                  aria-label={HERO_STAR_STORIES_ENABLED ? item.title : `Play with star ${index + 1}`}
                >
                  <span className="star-response" aria-hidden="true">
                    <span className="star-drawing"><Star /></span>
                  </span>
                  <span className="star-confetti" aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <div className="hero-license-scene">
          <article className="travel-id paper">
            <StarBorder />
            <figure className="id-photo">
              <div className="portrait-ground">
                <Image
                  src="/subject.webp"
                  alt="Olric Zeng"
                  width={863}
                  height={1402}
                  priority
                  sizes="(max-width: 600px) 200px, 300px"
                />
              </div>
            </figure>
            <div className="id-information">
              <h1 id="id-heading">
                PERMANENT LICENSE
              </h1>
              <dl className="id-fields">
                <div>
                  <dt>Issued to</dt>
                  <dd>Olric Zeng</dd>
                </div>
                <div>
                  <dt>Studying</dt>
                  <dd>Computer Science</dd>
                </div>
                <div>
                  <dt>Place of issue</dt>
                  <dd>Cornell University</dd>
                </div>
              </dl>
              <div className="id-statement">
                <p>
                  Fullstack development,
                  <br />
                  infrastructure, machine learning.
                </p>
              </div>
              <div className="signature-row">
                <a
                  className="license-resume"
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-sound="paper"
                  aria-label="Open résumé (PDF, new tab)"
                >
                  Résumé
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.5" /></svg>
                </a>
                <TravelSignature />
              </div>
            </div>
          </article>
          </div>
          {HERO_STAR_STORIES_ENABLED && active && discovery !== null && (
            <StarStory
              key={discovery.index}
              anchor={discovery.anchor}
              title={active.title}
              color={["blue", "pink", "yellow", "green"][discovery.index % 4]}
              id={`star-note-${discovery.index}`}
              keyboard={discovery.keyboard}
              close={closeStar}
            >
              <p>{active.text}</p>
              {active.link ? (
                <a href={active.link} onClick={() => setDiscovery(null)}>
                  {active.action} ↗
                </a>
              ) : (
                <button
                  className="text-button"
                  onClick={() => {
                    const project = projects.find(
                      (p) => p.id === active.project,
                    );
                    if (project) window.open(project.href || project.githubUrl, "_blank", "noopener,noreferrer");
                    setDiscovery(null);
                  }}
                >
                  {active.action} ↗
                </button>
              )}
            </StarStory>
          )}
        </section>
        <ExperienceSection />
        <EducationSkills />
        <div className={pocketStyles.wrap} data-pocket>
          <svg className={pocketStyles.thread} viewBox="0 0 960 140" fill="none" aria-hidden="true">
            <path d="M18 82 C94 102 190 4 221 55 C244 96 179 103 193 60 C207 19 269 66 328 77 M631 77 C711 110 798 124 780 65 C764 16 723 77 777 80 C826 84 866 28 942 52"
              stroke="currentColor" strokeWidth="2" strokeDasharray="5 8" strokeLinecap="round" />
            <path fill="var(--pink)" d="m20 63 5 12 14 1-11 9 3 14-12-8-12 7 4-14L1 75l14 1z" />
            <path fill="var(--blue)" d="m943 34 4 13 13 3-11 7 1 14-10-9-13 5 6-13-9-10 14 1z" />
          </svg>
          <Link href="/interests" className={pocketStyles.pocket}>
            <span className={pocketStyles.pocketBack} aria-hidden="true" />
            <span data-pocket-stickers className={pocketStyles.stickers} aria-hidden="true">
              <span className={`${pocketStyles.sticker} ${pocketStyles.stickerSoccer}`}>
                <Image
                  src="/interests/pixel/soccer.webp"
                  alt=""
                  fill
                  sizes="(max-width: 600px) 68px, 78px"
                  className={pocketStyles.stickerImage}
                />
              </span>
              <span className={`${pocketStyles.sticker} ${pocketStyles.stickerMusic}`}>
                <Image
                  src="/interests/pixel/records.webp"
                  alt=""
                  fill
                  sizes="(max-width: 600px) 68px, 78px"
                  className={pocketStyles.stickerImage}
                />
              </span>
              <span className={`${pocketStyles.sticker} ${pocketStyles.stickerMatcha}`}>
                <Image
                  src="/interests/pixel/matcha.webp"
                  alt=""
                  fill
                  sizes="(max-width: 600px) 68px, 78px"
                  className={pocketStyles.stickerImage}
                />
              </span>
            </span>
            <span className={pocketStyles.pocketFront} aria-hidden="true">
              <span className={pocketStyles.seamLeft} />
              <span className={pocketStyles.seamRight} />
            </span>
            <span className={pocketStyles.label}>
              <span>Interests</span>
              <span className={pocketStyles.arrow} aria-hidden="true">↗</span>
            </span>
          </Link>
        </div>
        <section
          id="contact"
          className="contact-section content-section"
          aria-labelledby="contact-heading"
        >
          <div className="contact-heading">
            <Star className="star-pink" />
            <h2 id="contact-heading">CONTACT</h2>
            <Star className="star-blue" />
          </div>
          <ContactPostcard />
        </section>
        <SignatureOutro />
      </main>
    </div>
    </LazyMotion>
  );
}
