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
import StarIntro, { StarIntroReplay } from "./StarIntro";
import Image from "next/image";
import { LazyMotion, domAnimation } from "framer-motion";
import Link from "next/link";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import type { Project } from "@/types";
import TravelSignature from "./TravelSignature";
import TravelNav from "./TravelNav";
import StarStory from "./StarStory";
import SignatureOutro from "./SignatureOutro";
import { Star } from "./Star";
import ExperienceSection from "./ExperienceSection";
import EducationSkills from "./EducationSkills";
import { ClothButton, CollectionTicket, Paperclip } from "./ScrapbookDetails";

const collectionYears = [...new Set(projects.map((project) => project.year))].sort();
const collectionPeriod = collectionYears
  .filter((_, index) => index === 0 || index === collectionYears.length - 1)
  .join("—");

function StarBorder() {
  return (
    <div className="star-border" aria-hidden="true">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <div className={`star-border-${side}`} key={side}>
          {Array.from(
            { length: side === "top" || side === "bottom" ? 17 : 8 },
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
  {
    id: "hello",
    title: "Off the clock",
    color: "pink",
    text: "Soccer since I was six, Spurs since 2019, piano, Pokémon, and a love of noodles. A few things you’ll find me doing away from the keyboard.",
    link: "/interests",
    action: "Interests",
  },
];

function ProjectDialog({
  project,
  close,
  navigate,
}: {
  project: Project | null;
  close: () => void;
  navigate: (direction: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (project && dialog) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      headingRef.current?.focus({ preventScroll: true });
    } else dialog?.close();
  }, [project]);
  useEffect(() => {
    if (!project) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLIFrameElement
      )
        return;
      if (e.key === "ArrowLeft") navigate(-1);
      if (e.key === "ArrowRight") navigate(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, navigate]);
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      data-lenis-prevent
      aria-labelledby="project-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {project && (
        <article className="project-sheet paper">
          <div className="sheet-controls">
            <span>Project · {project.year}</span>
            <button onClick={close} className="text-button">
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <h2 ref={headingRef} id="project-title" tabIndex={-1}>{project.name}</h2>
          <p className="project-subtitle">{project.subtitle}</p>
          {project.award && (
            <p className="award">
              <Star />
              {project.award}
            </p>
          )}
          <p className="project-overview">{project.overview}</p>
          <div className="project-links">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer">
                Visit live project ↗
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer">
                View source ↗
              </a>
            )}
          </div>
          {project.mockImage && (
            <Image
              className="project-preview"
              src={project.mockImage}
              alt={`${project.name} application preview`}
              width={project.mockSize?.[0] ?? 1200}
              height={project.mockSize?.[1] ?? 700}
              sizes="(max-width: 760px) 90vw, 760px"
            />
          )}
          {project.demoVideo && (
            <iframe
              className="project-video"
              src={project.demoVideo}
              title={`${project.name} demo`}
              loading="lazy"
              allowFullScreen
            />
          )}
          {project.details.map((detail) => (
            <section className="project-detail" key={detail.heading}>
              <h3>{detail.heading}</h3>
              <p>{detail.body}</p>
            </section>
          ))}
          <h3 className="stack-heading">Technology</h3>
          <dl className="project-stack">
            {project.stack.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.role}</dd>
              </div>
            ))}
          </dl>
          <div className="sheet-pagination">
            <button onClick={() => navigate(-1)}>← Previous project</button>
            <button onClick={() => navigate(1)}>Next project →</button>
          </div>
        </article>
      )}
    </dialog>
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
    if (!endpoint) return;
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
    <div className="contact-postcard paper">
      <div className="postcard-message">
        <h3>Olric Zeng</h3>
        <p>For projects and opportunities.</p>
        <a className="email-link" href="mailto:olriczeng@gmail.com">
          olriczeng@gmail.com ↗
        </a>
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
        {endpoint ? (
          <form onSubmit={submit}>
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={120} />
            </label>
            <label>
              Your email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Your note
              <textarea name="message" required rows={3} maxLength={5000} />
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
  const [selected, setSelected] = useState<Project | null>(null);
  const active =
    discovery === null
      ? null
      : discoveries[discovery.index % discoveries.length];
  function closeStar() {
    setDiscovery(null);
    discovery?.anchor.focus({ preventScroll: true });
  }
  function openProject(project: Project) {
    setSelected(project);
  }
  function navigate(direction: number) {
    setSelected((current) => {
      const collection = projects.filter((p) => !p.href);
      const index = collection.findIndex((p) => p.id === current?.id);
      return collection[
        (index + direction + collection.length) % collection.length
      ];
    });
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
    <LazyMotion features={domAnimation} strict>
    <div ref={pageRef} className="travel-portfolio">
      <StarIntro />
      <TravelNav />
      <main id="main">
        <section id="home" className="id-section" aria-labelledby="id-heading">
          <StarIntroReplay />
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
                  data-sound="paper"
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
                <br />
                TO CREATE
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
                  className="rubber-stamp resume-stamp"
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-sound="stamp"
                  aria-label="Open résumé (PDF, new tab)"
                >
                  RÉSUMÉ
                  <span>VIEW PDF <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.5" /></svg></span>
                </a>
                <TravelSignature />
              </div>
            </div>
          </article>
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
                    if (project) openProject(project);
                    setDiscovery(null);
                  }}
                >
                  {active.action} ↗
                </button>
              )}
            </StarStory>
          )}
        </section>
        <section
          id="projects"
          className="projects-section content-section"
          aria-labelledby="projects-heading"
        >
          <div className="collection-stars" aria-hidden="true">
            <Star className="collection-star-blue" />
            <Star className="collection-star-pink" />
            <Star className="collection-star-yellow" />
          </div>
          <div className="section-heading">
            <div>
              <h2 id="projects-heading">
                THINGS I’VE MADE<span className="heading-period">.</span>
              </h2>
            </div>
            <CollectionTicket count={projects.length} years={collectionPeriod} />
          </div>
          <div className="project-collection">
            {projects.map((project, i) => (
              <article
                className={`project-entry project-entry-${i}`}
                key={project.id}
              >
                <div className="project-snapshot">
                  {project.href ? (
                    <Link
                      className="snapshot-open"
                      data-sound={i === 0 ? "metal" : "paper"}
                      href={project.href}
                      aria-label={`Read ${project.name} field notes`}
                    />
                  ) : (
                    <button
                      className="snapshot-open"
                      data-sound={i === 0 ? "metal" : "paper"}
                      onClick={() => openProject(project)}
                      aria-label={`Take a closer look at ${project.name}`}
                    />
                  )}
                  <div className={`project-art art-${project.id}`} aria-hidden="true">
                    <Star className={`snapshot-star star-${["yellow", "blue", "pink", "green"][i % 4]}`} />
                    {project.mockImage ? (
                      <Image
                        src={project.mockImage}
                        alt=""
                        width={project.mockSize?.[0] ?? 1200}
                        height={project.mockSize?.[1] ?? 700}
                        sizes="(max-width: 700px) 80vw, 360px"
                      />
                    ) : (
                      <div className="minddo-art">
                        <Star />
                        <span>
                          an idea in.
                          <br />a showcase out.
                        </span>
                        <div className="pipeline-dots">
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>
                    )}
                    {i === 0 && <Paperclip />}
                    {i === 2 && (
                      <ClothButton
                        className={`project-cloth-button button-color-${i}`}
                      />
                    )}
                    {i === 1 && <span className="snapshot-tape" />}
                    <span className="project-ticket">{project.year}</span>
                  </div>
                </div>
                <div className="project-entry-copy">
                  <h3>{project.name}</h3>
                  <p className="project-category">{project.subtitle}</p>
                  <p>{project.desc}</p>
                  {project.award && (
                    <p className="award">
                      <Star />
                      {project.award}
                    </p>
                  )}
                  <div className="project-tags">
                    {project.stack.slice(0, 4).map((item) => (
                      <span key={item.name}>{item.name}</span>
                    ))}
                  </div>
                  {project.href ? (
                    <Link className="project-open" href={project.href}>
                      Read the field notes <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <button
                      className="project-open"
                      onClick={() => openProject(project)}
                    >
                      Take a closer look <span aria-hidden="true">↗</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <ExperienceSection />
        <EducationSkills />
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
      <ProjectDialog
        project={selected}
        close={() => setSelected(null)}
        navigate={navigate}
      />
    </div>
    </LazyMotion>
  );
}
