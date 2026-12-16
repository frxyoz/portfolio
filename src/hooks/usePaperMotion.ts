"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onSmoothScroll } from "@/lib/scroll-sync";

/** Each object arrives as its material: dealt cards, printed receipt, posted letter. */
export function usePaperMotion(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const unsubscribe = onSmoothScroll(ScrollTrigger.update);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const machine = select(".receipt-machine")[0];
      const receipt = select(".experience-receipt");
      if (machine) {
        gsap.timeline({
          scrollTrigger: { trigger: machine, start: "top 88%", once: true },
        })
          .fromTo(receipt, { yPercent: -103 }, { yPercent: -66, duration: 0.48, ease: "power1.inOut" })
          .to(receipt, { yPercent: -28, duration: 0.46, ease: "power1.inOut" }, "+=0.045")
          .to(receipt, { yPercent: 0, duration: 0.55, ease: "power2.out", clearProps: "transform" }, "+=0.045");
      }

      const collection = select(".experience-projects")[0];
      if (collection) {
        gsap.timeline({
          scrollTrigger: { trigger: collection, start: "top 88%", once: true },
          defaults: { ease: "expo.out" },
        })
          .from(collection.querySelector(".collection-ticket"), {
            x: -45, rotation: -16, duration: 0.9, clearProps: "transform",
          })
          .from(collection.querySelectorAll(".experience-project-card"), {
            x: (index: number) => index % 2 ? -32 : 32,
            y: (index: number) => 45 + index * 8,
            rotation: (index: number) => index % 2 ? -9 : 9,
            scale: 0.93,
            duration: 0.95,
            stagger: 0.1,
            clearProps: "transform",
          }, 0.12);
      }

      select(".credentials-chapter").forEach((chapter: HTMLElement, index: number) => {
        const heading = chapter.querySelector("h2");
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: chapter, start: "top 89%", once: true },
          defaults: { ease: "expo.out" },
        });
        timeline.from(heading, {
          clipPath: "inset(0 100% 0 0)", duration: 0.8, clearProps: "clipPath",
        });
        if (index === 0) {
          timeline.from(chapter.querySelector(".education-summary"), {
            x: -18, duration: 0.7, clearProps: "transform",
          }, 0.12)
            .from(chapter.querySelectorAll(".coursework-list li"), {
              clipPath: "inset(0 100% 0 0 round 16px)",
              duration: 0.65, stagger: { each: 0.045, from: "start" }, clearProps: "clipPath",
            }, 0.22);
        } else {
          timeline.from(chapter.querySelectorAll(".skills-row"), {
            x: 22, duration: 0.75, stagger: 0.09, clearProps: "transform",
          }, 0.1)
            .from(chapter.querySelectorAll(".skill-mark"), {
              scale: 0.7, rotation: -12, duration: 0.6,
              stagger: { amount: 0.3 }, clearProps: "transform",
            }, 0.2);
        }
      });

      const postcard = select(".contact-postcard")[0];
      if (postcard) {
        gsap.timeline({
          scrollTrigger: { trigger: postcard, start: "top 88%", once: true },
          defaults: { ease: "expo.out" },
        })
          .from(postcard, {
            y: 65, rotation: -5, rotationX: 14, transformPerspective: 1100,
            transformOrigin: "50% 100%", duration: 1.15, clearProps: "transform,transformOrigin",
          })
          .from(select(".contact-heading > svg"), {
            scale: 0.65, rotation: -65, duration: 0.8, stagger: 0.12, clearProps: "transform",
          }, 0.12)
          .from(postcard.querySelector(".postcard-message"), {
            clipPath: "inset(0 100% 0 0)", duration: 0.8, clearProps: "clipPath",
          }, 0.22)
          .from(postcard.querySelector(".postage-stamp"), {
            scale: 1.35, rotation: 12, opacity: 0, duration: 0.5,
            ease: "power3.out", clearProps: "transform,opacity",
          }, 0.38)
          .from(postcard.querySelectorAll(".postmark path, .postmark circle"), {
            strokeDashoffset: 1, duration: 0.65, stagger: 0.07, clearProps: "strokeDashoffset",
          }, 0.62);
      }
    }, root);

    // Keyboard users never wait for an entrance to finish before reaching its controls.
    const revealFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const section = event.target.closest(".about-section, .credentials-chapter, .contact-section");
      if (!section) return;
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger && section.contains(trigger.trigger)) trigger.animation?.progress(1);
      });
    };
    root.addEventListener("focusin", revealFocus);
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    // Font metrics and image decoding can move chapter boundaries after first paint.
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(refreshFrame);
      unsubscribe();
      root.removeEventListener("focusin", revealFocus);
      media.revert();
    };
  }, [ref]);
}
