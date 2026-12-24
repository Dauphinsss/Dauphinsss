import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiGithub, SiLinkedin, SiYoutube } from "react-icons/si";
import { type Lang, profile, type ThemeMode } from "../../data/portfolioContent";
import FlowerMark from "./FlowerMark";
import MusicWidget from "./MusicWidget";
import PreferenceButtons from "./PreferenceButtons";
import { COMPACT } from "./screens";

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
  const [top, setTop] = useState(true);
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
      setTop(y < 24);
      if (
        y < element.offsetHeight ||
        nearEdge ||
        element.querySelector(":focus-visible, .music-credits:not([hidden])") ||
        document.querySelector("dialog[open]")
      ) {
        show();
        return;
      }
      if (document.documentElement.dataset.jump !== undefined) {
        pivot = y;
        setHidden(true);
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
  return { header, hidden, top };
}

const sections = [
  ["inicio", "Inicio", "Home"],
  ["proyectos", "Proyectos", "Projects"],
  ["servicios", "Servicios", "Services"],
  ["trayectoria", "Trayectoria", "Experience"],
  ["contacto", "Contacto", "Contact"],
] as const;
// Few and thick: the wave must not look like a bunch of hairs.
const lines = Array.from({ length: 7 }, (_, i) => i * 3.3);

export default function TopBar({ handle, ...preferences }: Props) {
  const { header, hidden, top } = useHeaderVisibility();
  const es = preferences.lang === "es";
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState("inicio");
  const [open, setOpen] = useState(false);
  const label = es ? "Menú" : "Menu";
  useEffect(() => {
    const compact = matchMedia(COMPACT);
    const close = () => {
      if (!compact.matches) dialog.current?.close();
    };
    compact.addEventListener("change", close);
    return () => compact.removeEventListener("change", close);
  }, []);
  const show = () => {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const current = sections
      .filter(
        ([id]) =>
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
          innerHeight * 0.38,
      )
      .at(-1);
    setActive(atEnd ? "contacto" : (current?.[0] ?? "inicio"));
    setOpen(true);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const brand = (
    <>
      <FlowerMark size={27} className="js-flower" />
      <span className="js-handle">{handle}</span>
    </>
  );
  return (
    <>
      <header ref={header} data-hidden={hidden} data-top={top} className="js-topbar mast">
        <a className="mast-brand" href="#inicio">
          {brand}
        </a>
        <nav aria-label={es ? "Navegación principal" : "Main navigation"}>
          {sections.slice(1, 4).map(([id, spanish, english]) => (
            <a key={id} className="js-control mast-projects" href={`#${id}`}>
              {es ? spanish : english}
              <ArrowDownRight size={17} aria-hidden="true" />
            </a>
          ))}
          <PreferenceButtons {...preferences} />
          <MusicWidget lang={preferences.lang} />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            aria-label={es ? "Abrir menú" : "Open menu"}
            onClick={show}
          >
            <span />
            <span />
          </button>
        </nav>
      </header>
      <dialog
        ref={dialog}
        id="mobile-menu"
        className="mobile-menu"
        aria-label={label}
        data-lenis-prevent=""
        onClose={() => setOpen(false)}
      >
        <div className="menu-head">
          <span className="mast-brand">{brand}</span>
          <PreferenceButtons {...preferences} />
          <button
            className="menu-toggle"
            type="button"
            aria-label={es ? "Cerrar menú" : "Close menu"}
            onClick={close}
          >
            <span />
            <span />
          </button>
        </div>
        <nav aria-label={label}>
          {sections.map(([id, spanish, english], i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={close}
              aria-current={active === id ? "location" : undefined}
              style={{ animationDelay: `${65 + i * 48}ms` }}
            >
              <span aria-hidden="true" className="menu-num">
                0{i + 1}
              </span>
              <span>{es ? spanish : english}</span>
              {active === id ? (
                <FlowerMark className="menu-current" />
              ) : (
                <ArrowDownRight aria-hidden="true" />
              )}
            </a>
          ))}
        </nav>
        <div className="menu-art" aria-hidden="true">
          <svg viewBox="0 -26 800 222" preserveAspectRatio="none" aria-hidden="true">
            {lines.map((i) => (
              <path
                key={i}
                d={`M-10 ${44 + i * 6} C120 ${-80 + i * 13},265 ${245 - i * 12},410 ${90 - i * 2} S660 ${-32 + i * 12},810 ${134 - i * 4}`}
              />
            ))}
          </svg>
        </div>
        <footer>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            <SiLinkedin aria-hidden="true" /> LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer">
            <SiGithub aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={profile.youtube} target="_blank" rel="noreferrer">
            <SiYoutube color="#ff0033" aria-hidden="true" /> YouTube{" "}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </footer>
      </dialog>
    </>
  );
}
