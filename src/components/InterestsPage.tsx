"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { interests } from "@/data/interests";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import StarStory from "./StarStory";
import { Star } from "./Star";
import { ClothButton } from "./ScrapbookDetails";
import styles from "./InterestsPage.module.css";

const scraps = [
  { id: "soccer", label: "Soccer", cell: 0, group: 0, note: 0, rotation: -8, color: "blue" },
  { id: "spurs", label: "Spurs", cell: 1, group: 0, note: 1, rotation: 6, color: "pink" },
  { id: "tactics", label: "FIFA / FM", cell: 2, group: 0, note: 2, rotation: -5, color: "green" },
  { id: "games", label: "Gaming", cell: 3, group: 1, note: 0, rotation: -7, color: "blue" },
  { id: "pokemon", label: "Pokémon", cell: 4, group: 1, note: 1, rotation: 8, color: "pink" },
  { id: "records", label: "Music", cell: 5, group: 2, note: 1, rotation: 5, color: "pink" },
  { id: "piano", label: "Piano", cell: 6, group: 2, note: 0, rotation: -4, color: "green" },
  { id: "noodles", label: "Noodles", cell: 7, group: 3, note: 0, rotation: 7, color: "yellow" },
  { id: "cooking", label: "Cooking", cell: 8, group: 3, note: 1, rotation: -6, color: "yellow" },
];

type Selection = { index: number; anchor: HTMLButtonElement; keyboard: boolean };

export default function InterestsPage() {
  const board = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSafe();
  const [slots, setSlots] = useState(() => scraps.map((_, index) => index));
  const [arrangements, setArrangements] = useState(0);
  const [selection, setSelection] = useState<Selection | null>(null);
  const selected = selection === null ? null : scraps[selection.index];
  const note = selected ? interests[selected.group].notes[selected.note] : null;

  useLayoutEffect(() => {
    gsap.registerPlugin(Flip);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(board.current!.querySelectorAll('[data-backing]'), {
          y: 12, rotation: -3, opacity: 0, duration: 0.6,
          stagger: 0.045, clearProps: "transform,opacity",
        })
        .from(board.current!.querySelectorAll('[data-scrap]'), {
          y: 24, rotation: -5, opacity: 0, scale: 0.94, duration: 0.7,
          stagger: { amount: 0.2 }, clearProps: "transform,opacity",
        }, 0.18);
    }, board);
    return () => media.revert();
  }, []);

  useEffect(() => {
    if (!selection) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('[data-sticker], .star-story')) setSelection(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelection(null);
        selection.anchor.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [selection]);

  useEffect(() => {
    const element = board.current;
    return () => {
      if (element) {
        Flip.killFlipsOf(element.querySelectorAll('[data-scrap]'));
        gsap.killTweensOf(element.querySelectorAll('[data-sticker] > span'));
      }
    };
  }, []);


  useEffect(() => {
    if (!reduced || !board.current) return;
    const artwork = board.current.querySelectorAll('[data-sticker] > span');
    gsap.killTweensOf(artwork);
    gsap.set(artwork, { clearProps: "transform" });
  }, [reduced]);

  function rearrange() {
    const elements = board.current!.querySelectorAll('[data-scrap]');
    Flip.killFlipsOf(elements);
    gsap.killTweensOf(elements);
    const before = reduced ? null : Flip.getState(elements);
    // Rotate between a few composed arrangements so every sticker moves.
    const step = 1 + Math.floor(Math.random() * (scraps.length - 1));
    flushSync(() => {
      setSelection(null);
      setSlots(previous => previous.map(slot => (slot + step) % scraps.length));
      setArrangements(previous => previous + 1);
    });
    if (before) Flip.from(before, {
      duration: 0.75, ease: "power3.out", scale: true,
      stagger: { amount: 0.08, from: "center" },
    });
  }

  function lift(button: HTMLButtonElement, raised: boolean) {
    gsap.to(button.firstElementChild, {
      y: raised && !reduced ? -7 : 0,
      scale: raised && !reduced ? 1.06 : 1,
      rotation: raised && !reduced ? 3 : 0,
      duration: reduced ? 0 : 0.35, ease: "power3.out", overwrite: true,
    });
  }

  function closeNote() {
    setSelection(null);
    selection?.anchor.focus({ preventScroll: true });
  }

  return (
    <div className={styles.page}>
      <main id="main" className={styles.content}>
        <Link href="/" className={styles.backLink}>
          <span aria-hidden="true">←</span> Back to portfolio
        </Link>
        <header className={styles.heading}>
          <h1>INTERESTS<span className="heading-period">.</span></h1>
          <button className={styles.rearrange} type="button" onClick={rearrange} aria-label="Rearrange the stickers">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 4-2 5-4m2-2c2-3 3-4 5-4h3m-4-4 4 4-4 4" /></svg>
            <span>Rearrange</span>
          </button>
        </header>
        <p role="status" className={styles.status}>
          {arrangements > 0 ? "Stickers rearranged." : ""}
        </p>
        <div ref={board} className={styles.board} role="group" aria-label="Interest stickers">
          <div className={styles.backdrop} aria-hidden="true">
            <div className={styles.underleaf} data-backing />
            <div className={styles.sagePaper} data-backing />
            <div className={styles.gridPaper} data-backing />
            <div className={styles.rosePaper} data-backing />
            <div className={styles.cornerButton} data-backing><ClothButton /></div>
            <div className={styles.blueStar} data-backing><Star /></div>
            <div className={styles.pinkStar} data-backing><Star /></div>
            <div className={styles.yellowStar} data-backing><Star /></div>
          </div>
          {scraps.map((scrap, index) => (
            <div
              key={scrap.id}
              className={`${styles.scrap} ${styles[scraps[slots[index]].id]}`}
              style={{ "--rotation": `${scrap.rotation}deg` } as CSSProperties}
              data-scrap
            >
              <button
                className={styles.sticker}
                data-sound="pop"
                type="button"
                data-sticker
                aria-label={`Read about ${scrap.label}`}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") lift(event.currentTarget, true); }}
                onPointerLeave={(event) => lift(event.currentTarget, false)}
                onFocus={(event) => lift(event.currentTarget, true)}
                onBlur={(event) => lift(event.currentTarget, false)}
                aria-expanded={selection?.index === index}
                aria-controls={selection?.index === index ? "interest-note" : undefined}
                onClick={(event) => setSelection(selection?.index === index ? null : { index, anchor: event.currentTarget, keyboard: event.detail === 0 })}
              >
                <span className={styles.cutout} aria-hidden="true" style={{ backgroundPosition: `${(scrap.cell % 3) * 50}% ${Math.floor(scrap.cell / 3) * 50}%` }} />
                <span className={styles.stickerLabel} aria-hidden="true">{scrap.label}</span>
              </button>
            </div>
          ))}
        </div>
        {selected && selection && note && (
          <StarStory
            key={selected.id}
            anchor={selection.anchor}
            title={selected.label}
            color={selected.color}
            id="interest-note"
            keyboard={selection.keyboard}
            close={closeNote}
          >
            <p>{note.text}</p>
            {"href" in note && <a href={note.href} target="_blank" rel="noreferrer">{note.label} ↗</a>}
          </StarStory>
        )}
      </main>
    </div>
  );
}
