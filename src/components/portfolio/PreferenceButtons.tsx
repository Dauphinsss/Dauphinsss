import { MoonStar, Sun } from "lucide-react";
import { flushSync } from "react-dom";
import type { Lang, ThemeMode } from "../../data/portfolioContent";

type Props = {
  lang: Lang;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
};

function change(button: HTMLButtonElement, kind: "theme" | "language", update: () => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  const root = document.documentElement;
  if (!document.startViewTransition) {
    root
      .getAnimations()
      .filter((animation) => animation.id === "preference")
      .forEach((animation) => {
        animation.cancel();
      });
    update();
    root.animate([{ opacity: 0.7 }, { opacity: 1 }], {
      id: "preference",
      duration: 260,
      easing: "ease-out",
    });
    return;
  }
  if (kind === "theme") {
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--wipe-center", `${x}px ${y}px`);
    root.style.setProperty("--wipe-radius", `${Math.ceil(radius)}px`);
  }
  root.dataset.switch = kind;
  const transition = document.startViewTransition(() => flushSync(update));
  transition.ready.catch(() => {}); // A quick second click can interrupt the first reveal.
}

export default function PreferenceButtons({ lang, theme, onToggleLang, onToggleTheme }: Props) {
  const es = lang === "es";
  const dark = theme === "dark";
  return (
    <>
      <button
        type="button"
        className="js-control lang-switch"
        onClick={(e) => change(e.currentTarget, "language", onToggleLang)}
        aria-label={es ? "Cambiar a inglés" : "Switch to Spanish"}
      >
        <span key={lang}>{lang.toUpperCase()}</span>
      </button>
      <button
        type="button"
        className="js-control theme-switch"
        onClick={(e) => change(e.currentTarget, "theme", onToggleTheme)}
        aria-label={
          dark
            ? es
              ? "Activar tema claro"
              : "Switch to light theme"
            : es
              ? "Activar tema oscuro"
              : "Switch to dark theme"
        }
      >
        {dark ? <Sun size={20} /> : <MoonStar size={20} />}
      </button>
    </>
  );
}
