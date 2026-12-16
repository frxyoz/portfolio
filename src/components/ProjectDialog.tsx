"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import type { Project } from "@/types";
import { Star } from "./Star";

export default function ProjectDialog({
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
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (project && dialog) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      headingRef.current?.focus({ preventScroll: true });
    } else dialog?.close();
    return () => dialog?.close();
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
        navigate(e.key === "ArrowLeft" ? -1 : 1);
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

