import { ArrowRight } from "lucide-react";
import type { Lang } from "../../data/portfolioContent";

/** Opens the written case. Both Bebras projects share it. */
export default function CaseLink({ video, lang }: { video: string; lang: Lang }) {
  if (video !== "bebras" && video !== "contest") return null;
  const es = lang === "es";
  return (
    <a className="download-link case-link" href={es ? "/bebras" : "/en/bebras"}>
      {es ? "Cómo pasó de 35 a 1.500 usuarios" : "How it went from 35 to 1,500 users"}
      <ArrowRight aria-hidden="true" size={16} />
    </a>
  );
}
