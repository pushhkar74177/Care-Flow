import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

interface RevealOptions {
  delay?: number;
  y?: number;
  duration?: number;
  stagger?: number;
}

export const useGsapReveal = <T extends HTMLElement>({
  delay = 0,
  y = 28,
  duration = 0.8,
  stagger = 0.1,
}: RevealOptions = {}) => {
  const scope = useRef<T>(null);

  useLayoutEffect(() => {
    if (!scope.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const select = gsap.utils.selector(scope);
      const revealItems = select("[data-reveal]") as HTMLElement[];
      const staggerGroups = select("[data-stagger]") as HTMLElement[];
      const navItems = select("[data-nav-item]") as HTMLElement[];

      gsap.set(revealItems, { autoAlpha: 0, y });
      gsap.set(navItems, { autoAlpha: 0, x: -18 });

      staggerGroups.forEach((group) => {
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-stagger-item]"));
        if (items.length > 0) {
          gsap.set(items, { autoAlpha: 0, y: y * 0.7 });
        }
      });

      const timeline = gsap.timeline({ delay });

      if (navItems.length > 0) {
        timeline.to(
          navItems,
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.04,
          },
          0,
        );
      }

      if (revealItems.length > 0) {
        timeline.to(
          revealItems,
          {
            autoAlpha: 1,
            y: 0,
            duration,
            ease: "power3.out",
            stagger,
          },
          navItems.length > 0 ? 0.08 : 0,
        );
      }

      staggerGroups.forEach((group, index) => {
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-stagger-item]"));
        if (items.length === 0) return;

        timeline.to(
          items,
          {
            autoAlpha: 1,
            y: 0,
            duration: duration * 0.95,
            ease: "power3.out",
            stagger: 0.07,
          },
          0.14 + index * 0.08,
        );
      });
    }, scope);

    return () => ctx.revert();
  }, [delay, duration, stagger, y]);

  return scope;
};
