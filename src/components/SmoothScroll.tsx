"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** One scroll clock for Lenis and scroll-triggered motion, across all routes. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        prevent: (node) => node.matches("dialog, [data-lenis-prevent], .scroll-region"),
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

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
      ScrollTrigger.refresh();

      return () => {
        observer.disconnect();
        dialogObserver.disconnect();
        gsap.ticker.remove(tick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  return null;
}
