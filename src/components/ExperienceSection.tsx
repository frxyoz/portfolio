"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./experience.css";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { AnimatePresence, m, useDragControls, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { profile } from "@/data/profile";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import CollectionViewer, { type Collection } from "./CollectionViewer";
import ExperienceReceipt from "./ExperienceReceipt";
import { CollectionTicket } from "./ScrapbookDetails";
import { projects } from "@/data/projects";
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

/** A loose print can be nudged and tossed; spring tension returns it to its place. */
function LoosePhoto({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const controls = useDragControls();
  const paperRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => document.documentElement.classList.remove("photo-is-dragging"), []);
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const velocity = useVelocity(x);
  const torque = useTransform(() => Math.max(-14, Math.min(14, x.get() * .08 + velocity.get() * .009)));
  const rotate = useSpring(torque, { stiffness: 180, damping: 16, mass: .7 });
  return (
    <m.div ref={paperRef} className="photo-physical-paper"
      style={reduced ? undefined : { x, y, rotate }}
      drag={!reduced && finePointer} dragListener={false} dragControls={controls}
      dragConstraints={{ left: -70, right: 70, top: -50, bottom: 50 }}
      dragElastic={.22} dragSnapToOrigin dragMomentum
      dragTransition={{ bounceStiffness: 240, bounceDamping: 17, power: .15, timeConstant: 180 }}
      whileDrag={{ scale: 1.055, boxShadow: "8px 24px 34px #352c2338", zIndex: 10 }}
      onPointerDown={(event) => {
        // Leave touch panning entirely native; the print is draggable with a mouse.
        if (!reduced && event.pointerType === "mouse") controls.start(event);
      }}
      onDragStart={() => { paperRef.current?.setAttribute("data-paper-dragging", "true"); document.documentElement.classList.add("photo-is-dragging"); }}
      onDragEnd={() => { paperRef.current?.removeAttribute("data-paper-dragging"); document.documentElement.classList.remove("photo-is-dragging"); }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}>
      {children}
    </m.div>
  );
}

export default function ExperienceSection() {
  const [collection, setCollection] = useState<Collection | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotionSafe();
  const previewHovered = useRef(false);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keepPreview = () => { if (previewTimer.current) clearTimeout(previewTimer.current); };
  const preview = (index: number | null) => {
    keepPreview();
    if (index === null) previewTimer.current = setTimeout(() => setActive(null), 380);
    else setActive(index);
  };
  useEffect(() => () => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    document.documentElement.classList.remove("photo-is-dragging");
  }, []);
  function followPaper(event: PointerEvent<HTMLLIElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--paper-x", `${x * 12}deg`);
    event.currentTarget.style.setProperty("--paper-y", `${-y * 10}deg`);
    event.currentTarget.style.setProperty("--image-x", `${x * -14}px`);
    event.currentTarget.style.setProperty("--image-y", `${y * -12}px`);
  }
  function releasePaper(event: PointerEvent<HTMLLIElement>) {
    ["--paper-x", "--paper-y", "--image-x", "--image-y"].forEach(name => event.currentTarget.style.removeProperty(name));
  }
  const selectedEntry = active === null ? null : profile.timeline[active];
  const entry = selectedEntry?.photos?.length === 0 ? null : selectedEntry;

  return (
    <>
    <section
      id="about"
      className={`about-section content-section ${receiptFont.variable}`}
      aria-labelledby="about-heading"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) setActive(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !previewHovered.current) setActive(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
    >
      <div className="experience-left">
        <h2 id="about-heading">EXPERIENCE<span className="heading-period">.</span></h2>
        <div className="experience-preview-stage" onPointerEnter={() => { previewHovered.current = true; keepPreview(); }} onPointerLeave={() => { previewHovered.current = false; }} id="experience-preview" aria-live="polite" aria-atomic="true">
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
                    <span className="project-paper-glint" aria-hidden="true" />
                    <span className="experience-project-caption">
                      <strong>{project.name}</strong>
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.5" /></svg>
                    </span>
                  </>
                );
                return (
                  <li className={`experience-project-card experience-project-card-${project.id}`} key={project.id} onPointerMove={followPaper} onPointerLeave={releasePaper}>
                    {project.href ? (
                      <Link href={project.href} data-sound="paper"><span className="experience-project-surface">{label}</span></Link>
                    ) : (
                      <button type="button" aria-haspopup="dialog" data-sound="paper"
                        onClick={() => setCollection({ kind: "projects", project })}>
                        <span className="experience-project-surface">{label}</span>
                      </button>
                    )}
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
                <div className={`experience-photo-spread${entry.photoLayout === 'portrait' ? ' experience-photo-spread-portrait' : ''}`}>
                  <svg className="photo-flight-route" viewBox="0 0 500 560" fill="none" aria-hidden="true">
                    <m.path d="M40 90C450-20 520 180 165 230S-35 485 425 455" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 9" initial={{ pathLength: reduced ? 1 : 0, opacity: 0 }} animate={{ pathLength: 1, opacity: [0, .65, .25] }} transition={{ duration: reduced ? 0 : 1.6 }} />
                  </svg>
                  <div className="photo-star-spray" aria-hidden="true">
                    {Array.from({ length: 7 }, (_, index) => <m.span key={index} initial={{ opacity: 0, scale: .2, rotate: -80 }} animate={{ opacity: reduced ? 0 : [0, 1, .8], scale: [0.2, 1.3, 1], rotate: index % 2 ? 24 : -16 }} transition={{ duration: .9, delay: index * .045 }}><Star /></m.span>)}
                  </div>
                  {(entry.photos ?? [null, null, null]).map((photo, index) => {
                    return (
                      <m.figure
                        className={`experience-photo experience-photo-${index}`}
                        key={index}
                        initial={{ opacity: 0, x: reduced ? 0 : [100, -100, 70][index], y: reduced ? 0 : [100, -130, -210][index], rotate: reduced ? 0 : [24, -28, 18][index], scale: reduced ? 1 : 0.68 }}
                        animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, y: reduced ? 0 : -12, transition: { duration: 0.16 } }}
                        transition={{ duration: reduced ? 0.12 : 1, delay: reduced ? 0 : index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <LoosePhoto reduced={reduced}>
                        <div className="experience-photo-window" style={photo?.aspectRatio ? { aspectRatio: photo.aspectRatio } : undefined}>
                          {photo ? <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 55vw, 280px" /> : (
                            <div className="experience-photo-placeholder">
                              <svg viewBox="0 0 48 36" fill="none" aria-hidden="true"><rect x="1" y="1" width="46" height="34" rx="1" /><circle cx="33" cy="11" r="4" /><path d="m2 29 12-13 13 15 7-8 12 11" /></svg>
                              <span>Photo placeholder</span>
                              <span>{String(index + 1).padStart(2, "0")}</span>
                            </div>
                          )}
                        </div>
                        <figcaption>{photo?.caption ?? entry.org}</figcaption>
                        </LoosePhoto>
                      </m.figure>
                    );
                  })}
                </div>
            </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <ExperienceReceipt active={active} onPreview={preview}
        onOpen={entry => setCollection({ kind: "photos", entry })} />
    </section>
    {collection && <CollectionViewer collection={collection} dismiss={() => {
      setCollection(null);
      setActive(null);
    }} />}
    </>
  );
}
