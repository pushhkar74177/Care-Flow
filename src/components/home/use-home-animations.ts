import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useHomeAnimations(rootRef: RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const select = gsap.utils.selector(rootRef);
      const heroBadge = select("[data-hero-badge]")[0] as HTMLElement | undefined;
      const heroTitle = select("[data-hero-title]")[0] as HTMLElement | undefined;
      const heroCopy = select("[data-hero-copy]")[0] as HTMLElement | undefined;
      const heroActions = select("[data-hero-action]") as HTMLElement[];
      const heroPanels = select("[data-hero-panel]") as HTMLElement[];
      const sections = select("[data-animate-section]") as HTMLElement[];
      const featureCards = select("[data-feature-card]") as HTMLElement[];
      const facilityCards = select("[data-facility-card]") as HTMLElement[];
      const doctorCards = select("[data-doctor-card]") as HTMLElement[];
      const stepCards = select("[data-step-card]") as HTMLElement[];
      const capabilityCards = select("[data-capability-card]") as HTMLElement[];
      const testimonialCards = select("[data-testimonial-card]") as HTMLElement[];
      const scrollVisuals = select("[data-scroll-visual]") as HTMLElement[];

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroBadge) intro.from(heroBadge, { autoAlpha: 0, y: 18, duration: 0.55 });
      if (heroTitle) intro.from(heroTitle, { autoAlpha: 0, y: 26, duration: 0.72 }, "-=0.25");
      if (heroCopy) intro.from(heroCopy, { autoAlpha: 0, y: 20, duration: 0.62 }, "-=0.4");
      if (heroActions.length > 0) {
        intro.from(heroActions, { autoAlpha: 0, y: 18, duration: 0.45, stagger: 0.08 }, "-=0.35");
      }
      if (heroPanels.length > 0) {
        intro.from(heroPanels, { autoAlpha: 0, y: 24, duration: 0.65, stagger: 0.1 }, "-=0.4");
      }

      sections.forEach((section) => {
        gsap.from(section, {
          autoAlpha: 0,
          y: 34,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        });
      });

      const staggerGroups = [featureCards, facilityCards, doctorCards, stepCards, capabilityCards, testimonialCards];
      staggerGroups.forEach((group) => {
        if (group.length === 0) return;

        gsap.from(group, {
          autoAlpha: 0,
          y: 22,
          duration: 0.65,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: group[0].parentElement,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
      });

      scrollVisuals.forEach((visual, index) => {
        const image = visual.querySelector("img");

        gsap.fromTo(
          visual,
          { autoAlpha: 0, y: 34, scale: 0.98 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            delay: index * 0.04,
            ease: "power2.out",
            scrollTrigger: {
              trigger: visual,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          },
        );

        if (image) {
          gsap.fromTo(
            image,
            { yPercent: -4, scale: 1.06 },
            {
              yPercent: 6,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: visual,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [rootRef]);
}
