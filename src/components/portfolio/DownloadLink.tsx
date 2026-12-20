import { ArrowUpRight } from "lucide-react";
import type { Lang } from "../../data/portfolioContent";

export default function DownloadLink({ url, lang }: { url: string; lang: Lang }) {
  return (
    <a className="download-link" href={url} target="_blank" rel="noreferrer">
      <img width="26" height="26" alt="" src="/projects/informatica/logo.png" />
      {lang === "es" ? "1.000+ descargas en Google Play" : "1,000+ downloads on Google Play"}
      <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}
