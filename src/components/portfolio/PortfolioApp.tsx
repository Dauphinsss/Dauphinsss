import { useEffect, useMemo, useRef, useState } from "react";
import { SiGithub, SiYoutube } from "react-icons/si";
import { copy, type Lang, profile, type ThemeMode } from "../../data/portfolioContent";
import { animatePortfolio } from "./animatePortfolio";
import ContactCTA from "./ContactCTA";
import CoursesSection from "./CoursesSection";
import HeroSection from "./HeroSection";
import ProjectsSection from "./ProjectsSection";
import ScrollProgress from "./ScrollProgress";
import Services from "./Services";
import TopBar from "./TopBar";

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
    // Phones paint the browser bar with this colour.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#020202" : "#ffffff");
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

  // biome-ignore lint/correctness/useExhaustiveDependencies: changing lang replaces the animated letter nodes.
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
          animatePortfolio(gsap);
        }, mainRef);
        const ro = new ResizeObserver(() => ScrollTrigger.refresh());
        ro.observe(mainRef.current);
        cleanup = () => {
          ro.disconnect();
          ctx.revert();
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [mounted, lang]);

  useEffect(() => {
    const section =
      location.hash === "#cursos"
        ? "trayectoria"
        : location.hash === "#resultados"
          ? "proyectos"
          : location.hash.slice(1);
    if (!mounted || !["proyectos", "trayectoria", "servicios", "contacto"].includes(section))
      return;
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
          lang={lang}
          theme={theme}
          onToggleLang={toggleLang}
          onToggleTheme={toggleTheme}
        />

        <HeroSection name={profile.name} bio={dictionary.bio} projects={dictionary.projectsTitle} />

        <ProjectsSection title={dictionary.projectsTitle} items={dictionary.projects} lang={lang} />

        <Services lang={lang} />

        <CoursesSection lang={lang} />

        <ContactCTA
          title={dictionary.ctaTitle}
          labels={{
            email: dictionary.ctaEmail,
            whatsapp: dictionary.ctaWhatsapp,
            cv: dictionary.ctaCv,
          }}
          email={profile.email}
          whatsapp={profile.whatsapp}
          cv={profile.cv}
        />

        <footer className="js-footer">
          <span>© {profile.name}</span>
          <a href={profile.github} target="_blank" rel="noreferrer">
            <SiGithub aria-hidden="true" /> GitHub
          </a>
          <a href={profile.youtube} target="_blank" rel="noreferrer">
            <SiYoutube aria-hidden="true" color="#ff0033" /> YouTube
          </a>
        </footer>
      </main>
    </>
  );
}
