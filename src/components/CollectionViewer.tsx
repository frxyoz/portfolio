import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import type { Project, TimelineEntry } from "@/types";

export type Collection =
  | { kind: "projects"; project: Project }
  | { kind: "photos"; entry: TimelineEntry };

const snapshots = projects.filter(project => !project.href);

function ProjectSheet({ project }: { project: Project }) {
  return (
    <article className="project-sheet">
      <div>
        <h2 id="viewer-title">{project.name}</h2>
        <p className="project-overview">{project.desc}</p>
        {project.award && <p className="project-award">{project.award}</p>}
        <div className="project-links">
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live site ↗</a>}
          {project.demoVideo && <a href={project.demoVideo} target="_blank" rel="noreferrer">Watch demo ↗</a>}
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
        </div>
      </div>
      {project.mockImage && (
        <figure className="snapshot-print">
          <Image src={project.mockImage} width={900} height={510} sizes="(max-width: 720px) 90vw, 460px" alt={project.subtitle} />
          <figcaption>{project.year}</figcaption>
        </figure>
      )}
      <dl className="project-stack">
        {project.stack.map(item => (
          <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>
        ))}
      </dl>
    </article>
  );
}

export default function CollectionViewer({ collection, dismiss }: {
  collection: Collection;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<React.Touch | null>(null);
  const photos = collection.kind === "photos" ? collection.entry.photos : undefined;
  const count = photos?.length ?? snapshots.length;
  const [index, setIndex] = useState(() =>
    collection.kind === "projects" ? snapshots.indexOf(collection.project) : 0
  );
  const photo = photos?.[index];

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function step(direction: number) {
    setIndex(current => (current + direction + count) % count);
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <dialog
      className="project-dialog"
      aria-labelledby="viewer-title"
      ref={dialog}
      onClose={event => { if (!event.currentTarget.open) dismiss(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) event.currentTarget.close();
      }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={event => {
        const start = touch.current;
        if (!start) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.clientX;
        if (Math.abs(dx) > Math.max(55, 2 * Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="sheet-controls">
        {[-1, 1].map(direction => (
          <button key={direction} type="button" data-sound="paper"
            aria-label={direction < 0 ? "Previous" : "Next"} onClick={() => step(direction)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ scale: String(direction) }}>
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </button>
        ))}
        <span>{index + 1} / {count}</span>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5" /></svg>
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {photo && collection.kind === "photos" ? (
          <figure className="photo-print" key={photo.src}>
            <div><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 900px) 95vw, 860px" /></div>
            <figcaption id="viewer-title">{collection.entry.org} · {photo.caption}</figcaption>
          </figure>
        ) : <ProjectSheet key={index} project={snapshots[index]} />}
      </div>
    </dialog>
  );
}
