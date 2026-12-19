import { ArrowDownRight, MoonStar, Sun } from "lucide-react";
import type { Lang, ThemeMode } from "../../data/portfolioContent";
import FlowerMark from "./FlowerMark";
import MusicWidget from "./MusicWidget";

type Props = {
  handle: string;
  label: string;
  lang: Lang;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
};

export default function TopBar({ handle, label, lang, theme, onToggleLang, onToggleTheme }: Props) {
  const es = lang === "es";
  return (
    <header className="js-topbar mast">
      <a className="mast-brand" href="#inicio">
        <FlowerMark size={27} className="js-flower" />
        <span className="js-handle">{handle}</span>
      </a>
      <span className="js-control mast-label">{label}</span>
      <nav>
        <a className="js-control mast-projects" href="#proyectos">
          {es ? "Proyectos" : "Projects"}
          <ArrowDownRight size={17} aria-hidden="true" />
        </a>
        <a className="js-control mast-projects" href="#cursos">
          {es ? "Cursos" : "Courses"}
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
