"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Position = { left: number; top: number; visibility: "visible" | "hidden" };

/** A non-modal note anchored to the exact star that opened it. */
export default function StarStory({
  anchor,
  title,
  color,
  id,
  keyboard,
  close,
  children,
}: {
  anchor: HTMLButtonElement;
  title: string;
  color: string;
  id: string;
  keyboard: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const note = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<Position>({
    left: 0,
    top: 0,
    visibility: "hidden",
  });

  useLayoutEffect(() => {
    const panel = note.current;
    if (!panel) return;
    const place = () => {
      const star = anchor.getBoundingClientRect();
      const { width, height } = panel.getBoundingClientRect();
      const gap = 14,
        edge = 12;
      const viewport = window.visualViewport;
      const viewportWidth = viewport?.width ?? window.innerWidth;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      let left: number, top: number;
      if (star.right + gap + width <= viewportWidth - edge) {
        left = star.right + gap;
        top = star.top + (star.height - height) / 2;
      } else if (star.left - gap - width >= edge) {
        left = star.left - gap - width;
        top = star.top + (star.height - height) / 2;
      } else {
        left = star.left + (star.width - width) / 2;
        top =
          star.bottom + gap + height <= viewportHeight - edge
            ? star.bottom + gap
            : star.top - gap - height;
      }
      setPosition({
        left: Math.max(edge, Math.min(left, viewportWidth - width - edge)),
        top: Math.max(edge, Math.min(top, viewportHeight - height - edge)),
        visibility:
          star.bottom < 0 || star.top > viewportHeight ? "hidden" : "visible",
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    observer.observe(anchor);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [anchor]);

  useLayoutEffect(() => {
    if (keyboard && position.visibility === "visible")
      note.current?.focus({ preventScroll: true });
  }, [keyboard, position.visibility]);

  return createPortal(
    <aside
      ref={note}
      id={id}
      className={`discovery-note star-story paper note-${color}`}
      style={position}
      tabIndex={-1}
      role="region"
      aria-label={title}
    >
      <button
        className="note-close"
        aria-label="Close star story"
        onClick={close}
      >
        ×
      </button>
      <h3>{title}</h3>
      {children}
    </aside>,
    document.body,
  );
}
