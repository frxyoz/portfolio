"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { interests } from "@/data/interests";
import styles from "./InterestsPage.module.css";

const scraps = [
  { id: "soccer", label: "Soccer", caption: "since I was six", cell: 0, group: 0, note: 0, rotation: -13 },
  { id: "spurs", label: "Tottenham", caption: "come on you Spurs", cell: 1, group: 0, note: 1, rotation: 12 },
  { id: "tactics", label: "FIFA & Football Manager", caption: "one more season…", cell: 2, group: 0, note: 2, rotation: -9 },
  { id: "games", label: "Gaming", caption: "building my team", cell: 3, group: 1, note: 0, rotation: -15 },
  { id: "pokemon", label: "Pokémon", caption: "a little competitive", cell: 4, group: 1, note: 1, rotation: 14 },
  { id: "records", label: "Listening to music", caption: "always listening", cell: 5, group: 2, note: 1, rotation: 11 },
  { id: "piano", label: "Piano", caption: "my kind of downtime", cell: 6, group: 2, note: 0, rotation: -9 },
  { id: "noodles", label: "Noodles", caption: "will never say no", cell: 7, group: 3, note: 0, rotation: 13 },
  { id: "cooking", label: "Cooking & baking", caption: "learning as I go", cell: 8, group: 3, note: 1, rotation: -12 },
];

function Cutout({ cell, className = "" }: { cell: number; className?: string }) {
  return <span aria-hidden="true" className={`${styles.cutout} ${className}`} style={{ backgroundPosition: `${(cell % 3) * 50}% ${Math.floor(cell / 3) * 50}%` }} />;
}

export default function InterestsPage() {
  const board = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState(() => scraps.map((_, index) => index));

  function shuffleScraps() {
    // A single-cycle permutation moves every scrap, including on repeated clicks.
    const next = [...slots];
    for (let index = next.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * index);
      [next[index], next[other]] = [next[other], next[index]];
    }
    setSlots(next);
  }
  const [activeNote, setActiveNote] = useState<{ anchor: HTMLElement; panel: HTMLElement } | null>(null);
  const [visited, setVisited] = useState<string[]>([]);


  useEffect(() => {
    if (!activeNote) return;
    const { anchor, panel } = activeNote;
    let frame = 0;
    function positionNote() {
      const rect = anchor.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const gutter = 16;
      const gap = 12;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const clamp = (value: number, maximum: number) => Math.max(gutter, Math.min(value, maximum));
      let left: number;
      let top: number;

      if (rect.right + gap + width <= viewportWidth - gutter) {
        left = rect.right + gap;
        top = rect.top + (rect.height - height) / 2;
      } else if (rect.left - gap - width >= gutter) {
        left = rect.left - gap - width;
        top = rect.top + (rect.height - height) / 2;
      } else {
        left = rect.left + (rect.width - width) / 2;
        top = rect.bottom + gap + height <= viewportHeight - gutter
          ? rect.bottom + gap
          : rect.top - gap - height;
      }
      const x = `${clamp(left, viewportWidth - width - gutter)}px`;
      const y = `${clamp(top, viewportHeight - height - gutter)}px`;
      if (panel.style.left !== x) panel.style.left = x;
      if (panel.style.top !== y) panel.style.top = y;
      // Keep the note attached through hover transforms, shuffle, and scrolling.
      frame = requestAnimationFrame(positionNote);
    }
    positionNote();
    return () => cancelAnimationFrame(frame);
  }, [activeNote]);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width - 0.5) * 12}px`);
    event.currentTarget.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height - 0.5) * 12}px`);
  }

  return (
    <main id="main" className={styles.page}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="/" className={styles.home}><span aria-hidden="true">←</span> Back home</Link>
        <span>Olric&apos;s scrapbook</span>
        <Link href="/interests" aria-current="page">Interests</Link>
      </nav>

      <div ref={board} className={styles.board} onPointerMove={move} onPointerLeave={() => {
        board.current?.style.setProperty("--mx", "0px");
        board.current?.style.setProperty("--my", "0px");
      }}>
        <header className={styles.intro}>
          <h1>A few of my<br /><span>favorite</span> things<span className={styles.period}>.</span></h1>
          <p>A little bit of life outside the code.</p>
          <span className={styles.instruction}>Pick a sticker. There&apos;s a story.</span>
          <svg className={styles.arrow} viewBox="0 0 100 65" fill="none" aria-hidden="true"><path d="M5 8C46-3 80 14 72 50M58 38l14 16 15-15" /></svg>
        </header>

        <span className={`${styles.doodle} ${styles.starOne}`} aria-hidden="true"><svg viewBox="0 0 60 60"><path d="m30 2 6 20 21-5-15 16 11 18-22-8-15 15 2-23L2 23l21-2Z" /></svg></span>
        <span className={`${styles.doodle} ${styles.starTwo}`} aria-hidden="true"><svg viewBox="0 0 60 60"><path d="m30 2 6 20 21-5-15 16 11 18-22-8-15 15 2-23L2 23l21-2Z" /></svg></span>

        {scraps.map((scrap, index) => {
          const note = interests[scrap.group].notes[scrap.note];
          const slot = scraps[slots[index]];
          return (
            <div key={scrap.id} className={`${styles.scrap} ${styles[slot.id]}`} style={{ "--rotation": `${slot.rotation}deg`, "--delay": `${index * 65}ms`, "--direction": index % 2 ? -1 : 1 } as CSSProperties}>
              <button id={`sticker-${scrap.id}`} type="button" className={styles.sticker} popoverTarget={`note-${scrap.id}`} aria-label={`Read about ${scrap.label}`}>
                <Cutout cell={scrap.cell} />
                <span className={styles.openHint} aria-hidden="true">+</span>
              </button>
              <span className={styles.caption}>{scrap.caption}</span>
              <div id={`note-${scrap.id}`} popover="auto" className={styles.note} onToggle={(event) => {
                if (event.newState === "open") {
                  const anchor = document.getElementById(`sticker-${scrap.id}`);
                  if (anchor) setActiveNote({ anchor, panel: event.currentTarget });
                  setVisited(previous => previous.includes(scrap.id) ? previous : [...previous, scrap.id]);
                } else {
                  const panel = event.currentTarget;
                  setActiveNote(previous => previous?.panel === panel ? null : previous);
                }
              }}>
                <button type="button" popoverTarget={`note-${scrap.id}`} popoverTargetAction="hide" className={styles.close} aria-label="Close note">×</button>
                <Cutout cell={scrap.cell} className={styles.noteArt} />
                <div className={styles.noteCopy}>
                  <h2>{scrap.label}</h2>
                  <p>{note.text}</p>
                  {"href" in note && <a href={note.href} target="_blank" rel="noreferrer">{note.label} ↗</a>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <footer className={styles.footer}>
        <span aria-live="polite">{visited.length ? `${visited.length} of ${scraps.length} little stories discovered` : "A collection of things I keep coming back to."}</span>
        <button type="button" onClick={shuffleScraps}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 4-2 5-4m2-2c2-3 3-4 5-4h3m-4-4 4 4-4 4" /></svg> Shuffle the scraps</button>
      </footer>
    </main>
  );
}
