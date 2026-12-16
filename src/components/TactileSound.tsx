"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createTactileAudio, type Material } from "@/lib/tactile-audio";

/** Sound starts enabled; audio unlocks on interaction and stays quiet on page load. */
export default function TactileSound() {
  const [enabled, setEnabled] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const audio = useRef<ReturnType<typeof createTactileAudio> | null>(null);
  const enabledRef = useRef(true);

  const enableAudio = useCallback(async () => {
    try {
      audio.current ??= createTactileAudio();
      const current = audio.current;
      await current.enable();
      // Muting or unmounting while resume is pending must not start playback.
      return enabledRef.current && audio.current === current ? current : null;
    } catch {
      enabledRef.current = false;
      audio.current?.dispose();
      audio.current = null;
      setEnabled(false);
      setUnavailable(true);
      return null;
    }
  }, []);

  async function toggle() {
    if (enabledRef.current) {
      enabledRef.current = false;
      audio.current?.mute();
      setEnabled(false);
      return;
    }
    enabledRef.current = true;
    setEnabled(true);
    const current = await enableAudio();
    current?.play("paper");
  }

  useEffect(() => {
    const target = (event: Event) => {
      if (!enabledRef.current || document.hidden || !(event.target instanceof Element)) return null;
      const element = event.target.closest<HTMLElement>("[data-sound]");
      if (!element || element.closest('[inert], [aria-disabled="true"], :disabled')) return null;
      const material = element.dataset.sound;
      if (material !== "paper" && material !== "metal" && material !== "stamp" && material !== "pop") return null;
      return { element, material: material as Material };
    };
    const unlock = (event: Event) => {
      if (!enabledRef.current || document.hidden) return;
      if (event.target instanceof Element && event.target.closest(".sound-toggle")) return;
      void enableAudio();
    };
    const click = async (event: MouseEvent) => {
      const hit = target(event);
      if (!hit) return;
      const current = await enableAudio();
      current?.play(hit.material);
    };
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const hit = target(event);
      if (!hit || (event.relatedTarget instanceof Node && hit.element.contains(event.relatedTarget))) return;
      audio.current?.play(hit.material === "pop" ? "paper" : hit.material, true);
    };
    const focus = (event: FocusEvent) => {
      const hit = target(event);
      if (hit?.element.matches(":focus-visible")) audio.current?.play(hit.material === "pop" ? "paper" : hit.material, true);
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("click", click);
    document.addEventListener("pointerover", hover);
    document.addEventListener("focusin", focus);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("click", click);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", focus);
      audio.current?.dispose();
      audio.current = null;
    };
  }, [enableAudio]);

  return (
    <button className="sound-toggle" type="button" onClick={toggle}
      aria-label={unavailable ? "Sound unavailable in this browser" : "Tactile sound effects"}
      aria-pressed={enabled} disabled={unavailable} title={enabled ? "Turn sound effects off" : "Turn sound effects on"}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M11 4 6 8H3v8h3l5 4V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        {enabled ? <path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /> : <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
      </svg>
      <span>Sound {unavailable ? "unavailable" : enabled ? "on" : "off"}</span>
    </button>
  );
}
