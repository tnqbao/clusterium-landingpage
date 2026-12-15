"use client";

import { useEffect } from "react";

export function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector(".landing-page");
    if (!root || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    function configure() {
      observer?.disconnect();
      if (motion.matches) {
        targets.forEach(target => target.removeAttribute("data-entered"));
        return;
      }
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.entered = "true";
          observer?.unobserve(entry.target);
        }
      }, { threshold: 0.12 });
      targets.filter(target => !target.hasAttribute("data-entered")).forEach(target => observer!.observe(target));
    }
    configure();
    motion.addEventListener("change", configure);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", configure);
    };
  }, []);
  return null;
}
