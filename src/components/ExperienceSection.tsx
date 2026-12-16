"use client";

import { useState, type PointerEvent } from "react";
import "./experience.css";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { AnimatePresence, m } from "framer-motion";
import { profile } from "@/data/profile";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import ExperienceReceipt from "./ExperienceReceipt";
import { CollectionTicket } from "./ScrapbookDetails";
import { projects } from "@/data/projects";
import type { Project } from "@/types";
import { Star } from "./Star";

const collectionYears = [...new Set(projects.map((project) => project.year))].sort();
const collectionPeriod = collectionYears
  .filter((_, index) => index === 0 || index === collectionYears.length - 1)
  .join("—");

const receiptFont = localFont({
  src: "../app/fonts/ShareTechMono-Regular.woff2",
  variable: "--font-receipt",
  display: "swap",
});

export default function ExperienceSection({ onOpenProject }: { onOpenProject: (project: Project) => void }) {
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotionSafe();
  function followPaper(event: PointerEvent<HTMLLIElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--paper-x", `${x * 5}deg`);
    event.currentTarget.style.setProperty("--paper-y", `${-y * 5}deg`);
    event.currentTarget.style.setProperty("--image-x", `${x * -6}px`);
    event.currentTarget.style.setProperty("--image-y", `${y * -6}px`);
  }
  function releasePaper(event: PointerEvent<HTMLLIElement>) {
    ["--paper-x", "--paper-y", "--image-x", "--image-y"].forEach(name => event.currentTarget.style.removeProperty(name));
  }
  const selectedEntry = active === null ? null : profile.timeline[active];
  const entry = selectedEntry?.photos?.length === 0 ? null : selectedEntry;

  return (
    <section
      id="about"
      className={`about-section content-section ${receiptFont.variable}`}
      aria-labelledby="about-heading"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) setActive(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
    >
      <div className="experience-left">
        <h2 id="about-heading">EXPERIENCE<span className="heading-period">.</span></h2>
        <div className="experience-preview-stage" id="experience-preview" aria-live="polite" aria-atomic="true">
          <m.div
            className="experience-preview-layer experience-projects"
            initial={false}
            animate={{ opacity: entry ? 0 : 1, scale: reduced ? 1 : entry ? 0.96 : 1, filter: reduced ? "none" : entry ? "blur(3px)" : "blur(0px)" }}
            transition={{ duration: reduced ? 0.12 : 0.35 }}
            aria-hidden={!!entry}
            inert={!!entry}
          >
            <CollectionTicket count={projects.length} years={collectionPeriod} />
            <ul id="projects" className="experience-project-cards" aria-label="Project collection">
              {projects.map((project) => {
                const label = (
                  <>
                    <span className="experience-project-image" aria-hidden="true">
                      {project.mockImage ? (
                        <Image src={project.mockImage} alt="" fill sizes="(max-width: 700px) 42vw, 240px" />
                      ) : (
                        <span className="experience-project-minddo">
                          <Star />
                          <span>an idea in.<br />a showcase out.</span>
                        </span>
                      )}
                    </span>
                    <span className="experience-project-caption">
                      <strong>{project.name}</strong>
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.5" /></svg>
                    </span>
                  </>
                );
                return (
                  <li className={`experience-project-card experience-project-card-${project.id}`} key={project.id} onPointerMove={followPaper} onPointerLeave={releasePaper}>
                    {project.href ? <Link href={project.href} data-sound="paper"><span className="experience-project-surface">{label}</span></Link> : <button type="button" data-sound="paper" onClick={() => onOpenProject(project)}><span className="experience-project-surface">{label}</span></button>}
                  </li>
                );
              })}
            </ul>
          </m.div>
          <AnimatePresence initial={false}>
            {entry && (
            <m.div
              className="experience-preview-layer"
              key={entry.org}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="experience-photo-spread">
                  {(entry.photos ?? [null, null, null]).map((photo, index) => {
                    return (
                      <m.figure
                        className={`experience-photo experience-photo-${index}`}
                        key={index}
                        initial={{ opacity: 0, x: reduced ? 0 : [42, -48, 26][index], y: reduced ? 0 : [-18, -90, -140][index], rotate: reduced ? 0 : [12, -15, 9][index], scale: reduced ? 1 : 0.88 }}
                        animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, y: reduced ? 0 : -12, transition: { duration: 0.16 } }}
                        transition={{ duration: reduced ? 0.12 : 0.72, delay: reduced ? 0 : index * 0.075, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="experience-photo-window">
                          {photo ? <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 55vw, 280px" /> : (
                            <div className="experience-photo-placeholder">
                              <svg viewBox="0 0 48 36" fill="none" aria-hidden="true"><rect x="1" y="1" width="46" height="34" rx="1" /><circle cx="33" cy="11" r="4" /><path d="m2 29 12-13 13 15 7-8 12 11" /></svg>
                              <span>Photo placeholder</span>
                              <span>{String(index + 1).padStart(2, "0")}</span>
                            </div>
                          )}
                        </div>
                        <figcaption>{index === 0 ? entry.org : index === 1 ? entry.period : entry.title}</figcaption>
                      </m.figure>
                    );
                  })}
                </div>
            </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <ExperienceReceipt active={active} onPreview={setActive} />
    </section>
  );
}
