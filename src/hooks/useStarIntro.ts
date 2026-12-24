"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

// Keep the opening for fresh visits, not client-side returns from a detail page.
let introPlayed = false;

function isClientReturn(): boolean {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!nav?.name) return false;
  try {
    const initialPath = new URL(nav.name).pathname.replace(/\/+$/, "") || "/";
    const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    return initialPath !== currentPath;
  } catch {
    return false;
  }
}

export function useStarIntro(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = root.querySelector<HTMLElement>(".id-section")!;
      const curtain = root.querySelector<HTMLElement>(".star-intro")!;
      const stars = gsap.utils.toArray<HTMLElement>(".hero-stars .discovery-star", root);
      const satellites = gsap.utils.toArray<SVGElement>(".intro-satellite", root);
      const lead = root.querySelector(".intro-lead")!;
      const flightLines = root.querySelector(".intro-flight-lines")!;
      const rings = root.querySelector(".intro-orbit-rings")!;
      const ringPaths = rings.querySelectorAll("ellipse");
      const orbit = root.querySelector(".intro-orbit")!;
      const aperture = root.querySelector(".intro-aperture")!;
      const license = root.querySelector(".travel-id")!;
      const loader = root.querySelector<HTMLElement>(".intro-loader")!;
      const loadingFill = root.querySelector(".intro-loading-fill")!;
      let timeline: gsap.core.Timeline | null = null;
      let playing = false;
      let waiting = false;
      let cancelled = false;
      let assetTimeout: number | undefined;
      let frame = 0;
      let scrollAtStart = 0;
      const finish = () => {
        cancelled = true;
        playing = false;
        waiting = false;
        window.clearTimeout(assetTimeout);
        cancelAnimationFrame(frame);
        gsap.killTweensOf(loadingFill);
        document.documentElement.classList.remove("intro-is-pending");
        root.classList.remove("intro-is-loading", "intro-is-playing");
        curtain.style.removeProperty("visibility");
        stars.forEach((star) => star.removeAttribute("inert"));
        gsap.set([...stars, license], { clearProps: "transform,opacity,visibility" });
      };
      const start = () => {
        if (cancelled) return;
        introPlayed = true;
        timeline?.kill();
        // Measure only after the hero's fonts and portrait are ready.
        gsap.set(stars, { clearProps: "transform,opacity" });
        const bounds = stage.getBoundingClientRect();
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const offsets = stars.map((star) => {
          const box = star.getBoundingClientRect();
          return { x: centerX - box.left - box.width / 2, y: centerY - box.top - box.height / 2 };
        });
        if (bounds.bottom < 100 || bounds.top > window.innerHeight) { finish(); return; }
        waiting = false;
        playing = true;
        scrollAtStart = window.scrollY;
        root.classList.add("intro-is-playing");
        stars.forEach((star) => star.setAttribute("inert", ""));
        gsap.set(curtain, { visibility: "visible" });
        gsap.set(aperture, { attr: { transform: "scale(0) rotate(-15)" } });
        gsap.set(flightLines, { opacity: 0, scaleY: .2, svgOrigin: "-100 -480" });
        gsap.set(lead, { svgOrigin: "0 0", x: -100, y: -650, rotation: -110, scale: 1.1, opacity: 1 });
        gsap.set(rings, { opacity: 0, scale: .4, svgOrigin: "0 0" });
        gsap.set(ringPaths, { strokeDashoffset: 1 });
        gsap.set(orbit, { svgOrigin: "0 0", rotation: -65 });
        gsap.set(satellites, { svgOrigin: "0 0", x: 0, y: 0, scale: 0, opacity: 1 });
        gsap.set(stars, { x: (i) => offsets[i].x, y: (i) => offsets[i].y, scale: 0, rotation: -100, opacity: 0 });
        gsap.set(license, { opacity: 0, scale: .9, rotation: 5, rotationX: 9, transformPerspective: 1000, y: 46 });
        root.classList.remove("intro-is-loading");
        document.documentElement.classList.remove("intro-is-pending");
        timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
        // A falling star finds its weight; the others gather around it.
        timeline.to(flightLines, { opacity: .55, scaleY: 1, duration: .4, ease: "power2.in" }, .08)
          .to(flightLines, { opacity: 0, duration: .22 }, .53)
          .to(lead, { x: 0, y: 0, rotation: -15, duration: .65, ease: "power2.in" }, 0)
          .to(lead, { scaleX: 1.28, scaleY: .78, duration: .12 }, .65)
          .to(lead, { scaleX: 1.1, scaleY: 1.1, duration: .28 }, .77)
          .to(satellites, {
            x: (i) => Math.cos(i / satellites.length * Math.PI * 2) * (i % 2 ? 225 : 150),
            y: (i) => Math.sin(i / satellites.length * Math.PI * 2) * (i % 2 ? 225 : 150),
            scale: (i) => .15 + (i % 5) * .08, rotation: (i) => i * 29,
            duration: .65, stagger: .01,
          }, .62)
          .to(rings, { opacity: .5, scale: 1, rotation: 35, duration: .65 }, .55)
          .to(ringPaths, { strokeDashoffset: 0, stagger: .06, duration: .75 }, .55)
          .to(rings, { scale: 2.3, opacity: 0, rotation: 95, duration: .8 }, 1.3)
          .to(orbit, { rotation: 155, duration: .8, ease: "power2.inOut" }, .65)
          // The cluster draws in before throwing the paper stars out to the edges.
          .to(satellites, {
            x: (i) => Math.cos(i / satellites.length * Math.PI * 2) * 65,
            y: (i) => Math.sin(i / satellites.length * Math.PI * 2) * 65,
            scale: .22, duration: .25, ease: "power2.in",
          }, 1.2)
          .to(lead, { scale: .82, rotation: 10, duration: .25, ease: "power2.in" }, 1.2)
          .to(satellites, {
            x: (i) => Math.cos(i / satellites.length * Math.PI * 2) * 950,
            y: (i) => Math.sin(i / satellites.length * Math.PI * 2) * 950,
            rotation: (i) => i * 29 + 150, scale: .65, opacity: 0, duration: .9,
          }, 1.45)
          .to(lead, { opacity: 0, duration: .12 }, 1.49)
          // The star itself becomes the window onto the real page.
          .fromTo(aperture, { attr: { transform: "scale(0.82) rotate(10)" } }, {
            attr: { transform: "scale(38) rotate(40)" }, duration: 1, ease: "power2.inOut", immediateRender: false,
          }, 1.5)
          .to(license, { opacity: 1, scale: 1, rotation: -1, rotationX: 0, y: 0, duration: .9 }, 1.55)
          .to(stars, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: .92, stagger: { amount: .16, from: "center" } }, 1.55);
      };
      const skip = () => { if (playing || waiting) { timeline?.kill(); finish(); } };
      const key = (event: KeyboardEvent) => {
        if ((playing || waiting) && (event.key === "Escape" || event.key === "Tab")) skip();
      };
      const scroll = () => { if ((playing || waiting) && Math.abs(window.scrollY - scrollAtStart) > 4) skip(); };
      window.addEventListener("keydown", key);
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", skip);
      const clientReturn = isClientReturn();
      if (!introPlayed && !clientReturn && window.scrollY < 100 && !window.location.hash) {
        waiting = true;
        scrollAtStart = window.scrollY;
        root.classList.add("intro-is-loading");
        document.documentElement.classList.add("intro-is-pending");
        const portrait = root.querySelector<HTMLImageElement>(".id-photo img");
        const heading = root.querySelector<HTMLElement>(".id-information h1")!;
        const tasks = [
          document.fonts.load(`16px ${getComputedStyle(license).fontFamily}`),
          document.fonts.load(`16px ${getComputedStyle(heading).fontFamily}`),
          document.fonts.ready,
          portrait?.decode(),
        ];
        let completed = 0;
        gsap.set(loadingFill, { attr: { width: 0 } });
        loader.setAttribute("aria-valuenow", "0");
        const assets = Promise.allSettled(tasks.map((task) => Promise.resolve(task).finally(() => {
          if (cancelled) return;
          completed++;
          const progress = completed / tasks.length * 100;
          loader.setAttribute("aria-valuenow", String(progress));
          gsap.to(loadingFill, { attr: { width: progress }, duration: .22, ease: "power2.out", overwrite: true });
        })));
        void Promise.race([
          assets.then(() => "ready" as const),
          new Promise<"timeout">((resolve) => { assetTimeout = window.setTimeout(() => resolve("timeout"), 1800); }),
        ]).then((result) => {
          window.clearTimeout(assetTimeout);
          if (cancelled) return;
          if (result === "timeout") { finish(); return; }
          // Let loaded font metrics and decoded pixels reach the render pipeline.
          gsap.to(loadingFill, {
            attr: { width: 100 }, duration: .22, ease: "power2.out", overwrite: true,
            onComplete: () => { frame = requestAnimationFrame(() => { frame = requestAnimationFrame(start); }); },
          });
        });
      } else {
        if (clientReturn) introPlayed = true;
        document.documentElement.classList.remove("intro-is-pending");
      }
      return () => {
        timeline?.kill();
        finish();
        window.removeEventListener("keydown", key);
        window.removeEventListener("scroll", scroll);
        window.removeEventListener("resize", skip);
      };
    }, root);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.remove("intro-is-pending");
    }
    return () => {
      media.revert();
      document.documentElement.classList.remove("intro-is-pending");
    };
  }, [ref]);
}
