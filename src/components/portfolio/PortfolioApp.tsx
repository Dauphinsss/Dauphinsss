import { useEffect, useMemo, useRef, useState } from "react";
import { copy, type Lang, profile, type ThemeMode } from "../../data/portfolioContent";
import ContactCTA from "./ContactCTA";
import CoursesSection from "./CoursesSection";
import HeroSection from "./HeroSection";
import InfoCards from "./InfoCards";
import NowSection from "./NowSection";
import ProjectsSection from "./ProjectsSection";
import ScrollProgress from "./ScrollProgress";
import TopBar from "./TopBar";
import WorkShowcase from "./WorkShowcase";

function detectLang(): Lang {
  const stored = localStorage.getItem("lang");
  if (stored === "en" || stored === "es") return stored;
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

function detectTheme(): ThemeMode {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function PortfolioApp() {
  // Server-safe defaults: the real preference is read after mount, otherwise
  // the SSR markup and the first client render disagree and hydration fails.
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const dictionary = useMemo(() => copy[lang], [lang]);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setLang(detectLang());
    setTheme(detectTheme());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = lang;
    localStorage.setItem("lang", lang);
  }, [lang, mounted]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme, mounted]);

  // Lenis drives the scroll position; GSAP's ticker drives Lenis, so both stay
  // on a single rAF loop and ScrollTrigger reads the smoothed value.
  useEffect(() => {
    if (!mounted) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup = () => {};

    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        // Slightly quicker than the default so it reads as eased, not laggy.
        const lenis = new Lenis({
          duration: 0.82,
          anchors: true,
          wheelMultiplier: 1,
          easing: (t: number) => 1 - (1 - t) ** 4,
        });
        const raf = (time: number) => lenis.raf(time * 1000);

        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        cleanup = () => {
          gsap.ticker.remove(raf);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let cancelled = false;
    let cleanup = () => {};

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !mainRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          // Below the fold: each block waits until it is actually scrolled to.
          const reveal = (target: string, vars: gsap.TweenVars) => {
            for (const el of gsap.utils.toArray<HTMLElement>(target)) {
              gsap.from(el, {
                ...vars,
                clearProps: "all",
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              });
            }
          };

          reveal(".course", { y: 20, opacity: 0, duration: 0.55, ease: "power3.out" });
          reveal(".js-work", { y: 34, opacity: 0, duration: 0.7, ease: "power3.out" });
          reveal(".js-cards .card", { y: 26, opacity: 0, duration: 0.6, ease: "power3.out" });
          reveal(".js-cta", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out" });
          reveal(".js-footer", { y: 10, opacity: 0, duration: 0.4 });

          gsap.from(".js-now-line", {
            yPercent: 115,
            duration: 0.75,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: { trigger: ".js-now", start: "top 85%", once: true },
          });

          gsap.to(".art-object", {
            yPercent: -4,
            ease: "none",
            scrollTrigger: { trigger: ".js-hero", start: "top top", end: "bottom top", scrub: 0.6 },
          });

          gsap.from(".js-cta-action", {
            y: 12,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "all",
            scrollTrigger: { trigger: ".js-cta", start: "top 78%", once: true },
          });

          gsap.from(".js-link", {
            x: -10,
            opacity: 0,
            duration: 0.4,
            stagger: 0.06,
            clearProps: "all",
            scrollTrigger: { trigger: ".js-cards", start: "top 80%", once: true },
          });
        }, mainRef);
        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [mounted]);

  useEffect(() => {
    const section = location.hash.slice(1);
    if (!mounted || !["proyectos", "cursos"].includes(section)) return;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) document.getElementById(section)?.scrollIntoView();
    });
    return () => {
      active = false;
    };
  }, [mounted]);

  const toggleLang = () => setLang((prev) => (prev === "es" ? "en" : "es"));
  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <>
      {mounted && <ScrollProgress />}
      <main className="site" ref={mainRef}>
        <TopBar
          handle={profile.handle}
          label={dictionary.label}
          lang={lang}
          theme={theme}
          onToggleLang={toggleLang}
          onToggleTheme={toggleTheme}
        />

        <HeroSection name={profile.name} bio={dictionary.bio} projects={dictionary.projectsTitle} />

        <ProjectsSection title={dictionary.projectsTitle} items={dictionary.projects} lang={lang} />

        <CoursesSection lang={lang} />

        <WorkShowcase title={dictionary.workTitle} items={dictionary.workItems} />

        <InfoCards
          aboutTitle={dictionary.aboutTitle}
          aboutText={dictionary.aboutText}
          linksTitle={dictionary.linksTitle}
          labels={{
            github: dictionary.github,
            youtube: dictionary.youtube,
            email: dictionary.email,
            whatsapp: dictionary.whatsapp,
          }}
        />

        <NowSection title={dictionary.nowTitle} items={dictionary.nowItems} />

        <ContactCTA
          title={dictionary.ctaTitle}
          text={dictionary.ctaText}
          labels={{
            email: dictionary.ctaEmail,
            whatsapp: dictionary.ctaWhatsapp,
            cv: dictionary.ctaCv,
          }}
          email={profile.email}
          whatsapp={profile.whatsapp}
          cv={profile.cv}
        />

        <footer className="js-footer mt-8 border-t border-[var(--border)] pt-4 [font-family:var(--font-mono)] text-sm text-[color:var(--muted)]">
          {dictionary.footer}
        </footer>
      </main>
    </>
  );
}
