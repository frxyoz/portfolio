"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

/** Lively hero stars: idle drift, local cursor sway, ink connections, and click feedback. */
export function useStarPlay(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    const hero = root?.querySelector<HTMLElement>(".id-section");
    if (!root || !hero) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stars = Array.from(hero.querySelectorAll<HTMLElement>(".discovery-star"));
      const animations = new Set<Animation>();
      // Move only the artwork; the button targets remain stationary.
      const namespace = "http://www.w3.org/2000/svg";
      const constellation = document.createElementNS(namespace, "svg");
      constellation.classList.add("hero-constellation");
      constellation.setAttribute("aria-hidden", "true");
      const threads = stars.map((_, index) => {
        const path = document.createElementNS(namespace, "path");
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", ["var(--blue)", "var(--pink)", "var(--yellow)", "var(--green)"][index % 4]);
        path.setAttribute("stroke-width", "1.4");
        constellation.append(path);
        return path;
      });
      hero.append(constellation);
      const followers = stars.map(button => {
        const artwork = button.querySelector<HTMLElement>(".star-response")!;
        return {
          artwork,
          x: gsap.quickTo(artwork, "x", { duration: .65, ease: "power3.out" }),
          y: gsap.quickTo(artwork, "y", { duration: .65, ease: "power3.out" }),
          rotation: gsap.quickTo(artwork, "rotation", { duration: .7, ease: "power3.out" }),
        };
      });
      let pointerFrame = 0, pointerX = 0, pointerY = 0;
      const hideThreads = () => {
        cancelAnimationFrame(pointerFrame); pointerFrame = 0;
        threads.forEach(path => { path.style.opacity = "0"; });
        followers.forEach(({ x, y, rotation }) => { x(0); y(0); rotation(0); });
      };
      const drawThreads = () => {
        pointerFrame = 0;
        const heroBox = hero.getBoundingClientRect();
        const bounds = stars.map(star => star.getBoundingClientRect());
        constellation.setAttribute("viewBox", `0 0 ${heroBox.width} ${heroBox.height}`);
        bounds.forEach((box, index) => {
          const ax = box.left + box.width / 2 - heroBox.left;
          const ay = box.top + box.height / 2 - heroBox.top;
          const px = pointerX - heroBox.left, py = pointerY - heroBox.top;
          const dx = px - ax, dy = py - ay;
          const reach = Math.max(0, 1 - Math.hypot(dx, dy) / 380);
          followers[index].x(dx * reach * .24);
          followers[index].y(dy * reach * .24);
          followers[index].rotation(dx * reach * .12);
          threads[index].setAttribute("d", `M${ax} ${ay}Q${(ax + px) / 2 + dy * .18} ${(ay + py) / 2 - dx * .18} ${px} ${py}`);
          threads[index].style.opacity = String(reach * .6);
        });
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || document.hidden || root.classList.contains("intro-is-playing") || root.classList.contains("intro-is-loading")) return;
        pointerX = event.clientX; pointerY = event.clientY;
        if (!pointerFrame) pointerFrame = requestAnimationFrame(drawThreads);
      };
      const play = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) => {
        const animation = element.animate(frames, options);
        animations.add(animation);
        animation.onfinish = () => { animations.delete(animation); };
        return animation;
      };
      const burst = (event: MouseEvent) => {
        const button = (event.target as Element).closest<HTMLElement>(".discovery-star");
        if (!button) return;
        const drawing = button.querySelector<HTMLElement>(".star-drawing")!;
        // Direct activation moves only this star; neighboring keepsakes stay still.
        drawing.getAnimations().forEach((animation) => { animation.cancel(); animations.delete(animation); });
        play(drawing, [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(1.18, .78) rotate(-9deg)", offset: .18 },
          { transform: "scale(.9, 1.12) rotate(7deg)", offset: .46 },
          { transform: "scale(1) rotate(0deg)" },
        ], { duration: 540, easing: "cubic-bezier(.22,.7,.25,1)" });
        const layer = button.querySelector<HTMLElement>(".star-confetti")!;
        // Repeated taps replace the previous handful rather than accumulating particles.
        layer.querySelectorAll<HTMLElement>(".star-chip, .star-shockwave").forEach((chip) => {
          chip.getAnimations().forEach((animation) => { animation.cancel(); animations.delete(animation); });
          chip.remove();
        });
        for (let ring = 0; ring < 3; ring++) {
          const wave = document.createElement("span");
          wave.className = "star-shockwave";
          layer.append(wave);
          const pulse = play(wave, [
            { transform: "translate(-50%, -50%) scale(.2)", opacity: .65 },
            { transform: `translate(-50%, -50%) scale(${2.2 + ring * .7})`, opacity: 0 },
          ], { duration: 1000, delay: ring * 95, easing: "cubic-bezier(.16,1,.3,1)" });
          pulse.onfinish = () => { animations.delete(pulse); wave.remove(); };
        }
        const svg = button.querySelector("svg")!;
        for (let i = 0; i < 24; i++) {
          const chip = document.createElement("span");
          chip.className = "star-chip";
          chip.append(svg.cloneNode(true));
          chip.style.color = getComputedStyle(stars[(stars.indexOf(button) + i) % stars.length]).color;
          layer.append(chip);
          const angle = i / 24 * Math.PI * 2 - Math.PI / 2 + (stars.indexOf(button) % 3) * .2;
          const distance = 76 + button.clientWidth * .65 + (i % 4) * 28;
          const x = Math.cos(angle) * distance, y = Math.sin(angle) * distance;
          const animation = play(chip, [
            { transform: "translate(-50%, -50%) scale(.2)", opacity: 0 },
            { opacity: 1, offset: .12 },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${i % 2 ? 130 : -120}deg) scale(.85)`, opacity: .9, offset: .65 },
            { transform: `translate(calc(-50% + ${x * 1.12}px), calc(-50% + ${y + 28}px)) rotate(${i % 2 ? 175 : -160}deg) scale(.35)`, opacity: 0 },
          ], { duration: 1050 + (i % 4) * 90, easing: "cubic-bezier(.16,1,.3,1)" });
          animation.onfinish = () => { animations.delete(animation); chip.remove(); };
        }
      };
      const visibility = () => {
        root.classList.toggle("page-is-hidden", document.hidden);
        if (document.hidden) { hideThreads(); animations.forEach(animation => animation.finish()); }
      };
      visibility();
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", hideThreads);
      hero.addEventListener("click", burst);
      document.addEventListener("visibilitychange", visibility);
      return () => {
        hideThreads();
        constellation.remove();
        followers.forEach(({ artwork }) => gsap.set(artwork, { clearProps: "transform" }));
        hero.removeEventListener("pointermove", move);
        hero.removeEventListener("pointerleave", hideThreads);
        hero.removeEventListener("click", burst);
        document.removeEventListener("visibilitychange", visibility);
        animations.forEach((animation) => animation.cancel());
        hero.querySelectorAll(".star-chip, .star-shockwave").forEach((chip) => chip.remove());
        root.classList.remove("page-is-hidden");
      };
    }, root);
    return () => media.revert();
  }, [ref]);
}
