"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { updateScrollAnimations } from "@/lib/scroll-sync";

/** One scroll clock for Lenis and scroll-triggered motion, across all routes. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        prevent: (node) => node.matches("dialog, [data-lenis-prevent], .scroll-region"),
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", updateScrollAnimations);
      gsap.ticker.add(tick);

      // Modal wheel events stay native; background inertia stops immediately.
      const syncLock = () => {
        const locked = document.body.style.overflow === "hidden" ||
          !!document.querySelector("dialog[open]");
        if (locked) lenis.stop();
        else if (lenis.isStopped) lenis.start();
      };
      const observer = new MutationObserver(syncLock);
      observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });
      const dialogObserver = new MutationObserver(syncLock);
      dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
      syncLock();

      return () => {
        observer.disconnect();
        dialogObserver.disconnect();
        gsap.ticker.remove(tick);
        lenis.off("scroll", updateScrollAnimations);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  return null;
}
