"use client";

import { useState } from "react";
import "./experience.css";
import Image from "next/image";
import localFont from "next/font/local";
import { AnimatePresence, m } from "framer-motion";
import { profile } from "@/data/profile";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import ExperienceReceipt from "./ExperienceReceipt";
import { PaperFlower, StudyTag } from "./ScrapbookDetails";

const receiptFont = localFont({
  src: "../app/fonts/ShareTechMono-Regular.woff2",
  variable: "--font-receipt",
  display: "swap",
});

export default function ExperienceSection() {
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotionSafe();
  const entry = active === null ? null : profile.timeline[active];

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
            className="experience-preview-layer"
            initial={false}
            animate={{ opacity: entry ? 0 : 1 }}
            transition={{ duration: reduced ? 0.12 : 0.25 }}
            aria-hidden={!!entry}
            inert={!!entry}
          >
            <div className="about-intro experience-introduction">
              <p>{profile.tagline}</p>
              <StudyTag />
              <PaperFlower className="about-flower" />
            </div>
          </m.div>
          <AnimatePresence initial={false}>
            {entry && (
            <m.div
              className="experience-preview-layer"
              key={entry?.org ?? "introduction"}
              initial={{ opacity: 0, y: reduced ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -5 }}
              transition={{ duration: reduced ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="experience-photo-spread">
                  {[0, 1, 2].map((index) => {
                    const photo = entry.photos?.[index];
                    return (
                      <m.figure
                        className={`experience-photo experience-photo-${index}`}
                        key={index}
                        initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0.12 : 0.45, delay: reduced ? 0 : index * 0.055, ease: [0.22, 1, 0.36, 1] }}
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
        <a className="underlined-link experience-resume" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé ↗</a>
      </div>
      <ExperienceReceipt active={active} onPreview={setActive} />
    </section>
  );
}
