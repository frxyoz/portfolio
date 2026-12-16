"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

/** Keep targets still; only their paper artwork follows the visitor's hand. */
export function useStarPlay(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    const hero = root?.querySelector<HTMLElement>(".id-section");
    if (!root || !hero) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stars = Array.from(hero.querySelectorAll<HTMLElement>(".discovery-star"));
      const animations = new Set<Animation>();
      const followers = stars.map((button) => {
        const artwork = button.querySelector<HTMLElement>(".star-response")!;
        return {
          button,
          x: gsap.quickTo(artwork, "x", { duration: .65, ease: "power3.out" }),
          y: gsap.quickTo(artwork, "y", { duration: .65, ease: "power3.out" }),
          rotation: gsap.quickTo(artwork, "rotation", { duration: .7, ease: "power3.out" }),
        };
      });
      let pointerFrame = 0;
      let pointerX = 0;
      let pointerY = 0;
      const reset = () => {
        cancelAnimationFrame(pointerFrame);
        pointerFrame = 0;
        followers.forEach(({ x, y, rotation }) => { x(0); y(0); rotation(0); });
      };
      const updateFollowers = () => {
        pointerFrame = 0;
        // Read geometry together before GSAP writes transforms.
        const bounds = followers.map(({ button }) => button.getBoundingClientRect());
        followers.forEach(({ x, y, rotation }, index) => {
          const box = bounds[index];
          const dx = pointerX - box.left - box.width / 2;
          const dy = pointerY - box.top - box.height / 2;
          const reach = Math.max(0, 1 - Math.hypot(dx, dy) / 240);
          x(dx * reach * .24); y(dy * reach * .24); rotation(dx * reach * .12);
        });
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || document.hidden || root.classList.contains("intro-is-playing") || root.classList.contains("intro-is-loading")) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!pointerFrame) pointerFrame = requestAnimationFrame(updateFollowers);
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
        // A touched paper star sends a small wave through the surrounding constellation.
        // Animate artwork, never the buttons, so every pointer target stays put.
        const origin = button.getBoundingClientRect();
        stars.forEach((neighbor) => {
          if (neighbor === button) return;
          const box = neighbor.getBoundingClientRect();
          const dx = box.left - origin.left, dy = box.top - origin.top;
          const distance = Math.hypot(dx, dy);
          if (distance > 650) return;
          const surface = neighbor.querySelector<HTMLElement>(".star-drawing")!;
          surface.getAnimations().forEach((animation) => { animation.cancel(); animations.delete(animation); });
          const force = (1 - distance / 800) * 19;
          const angle = Math.atan2(dy, dx);
          play(surface, [
            { transform: "translate(0, 0) rotate(0deg)" },
            { transform: `translate(${Math.cos(angle) * force}px, ${Math.sin(angle) * force}px) rotate(${dx > 0 ? 9 : -9}deg)`, offset: .32 },
            { transform: "translate(0, 0) rotate(0deg)" },
          ], { duration: 780, delay: distance * .28, easing: "cubic-bezier(.16,1,.3,1)" });
        });
        drawing.getAnimations().forEach((animation) => { animation.cancel(); animations.delete(animation); });
        play(drawing, [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(1.18, .78) rotate(-9deg)", offset: .18 },
          { transform: "scale(.9, 1.12) rotate(7deg)", offset: .46 },
          { transform: "scale(1) rotate(0deg)" },
        ], { duration: 540, easing: "cubic-bezier(.22,.7,.25,1)" });
        const layer = button.querySelector<HTMLElement>(".star-confetti")!;
        // Repeated taps replace the previous handful rather than accumulating particles.
        layer.querySelectorAll<HTMLElement>(".star-chip").forEach((chip) => {
          chip.getAnimations().forEach((animation) => { animation.cancel(); animations.delete(animation); });
          chip.remove();
        });
        const svg = button.querySelector("svg")!;
        for (let i = 0; i < 8; i++) {
          const chip = document.createElement("span");
          chip.className = "star-chip";
          chip.append(svg.cloneNode(true));
          chip.style.color = getComputedStyle(stars[(stars.indexOf(button) + i) % stars.length]).color;
          layer.append(chip);
          const angle = i / 8 * Math.PI * 2 - Math.PI / 2 + (stars.indexOf(button) % 3) * .2;
          const distance = 44 + button.clientWidth * .45 + (i % 3) * 13;
          const x = Math.cos(angle) * distance, y = Math.sin(angle) * distance;
          const animation = play(chip, [
            { transform: "translate(-50%, -50%) scale(.2)", opacity: 0 },
            { opacity: 1, offset: .12 },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${i % 2 ? 130 : -120}deg) scale(.85)`, opacity: .9, offset: .65 },
            { transform: `translate(calc(-50% + ${x * 1.12}px), calc(-50% + ${y + 28}px)) rotate(${i % 2 ? 175 : -160}deg) scale(.35)`, opacity: 0 },
          ], { duration: 700 + (i % 3) * 60, easing: "cubic-bezier(.16,1,.3,1)" });
          animation.onfinish = () => { animations.delete(animation); chip.remove(); };
        }
      };
      const visibility = () => {
        root.classList.toggle("page-is-hidden", document.hidden);
        if (document.hidden) reset();
      };
      visibility();
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", reset);
      hero.addEventListener("click", burst);
      document.addEventListener("visibilitychange", visibility);
      return () => {
        cancelAnimationFrame(pointerFrame);
        hero.removeEventListener("pointermove", move);
        hero.removeEventListener("pointerleave", reset);
        hero.removeEventListener("click", burst);
        document.removeEventListener("visibilitychange", visibility);
        animations.forEach((animation) => animation.cancel());
        hero.querySelectorAll(".star-chip").forEach((chip) => chip.remove());
        root.classList.remove("page-is-hidden");
      };
    }, root);
    return () => media.revert();
  }, [ref]);
}
