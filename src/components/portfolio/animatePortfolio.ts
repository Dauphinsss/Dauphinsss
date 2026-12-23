import type { gsap as GSAP } from "gsap";

// All transforms here belong to the parent GSAP context, including the scroll triggers.
export function animatePortfolio(gsap: typeof GSAP) {
  const hero = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: true },
  });
  // The outgoing type and the disc move on separate planes.
  hero
    .to(
      ".cover h1 > span",
      { xPercent: (i) => [-38, -22, -76][i], yPercent: 10, stagger: 0.06, duration: 0.82 },
      0,
    )
    .to(".orbit", { scale: 1.34, rotation: 75, yPercent: 14, duration: 0.95 }, 0)
    .to(".art-object", { rotation: 12, scale: 0.86, yPercent: -14, duration: 1 }, 0)
    .to(".cover-link svg", { rotate: 45, duration: 0.5 }, 0);
  gsap.to(".js-flower", {
    rotation: 720,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.35 },
  });
  const elements = gsap.utils.toArray<HTMLElement>;
  for (const title of elements(".kinetic")) {
    gsap.from(title.children, {
      yPercent: 110,
      rotation: 12,
      transformOrigin: "0% 100%",
      stagger: 0.038,
      ease: "power2.out",
      duration: 0.65,
      scrollTrigger: {
        trigger: title,
        start: "clamp(top 102%)",
        end: "clamp(top 70%)",
        scrub: 0.24,
      },
    });
  }
  gsap.from(".folio-heading sup", {
    rotate: -55,
    scale: 0,
    ease: "back.out(2)",
    scrollTrigger: {
      trigger: ".folio-heading",
      start: "top 88%",
      toggleActions: "play none none reverse",
    },
  });
  // Phones replace the preview window with the stacked cards.
  for (const preview of elements(".preview-window")) {
    gsap.from(preview, {
      clipPath: "inset(0 22% 0 0)",
      xPercent: -7,
      ease: "power2.out",
      scrollTrigger: { trigger: ".folio-layout", start: "top bottom", end: "top 50%", scrub: 0.22 },
    });
  }
  gsap.from(".services details", {
    x: 14,
    opacity: 0,
    stagger: 0.065,
    duration: 0.67,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".services details",
      start: "top 95%",
      toggleActions: "play none none reverse",
    },
  });
  gsap.fromTo(
    ".spindle",
    { xPercent: -5, rotation: 10 },
    {
      xPercent: 10,
      rotation: -8,
      ease: "none",
      scrollTrigger: { trigger: ".services", start: "top bottom", end: "bottom top", scrub: 0.4 },
    },
  );
  for (const row of elements(".course")) {
    const reveal = gsap.timeline({
      scrollTrigger: { trigger: row, start: "clamp(top 101%)", end: "clamp(top 74%)", scrub: 0.2 },
    });
    reveal
      .from(row.querySelectorAll(".course-logo"), {
        clipPath: "inset(0 100% 0 0)",
        duration: 0.5,
        ease: "power2.out",
      })
      .from(
        row.querySelectorAll(".course-meta,h3,p,a"),
        { x: 18, opacity: 0, stagger: 0.045, duration: 0.55, ease: "power2.out" },
        0,
      );
  }
  const closing = gsap.timeline({
    scrollTrigger: {
      trigger: ".js-cta",
      start: "clamp(top 98%)",
      toggleActions: "play none none reverse",
    },
  });
  closing
    .from(".curtain span", {
      scaleY: 0,
      stagger: { amount: 0.38, from: "center" },
      duration: 0.48,
      ease: "power2.inOut",
    })
    .from(".js-cta h2", { yPercent: 60, opacity: 0, duration: 0.55, ease: "power3.out" }, 0.43)
    .from(".js-cta-action", { y: 20, duration: 0.36, stagger: 0.055 }, 0.47);
}
