import { useEffect, useMemo, useRef, useState } from "react";
import { SiGithub, SiLinkedin, SiYoutube } from "react-icons/si";
import { copy, type Lang, profile, type ThemeMode } from "../../data/portfolioContent";
import { portfolioParts } from "./animatePortfolio";
import ContactCTA from "./ContactCTA";
import CoursesSection from "./CoursesSection";
import HeroSection from "./HeroSection";
import { whenIdle } from "./idle";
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

type Props = {
  /** Language of the generated page. */
  initialLang: Lang;
  /** `/en` is always English. The home page follows the visitor instead. */
  fixed?: boolean;
};

export default function PortfolioApp({ initialLang, fixed = false }: Props) {
  // Server-safe defaults: the real preference is read after mount, otherwise
  // the SSR markup and the first client render disagree and hydration fails.
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const dictionary = useMemo(() => copy[lang], [lang]);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!fixed) setLang(detectLang());
    setTheme(detectTheme());
    setMounted(true);
  }, [fixed]);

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

    const cancelIdle = whenIdle(() => {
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
    });

    return () => {
      cancelled = true;
      cancelIdle();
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

    const cancelIdle = whenIdle(() => {
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
        ([{ gsap }, { ScrollTrigger }]) => {
          if (cancelled || !mainRef.current) return;
          gsap.registerPlugin(ScrollTrigger);
          const ctx = gsap.context(() => {}, mainRef);
          let next = () => {};
          const run = (index: number) => {
            const part = portfolioParts[index];
            if (!part) return;
            ctx.add(() => part(gsap));
            next = whenIdle(() => run(index + 1));
          };
          run(0);
          const ro = new ResizeObserver(() => ScrollTrigger.refresh());
          ro.observe(mainRef.current);
          cleanup = () => {
            next();
            ro.disconnect();
            ctx.revert();
          };
        },
      );
    });

    return () => {
      cancelled = true;
      cancelIdle();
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
          linkedin={profile.linkedin}
          cv={profile.cv[lang]}
        />

        <footer className="js-footer">
          <span>© {profile.name}</span>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            <SiLinkedin aria-hidden="true" /> LinkedIn
          </a>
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
