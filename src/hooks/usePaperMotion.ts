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
      // Distinct scroll layers keep interaction and entrance transforms independent.
      const hero = select(".id-section")[0];
      if (hero) {
        gsap.to(select(".hero-license-scene"), {
          y: 135, scale: .86, rotation: -7, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .65 },
        });
        gsap.to(select(".hero-stars"), {
          yPercent: -22, scale: 1.22, rotation: 13, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .9 },
        });
      }

      const restoreHeadings: (() => void)[] = [];
      select(".experience-left > h2, .credentials-chapter > h2, .contact-heading > h2").forEach((heading: HTMLElement) => {
        const originalLabel = heading.getAttribute("aria-label");
        heading.setAttribute("aria-label", heading.textContent ?? "");
        const replacements: { source: Text; nodes: Node[] }[] = [];
        Array.from(heading.childNodes).forEach((source) => {
          if (!(source instanceof Text)) return;
          const fragment = document.createDocumentFragment();
          const nodes: Node[] = [];
          (source.textContent ?? "").split(/(\s+)/).forEach((word) => {
            if (/^\s+$/.test(word)) {
              const space = document.createTextNode(word); nodes.push(space); fragment.append(space); return;
            }
            if (!word) return;
            const wrapper = document.createElement("span");
            wrapper.className = "motion-word"; wrapper.setAttribute("aria-hidden", "true");
            Array.from(word).forEach((letter) => {
              const glyph = document.createElement("span"); glyph.className = "motion-letter";
              glyph.textContent = letter; wrapper.append(glyph);
            });
            nodes.push(wrapper); fragment.append(wrapper);
          });
          replacements.push({ source, nodes }); source.replaceWith(fragment);
        });
        gsap.from(heading.querySelectorAll(".motion-letter"), {
          yPercent: 115, rotation: (i: number) => i % 2 ? 16 : -16,
          transformOrigin: "50% 100%", duration: 1.05,
          stagger: { amount: .38 }, ease: "expo.out", clearProps: "transform,transformOrigin",
          scrollTrigger: { trigger: heading, start: "top 91%", once: true },
        });
        restoreHeadings.push(() => {
          replacements.forEach(({ source, nodes }) => { if (nodes[0]?.parentNode) nodes[0].parentNode.replaceChild(source, nodes[0]); nodes.slice(1).forEach(node => node.parentNode?.removeChild(node)); });
          if (originalLabel === null) heading.removeAttribute("aria-label"); else heading.setAttribute("aria-label", originalLabel);
        });
      });

      // One translation per card: no opposing drift, scale or 3D pivot at arrival.
      select(".experience-project-card").forEach((card: HTMLElement, index: number) => {
        card.setAttribute("data-entrance-active", "true");
        gsap.fromTo(card, { "--card-arrival-y": "38px" }, {
          "--card-arrival-y": "0px", duration: 1.15, delay: index > 0 && index % 2 === 0 ? .055 : 0,
          ease: "power2.out", clearProps: "--card-arrival-y,willChange",
          onStart: () => { card.style.willChange = "translate"; },
          onComplete: () => { card.removeAttribute("data-entrance-active"); },
          scrollTrigger: { trigger: card, start: "top 94%", once: true },
        });
      });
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
        gsap.from(collection.querySelector(".collection-ticket"), {
          x: -28, rotation: -6, duration: 1.1, ease: "power2.out", clearProps: "transform",
          scrollTrigger: { trigger: collection, start: "top 92%", once: true },
        });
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

      const pocket = select("[data-pocket]")[0];
      if (pocket) {
        // Reveal the stitches from the pocket out. Keep hover transforms on the stickers.
        gsap.timeline({
          scrollTrigger: { trigger: pocket, start: "top 89%", once: true },
        })
          .from(pocket.querySelector("svg"), {
            clipPath: "inset(0 50% 0 50%)", duration: .85,
            ease: "power2.inOut", clearProps: "clipPath",
          }, .12)
          .from(pocket.querySelector("a"), {
            y: 24, rotation: -4, duration: .66, ease: "power3.out",
            clearProps: "transform",
          }, 0)
          .from(pocket.querySelectorAll("[data-pocket-stickers] > span"), {
            "--peek": "56px", duration: .55, ease: "back.out(1.6)",
            stagger: { each: .075, from: "center" }, clearProps: "--peek",
          }, .23);
      }

      const postcard = select(".contact-postcard")[0];
      if (postcard) {
        gsap.timeline({
          scrollTrigger: { trigger: postcard, start: "top 88%", once: true },
          defaults: { ease: "expo.out" },
        })
          .from(postcard, {
            opacity: .55, duration: .8, clearProps: "opacity",
          })
          .from(select(".contact-heading > svg"), {
            opacity: .4, duration: .65, stagger: .08, clearProps: "opacity",
          }, 0.12)
          .from(postcard.querySelector(".postcard-message"), {
            opacity: .55, duration: .65, clearProps: "opacity",
          }, 0.22)
          .from(postcard.querySelector(".postage-stamp"), {
            opacity: .3, duration: .5,
            ease: "power2.out", clearProps: "opacity",
          }, 0.38)
          .from(postcard.querySelectorAll(".postmark path, .postmark circle"), {
            strokeDashoffset: 1, duration: 0.65, stagger: 0.07, clearProps: "strokeDashoffset",
          }, 0.62)
          .from(postcard.querySelectorAll(".postcard-address label, .address-lines > *, .contact-socials > a"), {
            opacity: .55, duration: .5, stagger: .04,
            clearProps: "opacity",
          }, .45);
      }
      return () => { restoreHeadings.forEach(restore => restore()); select("[data-entrance-active]").forEach((element: HTMLElement) => element.removeAttribute("data-entrance-active")); };
    }, root);

    // Keyboard users never wait for an entrance to finish before reaching its controls.
    const revealFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const section = event.target.closest(".about-section, .credentials-chapter, [data-pocket], .contact-section");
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
