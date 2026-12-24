import { AppWindow, ChevronsUpDown, PanelsTopLeft } from "lucide-react";
import type { CSSProperties } from "react";
import { FaWindows } from "react-icons/fa6";
import {
  SiAiohttp,
  SiCloudflare,
  SiExpo,
  SiExpress,
  SiFlask,
  SiGoogleappsscript,
  SiJavascript,
  SiNestjs,
  SiNextdotjs,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiTauri,
  SiThreedotjs,
  SiTypescript,
  SiWebgl,
} from "react-icons/si";
import type { Lang } from "../../data/portfolioContent";

// Multicolor marks from @iconify-json/logos (CC0, github.com/gilbarbara/logos).
const logos = {
  Tauri: { icon: SiTauri, light: "#167e90", dark: "#24c8db" },
  NestJS: { icon: SiNestjs, light: "#e0234e", dark: "#ff5078" },
  Cloudflare: { icon: SiCloudflare, light: "#e76e09", dark: "#f48120" },
  Astro: { file: "astro-icon", inverse: "astro-icon-dark" },
  GSAP: { file: "greensock-icon" },
  Firebase: { file: "firebase-icon" },
  "Tailwind CSS": { file: "tailwindcss-icon" },
  Python: { file: "python" },
  Vite: { file: "vitejs" },
  Gemini: { file: "google-gemini-icon" },
  Java: { file: "java" },
  React: { icon: SiReact, light: "#008ca9", dark: "#61dafb" },
  "React Native": { icon: SiReact, light: "#008ca9", dark: "#61dafb" },
  Expo: { icon: SiExpo, light: "#1c2024", dark: "#f2f4ff" },
  "Next.js": { icon: SiNextdotjs },
  "Three.js": { icon: SiThreedotjs },
  Express: { icon: SiExpress },
  JavaScript: { icon: SiJavascript, light: "#e1b900", dark: "#f7df1e" },
  TypeScript: { icon: SiTypescript, light: "#3178c6", dark: "#479df2" },
  Flask: { icon: SiFlask, light: "#17829b", dark: "#53c6e0" },
  PostgreSQL: { icon: SiPostgresql, light: "#336791", dark: "#7fb2e5" },
  Prisma: { icon: SiPrisma, light: "#2d3748", dark: "#c1d6f9" },
  WebGL: { icon: SiWebgl, light: "#990000", dark: "#ff7171" },
  "Apps Script": { icon: SiGoogleappsscript, light: "#356ee0", dark: "#74a6ff" },
  aiohttp: { icon: SiAiohttp, light: "#2c5bb4", dark: "#609eff" },
  WASAPI: { icon: FaWindows, light: "#0078d4", dark: "#41acff" },
  Swing: { icon: PanelsTopLeft, light: "#246fab", dark: "#71b9f6" },
  AWT: { icon: AppWindow, light: "#9239ac", dark: "#cd90f7" },
  Lenis: { icon: ChevronsUpDown, light: "#d6216d", dark: "#ff8ebb" },
} as const;
export type Technology = keyof typeof logos;

function Mark({ name }: { name: Technology }) {
  const mark = logos[name];
  if ("file" in mark) {
    const inverse = "inverse" in mark ? mark.inverse : null;
    return (
      <>
        <img
          className={inverse ? "logo-day" : undefined}
          src={`/tech/${mark.file}.svg`}
          alt=""
          width={22}
          height={22}
        />
        {inverse && (
          <img
            className="logo-inverse"
            src={`/tech/${inverse}.svg`}
            alt=""
            width={22}
            height={22}
          />
        )}
      </>
    );
  }
  const Logo = mark.icon;
  const style: CSSProperties | undefined =
    "light" in mark
      ? ({ "--brand-light": mark.light, "--brand-dark": mark.dark } as CSSProperties)
      : undefined;
  return <Logo aria-hidden="true" focusable="false" style={style} />;
}
export default function ProjectStack({
  items,
  lang,
}: {
  items: readonly Technology[];
  lang: Lang;
}) {
  return (
    <ul className="project-stack" aria-label={lang === "es" ? "Tecnologías" : "Built with"}>
      {items.map((name) => (
        <li key={name}>
          <Mark name={name} />
          {name}
        </li>
      ))}
    </ul>
  );
}
