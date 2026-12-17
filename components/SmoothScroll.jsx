"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIntro } from "@/components/IntroContext";

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Lenis smooth scrolling ONLY after the opening intro completes
 * (and skips when prefers-reduced-motion is enabled).
 */
export default function SmoothScroll() {
  const { introDone } = useIntro();

  useEffect(() => {
    if (!introDone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    window.__ascentLenis = lenis;

    const onResize = () => lenis.resize();
    window.addEventListener("resize", onResize, { passive: true });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Handle smooth anchor jumps via Lenis when clicking in-page #hash links
    const onAnchorClick = (e) => {
      if (e.defaultPrevented) return;
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.1 });
      }
    };
    document.addEventListener("click", onAnchorClick);

    // If visitor opened a section anchor directly (e.g. /#about), jump to it once intro unlocks scrolling
    let hashTimer = 0;
    if (window.location.hash && window.location.hash.length > 1) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        hashTimer = window.setTimeout(() => {
          lenis.scrollTo(target, { immediate: true });
        }, 60);
      }
    }

    return () => {
      if (hashTimer) window.clearTimeout(hashTimer);
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(onTick);
      if (window.__ascentLenis === lenis) {
        delete window.__ascentLenis;
      }
      lenis.destroy();
    };
  }, [introDone]);

  return null;
}
