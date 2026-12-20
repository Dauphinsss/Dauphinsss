import { ArrowDownRight, MoonStar, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang, ThemeMode } from "../../data/portfolioContent";
import FlowerMark from "./FlowerMark";
import MusicWidget from "./MusicWidget";

type Props = {
  handle: string;
  lang: Lang;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
};

function useHeaderVisibility() {
  const header = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let pivot = window.scrollY;
    let nearEdge = false;
    const show = () => {
      pivot = window.scrollY;
      setHidden(false);
    };
    const scroll = () => {
      const y = Math.max(0, window.scrollY);
      if (
        y < element.offsetHeight ||
        nearEdge ||
        element.querySelector(":focus-visible, .music-credits:not([hidden])") ||
        document.querySelector("dialog[open]")
      ) {
        show();
        return;
      }
      const delta = y - pivot;
      if (delta > 38 || delta < -10) {
        setHidden(delta > 0);
        pivot = y;
      }
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      nearEdge = event.clientY <= 12;
      if (nearEdge) show();
    };
    const leave = () => {
      nearEdge = false;
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", show);
    };
  }, []);
  return { header, hidden };
}

export default function TopBar({ handle, lang, theme, onToggleLang, onToggleTheme }: Props) {
  const { header, hidden } = useHeaderVisibility();
  const es = lang === "es";
  return (
    <header ref={header} data-hidden={hidden} className="js-topbar mast">
      <a className="mast-brand" href="#inicio">
        <FlowerMark size={27} className="js-flower" />
        <span className="js-handle">{handle}</span>
      </a>
      <nav>
        <a className="js-control mast-projects" href="#proyectos">
          {es ? "Proyectos" : "Projects"}
          <ArrowDownRight size={17} aria-hidden="true" />
        </a>
        <a className="js-control mast-projects" href="#servicios">
          {es ? "Servicios" : "Services"}
          <ArrowDownRight size={17} aria-hidden="true" />
        </a>
        <a className="js-control mast-projects" href="#trayectoria">
          {es ? "Trayectoria" : "Experience"}
          <ArrowDownRight size={17} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="js-control"
          onClick={onToggleLang}
          aria-label="Change language"
        >
          {lang.toUpperCase()}
        </button>
        <button
          type="button"
          className="js-control"
          onClick={onToggleTheme}
          aria-label="Change theme"
        >
          {theme === "dark" ? <Sun size={20} /> : <MoonStar size={20} />}
        </button>
        <MusicWidget />
      </nav>
    </header>
  );
}
