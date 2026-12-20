import { Award, CheckCircle2, Database, Gauge, MapPin, School, Users } from "lucide-react";
import type { Lang } from "../../data/portfolioContent";

export default function BebrasResults({
  video,
  lang,
  compact = false,
}: {
  video: string;
  lang: Lang;
  compact?: boolean;
}) {
  if (video !== "bebras" && video !== "contest") return null;
  const es = lang === "es";
  const site = video === "bebras";
  const Icon = site ? Award : Database;
  if (compact) {
    return (
      <div className="bebras-highlight">
        <Icon aria-hidden="true" />
        <span>
          {site
            ? es
              ? "1.866 participantes · 51 colegios · 8 departamentos"
              : "1,866 participants · 51 schools · 8 departments"
            : es
              ? "24.761 respuestas guardadas"
              : "24,761 answers saved"}
        </span>
      </div>
    );
  }
  return site ? (
    <ul className="bebras-results" aria-label="Bebras Bolivia 2026">
      <li>
        <Users aria-hidden="true" />
        <strong>{es ? "1.866" : "1,866"}</strong>
        {es ? "participantes" : "participants"}
      </li>
      <li>
        <School aria-hidden="true" />
        <strong>51</strong>
        {es ? "colegios" : "schools"}
      </li>
      <li>
        <MapPin aria-hidden="true" />
        <strong>8</strong>
        {es ? "departamentos" : "departments"}
      </li>
      <li>
        <Database aria-hidden="true" />
        <strong>{es ? "24.761" : "24,761"}</strong>
        {es ? "respuestas" : "answers"}
      </li>
    </ul>
  ) : (
    <ul className="bebras-results" aria-label={es ? "Prueba de carga" : "Load test"}>
      <li>
        <Gauge aria-hidden="true" />
        {es ? "Prueba de carga" : "Load test"}
      </li>
      <li>
        <Users aria-hidden="true" />
        <strong>{es ? "1.500" : "1,500"}</strong>
        {es ? "usuarios simulados" : "simulated users"}
      </li>
      <li>
        <CheckCircle2 aria-hidden="true" />
        <strong>{es ? "0 de 41.907" : "0 of 41,907"}</strong>
        {es ? "solicitudes fallidas" : "requests failed"}
      </li>
    </ul>
  );
}
