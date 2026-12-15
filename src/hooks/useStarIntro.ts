"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

export function useStarIntro(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = root.querySelector<HTMLElement>(".id-section")!;
      const curtain = root.querySelector<HTMLElement>(".star-intro")!;
      const skipButton = root.querySelector<HTMLButtonElement>(".intro-skip")!;
      const replayButton = root.querySelector<HTMLButtonElement>(".intro-replay")!;
      const stars = gsap.utils.toArray<HTMLElement>(".hero-stars .discovery-star", root);
      const satellites = gsap.utils.toArray<SVGElement>(".intro-satellite", root);
      const lead = root.querySelector(".intro-lead")!;
      const orbit = root.querySelector(".intro-orbit")!;
      const aperture = root.querySelector(".intro-aperture")!;
      const license = root.querySelector(".travel-id")!;
      const stamp = root.querySelector(".rubber-stamp")!;
      let timeline: gsap.core.Timeline | null = null;
      let playing = false;
      let scrollAtStart = 0;
      const finish = () => {
        playing = false;
        root.classList.remove("intro-is-playing");
        curtain.style.removeProperty("visibility");
        stars.forEach((star) => star.removeAttribute("inert"));
        gsap.set([...stars, license, stamp], { clearProps: "transform,opacity,visibility" });
        if (document.activeElement === skipButton) replayButton.focus({ preventScroll: true });
      };
      const start = () => {
        timeline?.kill();
        // Recompute travel distances on every replay, including after a resize.
        gsap.set(stars, { clearProps: "transform,opacity" });
        const bounds = stage.getBoundingClientRect();
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const offsets = stars.map((star) => {
          const box = star.getBoundingClientRect();
          return { x: centerX - box.left - box.width / 2, y: centerY - box.top - box.height / 2 };
        });
        if (bounds.bottom < 100 || bounds.top > window.innerHeight) return;
        playing = true;
        scrollAtStart = window.scrollY;
        root.classList.add("intro-is-playing");
        stars.forEach((star) => star.setAttribute("inert", ""));
        gsap.set(curtain, { visibility: "visible" });
        gsap.set(aperture, { attr: { transform: "scale(0) rotate(-15)" } });
        gsap.set(lead, { svgOrigin: "0 0", x: -100, y: -650, rotation: -110, scale: 1.1, opacity: 1 });
        gsap.set(orbit, { svgOrigin: "0 0", rotation: -65 });
        gsap.set(satellites, { svgOrigin: "0 0", x: 0, y: 0, scale: 0, opacity: 1 });
        gsap.set(stars, { x: (i) => offsets[i].x, y: (i) => offsets[i].y, scale: 0, rotation: -100, opacity: 0 });
        gsap.set(license, { opacity: 0, scale: .9, rotation: 5, y: 35 });
        gsap.set(stamp, { scale: 1.6, opacity: 0 });
        timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
        // A falling star finds its weight; the others gather around it.
        timeline.to(lead, { x: 0, y: 0, rotation: -15, duration: .65, ease: "power2.in" })
          .to(lead, { scaleX: 1.28, scaleY: .78, duration: .12 }, .65)
          .to(lead, { scaleX: 1.1, scaleY: 1.1, duration: .28 }, .77)
          .to(satellites, {
            x: (i) => Math.cos(i / 11 * Math.PI * 2) * (i % 2 ? 155 : 115),
            y: (i) => Math.sin(i / 11 * Math.PI * 2) * (i % 2 ? 155 : 115),
            scale: (i) => .3 + (i % 3) * .1, rotation: (i) => i * 29,
            duration: .65, stagger: .025,
          }, .62)
          .to(orbit, { rotation: 95, duration: 1.1, ease: "power2.inOut" }, .65)
          // The cluster draws in before throwing the paper stars out to the edges.
          .to(satellites, {
            x: (i) => Math.cos(i / 11 * Math.PI * 2) * 65,
            y: (i) => Math.sin(i / 11 * Math.PI * 2) * 65,
            scale: .22, duration: .25, ease: "power2.in",
          }, 1.5)
          .to(lead, { scale: .82, rotation: 10, duration: .25, ease: "power2.in" }, 1.5)
          .to(satellites, {
            x: (i) => Math.cos(i / 11 * Math.PI * 2) * 950,
            y: (i) => Math.sin(i / 11 * Math.PI * 2) * 950,
            rotation: (i) => i * 29 + 150, scale: .65, opacity: 0, duration: .9,
          }, 1.75)
          .to(lead, { opacity: 0, duration: .12 }, 1.79)
          // The star itself becomes the window onto the real page.
          .fromTo(aperture, { attr: { transform: "scale(0.82) rotate(10)" } }, {
            attr: { transform: "scale(38) rotate(40)" }, duration: 1.3, ease: "power2.inOut", immediateRender: false,
          }, 1.8)
          .to(license, { opacity: 1, scale: 1, rotation: -1, y: 0, duration: .9 }, 1.85)
          .to(stars, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1, stagger: { amount: .16, from: "center" } }, 1.85)
          .to(stamp, { scale: 1, opacity: 1, duration: .22, ease: "power2.in" }, 2.8);
      };
      const skip = () => { if (playing) { timeline?.kill(); finish(); } };
      const key = (event: KeyboardEvent) => {
        if (playing && (event.key === "Escape" || event.key === "Tab")) skip();
      };
      const scroll = () => { if (playing && Math.abs(window.scrollY - scrollAtStart) > 4) skip(); };
      window.addEventListener("stars:replay", start);
      window.addEventListener("stars:skip", skip);
      window.addEventListener("keydown", key);
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", skip);
      if (window.scrollY < 100 && !window.location.hash) start();
      return () => {
        timeline?.kill();
        finish();
        window.removeEventListener("stars:replay", start);
        window.removeEventListener("stars:skip", skip);
        window.removeEventListener("keydown", key);
        window.removeEventListener("scroll", scroll);
        window.removeEventListener("resize", skip);
      };
    }, root);
    return () => media.revert();
  }, [ref]);
}
