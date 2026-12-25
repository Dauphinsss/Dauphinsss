import { ArrowRight } from "lucide-react";
import type { Lang } from "../../data/portfolioContent";

const cases = {
  bebras: ["bebras", "Cómo pasó de 35 a 1.500 usuarios", "How it went from 35 to 1,500 users"],
  cupo: ["cupo", "Cómo sigue cuando se corta internet", "How it goes on when the internet drops"],
} as const;

/** Opens the written case. Both Bebras projects share it. */
export default function CaseLink({ video, lang }: { video: string; lang: Lang }) {
  const id = video === "contest" ? "bebras" : video;
  if (id !== "bebras" && id !== "cupo") return null;
  const [path, spanish, english] = cases[id];
  const es = lang === "es";
  return (
    <a className="download-link case-link" href={es ? `/${path}` : `/en/${path}`}>
      {es ? spanish : english}
      <ArrowRight aria-hidden="true" size={16} />
    </a>
  );
}
