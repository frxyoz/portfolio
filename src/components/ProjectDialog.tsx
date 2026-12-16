"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { m } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import type { Project } from "@/types";
import { Star } from "./Star";
import "./closing-motion.css";

export default function ProjectDialog({
  project,
  close,
  navigate,
}: {
  project: Project | null;
  close: () => void;
  navigate: (direction: number) => void;
}) {
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const closingRef = useRef(false);
  const [direction, setDirection] = useState(1);
  const changeProject = (direction: number) => {
    if (closingRef.current) return;
    setDirection(direction);
    navigate(direction);
  };
  const requestClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    const sheet = ref.current?.querySelector(".project-sheet");
    if (!sheet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    ref.current?.classList.add("is-closing");
    const exit = sheet.animate([
      { opacity: 1, transform: "translateY(0) rotate(0deg)" },
      { opacity: 0, transform: "translateY(24px) rotate(0.8deg)" },
    ], { duration: 180, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    void exit.finished.then(close, close);
  };
  useLayoutEffect(() => {
    const dialog = ref.current;
    const returnFocus = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      dialog?.close();
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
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
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (closingRef.current) return;
        const nextDirection = e.key === "ArrowLeft" ? -1 : 1;
        setDirection(nextDirection);
        navigate(nextDirection);
      }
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
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      {project && (
        <m.article key={project.id} className={`project-sheet physics-sheet paper sheet-direction-${direction < 0 ? "previous" : "next"}`}
          initial={reduced ? false : { x: direction * 110, y: 42, rotate: direction * 4, scale: .94 }}
          animate={{ x: 0, y: 0, rotate: 0, scale: 1 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 155, damping: 18, mass: 1.1 }}>

          <div className="sheet-controls">
            <span>Project · {project.year}</span>
            <button onClick={requestClose} className="text-button">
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
            <button onClick={() => changeProject(-1)}>← Previous project</button>
            <button onClick={() => changeProject(1)}>Next project →</button>
          </div>
        </m.article>
      )}
    </dialog>
  );
}

