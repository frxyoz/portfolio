"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createTactileAudio, type Material } from "@/lib/tactile-audio";

const SOUND_KEY = "portfolio-sound";
const SOUND_CHANGE = "portfolio-sound-change";

function subscribePreference(notify: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === SOUND_KEY || event.key === null) {
      fallbackEnabled = undefined;
      notify();
    }
  };
  window.addEventListener("storage", storage);
  window.addEventListener(SOUND_CHANGE, notify);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(SOUND_CHANGE, notify);
  };
}

// Storage may be blocked; the control still works for the current visit.
let fallbackEnabled: boolean | undefined;
function readPreference() {
  if (fallbackEnabled !== undefined) return fallbackEnabled;
  try { return localStorage.getItem(SOUND_KEY) !== "off"; }
  catch { return true; }
}
function savePreference(enabled: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
    fallbackEnabled = undefined;
  } catch { fallbackEnabled = enabled; }
  window.dispatchEvent(new Event(SOUND_CHANGE));
}

/** Sound defaults on and remembers the visitor's choice across visits. */
export default function TactileSound() {
  const preference = useSyncExternalStore(subscribePreference, readPreference, () => true);
  const [unavailable, setUnavailable] = useState(false);
  const enabled = preference && !unavailable;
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
      setUnavailable(true);
      return null;
    }
  }, []);

  async function toggle() {
    if (enabledRef.current) {
      enabledRef.current = false;
      audio.current?.mute();
      savePreference(false);
      return;
    }
    enabledRef.current = true;
    savePreference(true);
    const current = await enableAudio();
    current?.play("paper");
  }

  useEffect(() => {
    enabledRef.current = enabled;
    if (!enabled) audio.current?.mute();
  }, [enabled]);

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
      if (!target(event)) return;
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
      audio.current?.play("pop", true);
    };
    const focus = (event: FocusEvent) => {
      const hit = target(event);
      if (hit?.element.matches(":focus-visible")) audio.current?.play("pop", true);
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("pointerover", hover);
    document.addEventListener("focusin", focus);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("click", click);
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
