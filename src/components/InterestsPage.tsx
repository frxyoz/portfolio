"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { interestPhotos, type InterestPhotoId } from "@/data/interestPhotos";
import { Star } from "./Star";
import { ClothButton } from "./ScrapbookDetails";
import styles from "./InterestsPage.module.css";

interface ScrapItem {
  id: InterestPhotoId;
  label: string;
  rotation: number;
  labelTilt: number;
}

const scraps: ScrapItem[] = [
  { id: "soccer", label: "Soccer", rotation: -6, labelTilt: -1.5 },
  { id: "spurs", label: "Spurs", rotation: 4.5, labelTilt: 1.2 },
  { id: "tactics", label: "FIFA / FM", rotation: -3.5, labelTilt: -1 },
  { id: "games", label: "Gaming", rotation: 5.5, labelTilt: 1.4 },
  { id: "pokemon", label: "Pokémon", rotation: -4.5, labelTilt: -1.2 },
  { id: "records", label: "Music", rotation: 3.8, labelTilt: 1 },
  { id: "piano", label: "Piano", rotation: -4, labelTilt: -1.4 },
  { id: "noodles", label: "Noodles", rotation: 3.2, labelTilt: 1.1 },
  { id: "cooking", label: "Cooking", rotation: -3, labelTilt: -1 },
  { id: "matcha", label: "Matcha", rotation: 4, labelTilt: 1.2 },
];

const DRAG_THRESHOLD = 8;

type Drag = {
  element: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
  target: HTMLElement | null;
  frame: number | null;
};

function pauseMovement(element: HTMLElement) {
  for (const animation of element.getAnimations()) {
    // pause() alone takes effect on the next frame. Hold the exact point we grabbed.
    const time = animation.currentTime;
    animation.pause();
    animation.currentTime = time;
  }
}

function dropTarget(x: number, y: number) {
  // Pointer capture keeps events on the dragged button while hit testing sees underneath it.
  return document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-scrap]") ?? null;
}

function capturePositions(elements: HTMLElement[]) {
  return elements.map((element) => ({ element, from: element.getBoundingClientRect() }));
}

function settle(positions: ReturnType<typeof capturePositions>, returning = false) {
  // Slots are the same size. Read all end positions before starting any translations.
  const offsets = positions.map(({ element, from }) => {
    const to = element.getBoundingClientRect();
    return { element, x: from.x - to.x, y: from.y - to.y };
  });
  const center = (offsets.length - 1) / 2;
  offsets.forEach(({ element, x, y }, index) => {
    if (!x && !y) return;
    element.animate(
      [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
      {
        duration: returning ? 280 : 440,
        delay: offsets.length > 2 ? Math.abs(index - center) * 16 : 0,
        easing: returning ? "cubic-bezier(.22, 1, .36, 1)" : "cubic-bezier(.4, 0, .2, 1)",
        fill: "backwards",
      }
    );
  });
}

function resetPosition(element: HTMLElement) {
  element.getAnimations().forEach((animation) => animation.cancel());
  element.style.translate = "";
  delete element.dataset.dragging;
}

// Sattolo's shuffle moves every sticker to a different slot.
function shuffle(order: ScrapItem[]) {
  const next = [...order];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export default function InterestsPage() {
  const board = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSafe();
  const [order, setOrder] = useState(scraps);
  const [history, setHistory] = useState<ScrapItem[][]>([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [swapMode, setSwapMode] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    return () => {
      const drag = dragRef.current;
      if (drag?.frame != null) cancelAnimationFrame(drag.frame);
    };
  }, []);

  useEffect(() => {
    if (reduced) {
      board.current?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    }
  }, [reduced]);

  useEffect(() => {
    if (!swapMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSwapMode(false);
        setSelectedIndex(null);
        setStatusMessage("Swap cancelled.");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [swapMode]);

  function reorder(next: ScrapItem[], message: string, undoing = false) {
    const container = board.current;
    if (!container) return;

    const moving = Array.from(container.querySelectorAll<HTMLElement>("[data-scrap]"))
      .filter((_, index) => order[index] !== next[index]);
    const focused = container.querySelector<HTMLButtonElement>("[data-sticker]:focus");

    // Capture the actual on-screen positions, including an interrupted swap or a drag.
    const positions = reduced ? [] : capturePositions(moving);
    moving.forEach(resetPosition);
    container.dataset.arranged = "";
    flushSync(() => {
      setHistory((previous) => undoing ? previous.slice(0, -1) : [...previous, order]);
      setSwapMode(false);
      setSelectedIndex(null);
      setOrder(next);
      setStatusMessage(message);
    });
    focused?.focus({ preventScroll: true });
    settle(positions);
  }

  function rearrange() {
    reorder(shuffle(order), "Stickers rearranged.");
  }

  function undo() {
    const previous = history.at(-1);
    if (previous) reorder(previous, "Reverted last reorder.", true);
  }

  function swap(first: number, second: number) {
    const next = [...order];
    [next[first], next[second]] = [next[second], next[first]];
    reorder(next, `Swapped ${order[first].label} and ${order[second].label}.`);
  }

  function toggleSwapMode() {
    setSwapMode(!swapMode);
    setSelectedIndex(null);
    setStatusMessage(swapMode ? "Swap cancelled." : "Swap mode on. Select two stickers.");
  }

  function select(index: number) {
    if (selectedIndex === null) {
      setSwapMode(true);
      setSelectedIndex(index);
      setStatusMessage(`Selected ${order[index].label}. Choose another sticker to swap.`);
    } else if (selectedIndex === index) {
      toggleSwapMode();
    } else {
      swap(selectedIndex, index);
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || dragRef.current) return;
    suppressClick.current = false;
    if (swapMode) return;

    const element = event.currentTarget.parentElement!;
    if (event.pointerType === "mouse") event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    // The drag's translate is added to any in-progress swap transform.
    pauseMovement(element);
    dragRef.current = {
      element,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      active: false,
      target: null,
      frame: null,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.active) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < DRAG_THRESHOLD) return;
      drag.active = true;
      drag.element.dataset.dragging = "";
      suppressClick.current = true;
    }
    if (drag.frame !== null) return;
    drag.frame = requestAnimationFrame(() => {
      drag.frame = null;
      const target = dropTarget(drag.x, drag.y);
      if (target !== drag.target) {
        drag.target?.removeAttribute("data-drop-target");
        target?.setAttribute("data-drop-target", "true");
        drag.target = target;
      }
      drag.element.style.translate = `${drag.x - drag.startX}px ${drag.y - drag.startY}px`;
    });
  }

  function finishDrag(index: number, event: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.frame !== null) cancelAnimationFrame(drag.frame);
    if (!drag.active) {
      drag.element.getAnimations().forEach((animation) => animation.play());
      return;
    }

    const target = cancelled ? null : dropTarget(event.clientX, event.clientY);
    drag.target?.removeAttribute("data-drop-target");
    if (target && target !== drag.element) {
      drag.element.style.translate = `${event.clientX - drag.startX}px ${event.clientY - drag.startY}px`;
      swap(index, Number(target.dataset.scrap));
    } else {
      const positions = reduced ? [] : capturePositions([drag.element]);
      resetPosition(drag.element);
      settle(positions, true);
    }
  }

  return (
    <div className={styles.page}>
      <main id="main" className={styles.content}>
        <Link href="/#home" className={styles.backLink}>
          <span aria-hidden="true">←</span> Back to portfolio
        </Link>
        <header className={styles.heading}>
          <h1>
            INTERESTS<span className="heading-period">.</span>
          </h1>
          <div className={styles.controls}>
            <button
              className={styles.controlButton}
              type="button"
              onClick={toggleSwapMode}
              aria-pressed={swapMode}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 7h12l-3-3m3 3-3 3M17 17H5l3-3m-3 3 3 3" />
              </svg>
              <span>Swap</span>
            </button>
            <button
              className={styles.controlButton}
              type="button"
              onClick={undo}
              disabled={history.length === 0}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 14 4 9l5-5M4 9h10a6 6 0 1 1 0 12h-3" />
              </svg>
              <span>Undo</span>
            </button>
            <button className={styles.rearrange} type="button" onClick={rearrange}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 4-2 5-4m2-2c2-3 3-4 5-4h3m-4-4 4 4-4 4" />
              </svg>
              <span>Rearrange</span>
            </button>
          </div>
        </header>
        <p role="status" className={styles.status}>
          {statusMessage}
        </p>
        <div
          ref={board}
          className={`${styles.board} ${swapMode ? styles.swapActive : ""}`}
          role="group"
          aria-label="Interest stickers"
        >
          <div className={styles.backdrop} aria-hidden="true">
            <div className={styles.underleaf} data-backing />
            <div className={styles.sagePaper} data-backing />
            <div className={styles.gridPaper} data-backing />
            <div className={styles.rosePaper} data-backing />
            <div className={styles.cornerButton} data-backing>
              <ClothButton />
            </div>
            <div className={styles.blueStar} data-backing>
              <Star />
            </div>
            <div className={styles.pinkStar} data-backing>
              <Star />
            </div>
            <div className={styles.yellowStar} data-backing>
              <Star />
            </div>
          </div>
          {order.map((scrap, index) => {
            const photo = interestPhotos[scrap.id];
            const isSelected = selectedIndex === index;

            return (
              <div
                key={scrap.id}
                className={`${styles.scrap} ${styles[scraps[index].id]}`}
                style={
                  {
                    "--rotation": `${scrap.rotation}deg`,
                    "--label-tilt": `${scrap.labelTilt}deg`,
                    "--delay": `${90 + Math.floor(Math.abs(index - (order.length - 1) / 2)) * 45}ms`,
                  } as CSSProperties
                }
                data-scrap={index}
              >
                <button
                  className={`${styles.sticker} ${isSelected ? styles.selected : ""}`}
                  data-sound="pop"
                  type="button"
                  data-sticker
                  aria-label={scrap.label}
                  aria-pressed={isSelected}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={(event) => finishDrag(index, event, false)}
                  onLostPointerCapture={(event) => finishDrag(index, event, true)}
                  onPointerCancel={(event) => finishDrag(index, event, true)}
                  onClick={(event) => {
                    if (!suppressClick.current || event.detail === 0) select(index);
                  }}
                >
                  <span className={styles.cutout}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      loading={index < 3 ? "eager" : "lazy"}
                      sizes="(max-width: 700px) 144px, 170px"
                      draggable={false}
                    />
                  </span>
                  <span className={styles.stickerLabel} data-sticker-label aria-hidden="true">
                    {scrap.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
