"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onSmoothScroll } from "@/lib/scroll-sync";

/** Paper settles, stamps press, and the experience sheet feeds through its slot. */
export function usePaperMotion(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const unsubscribe = onSmoothScroll(ScrollTrigger.update);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
      // Do not replay the hero over a restored scroll position or a deep link.
      if (window.scrollY < 100 && !window.location.hash) {
        const stage = root.querySelector(".id-section")!.getBoundingClientRect();
        hero.from(select(".hero-stars .discovery-star"), {
          x: (_index: number, element: HTMLElement) => {
            const bounds = element.getBoundingClientRect();
            return stage.left + stage.width / 2 - bounds.left - bounds.width / 2;
          },
          y: (_index: number, element: HTMLElement) => {
            const bounds = element.getBoundingClientRect();
            return stage.top + stage.height / 2 - bounds.top - bounds.height / 2;
          },
          opacity: 0, scale: 0, rotation: -50, duration: 0.7,
          stagger: { amount: 0.16, from: "center" },
          // Preserve --x, --y and --size: clearing all inline styles collapses the stars.
          clearProps: "transform,opacity",
        }).from(select(".travel-id"), {
          y: 48, rotation: 4, scale: 0.94, opacity: 0, duration: 0.72,
          clearProps: "transform,opacity",
        }, 0.38).from(select(".rubber-stamp"), {
          scale: 1.5, opacity: 0, duration: 0.24,
          clearProps: "transform,opacity",
        }, 0.95);
      }

      select(".project-entry").forEach((entry: HTMLElement, index: number) => {
        gsap.timeline({
          scrollTrigger: { trigger: entry, start: "top 88%", toggleActions: "play none none none" },
          defaults: { ease: "power3.out", duration: 0.75, clearProps: "all" },
        }).from(entry.querySelector(".project-art"), {
          x: index % 2 ? 32 : -32, y: 18, rotation: index % 2 ? 6 : -6,
          opacity: 0, scale: 0.97,
        }).from(entry.querySelector(".project-entry-copy"), {
          y: 16, opacity: 0, duration: 0.55,
        }, 0.12);
      });

      gsap.from(select(".experience-receipt"), {
        yPercent: -105, duration: 2.2, ease: "power1.inOut", clearProps: "all",
        scrollTrigger: { trigger: select(".receipt-machine")[0], start: "top 85%", toggleActions: "play none none none" },
      });
      gsap.from(select(".about-flower"), {
        rotation: -40, duration: 1.1, ease: "power3.out", clearProps: "all",
        scrollTrigger: { trigger: select(".receipt-machine")[0], start: "top 85%", toggleActions: "play none none none" },
      });
      select(".credentials-chapter").forEach((chapter: HTMLElement) => {
        gsap.from(chapter.querySelectorAll(".credentials-content > *"), {
          y: 12, opacity: 0, duration: 0.5, stagger: 0.06, ease: "power2.out", clearProps: "all",
          scrollTrigger: { trigger: chapter, start: "top 85%", toggleActions: "play none none none" },
        });
      });
      gsap.timeline({
        scrollTrigger: { trigger: select(".contact-postcard")[0], start: "top 88%", toggleActions: "play none none none" },
        defaults: { ease: "power3.out", clearProps: "all" },
      }).from(select(".contact-postcard"), {
        y: 32, rotation: 3, opacity: 0, duration: 0.8,
      }).from(select(".contact-heading > svg"), {
        scale: 0.5, rotation: -35, duration: 0.5, stagger: 0.08,
      }, 0.1);
    }, root);

    // Keyboard navigation never waits for an offscreen entrance to finish.
    const revealFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const section = event.target.closest(".project-entry, .receipt-machine, .credentials-chapter, .contact-section");
      if (!section) return;
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger && section.contains(trigger.trigger)) trigger.animation?.progress(1);
      });
    };
    root.addEventListener("focusin", revealFocus);
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(refreshFrame);
      unsubscribe();
      root.removeEventListener("focusin", revealFocus);
      media.revert();
    };
  }, [ref]);
}
