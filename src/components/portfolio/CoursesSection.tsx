import { ArrowUpRight } from "lucide-react";
import { SiYoutube } from "react-icons/si";
import type { Lang } from "../../data/portfolioContent";
import KineticTitle from "./KineticTitle";

const courses = [
  {
    id: "cub",
    institution: "Confederación Universitaria Boliviana",
    month: "2025-03",
    date: { es: "Marzo 2025", en: "March 2025" },
    count: 8,
    description: {
      es: "Instructor de IA aplicada al estudio.",
      en: "Instructor in AI for study skills.",
    },
    playlist: "https://www.youtube.com/playlist?list=PLI2f3QBDg4JM",
  },
  {
    id: "vuela",
    institution: "Vuela Alto 360",
    month: "2025-08",
    date: { es: "Agosto 2025", en: "August 2025" },
    count: 5,
    description: {
      es: "Instructor de IA para el trabajo y los estudios.",
      en: "Instructor in AI for work and study.",
    },
    playlist: "https://www.youtube.com/playlist?list=PLC9efpZWfzog",
  },
];

export default function CoursesSection({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const watch = es ? "Ver clases" : "Watch classes";
  return (
    <section id="trayectoria" className="courses" aria-labelledby="courses-title">
      <header>
        <h2 id="courses-title">
          <KineticTitle>{es ? "Trayectoria" : "Experience"}</KineticTitle>
        </h2>
        <span className="teaching-count">
          <span className="pixel-word">{courses.length + 1}</span>{" "}
          {es ? "instituciones" : "institutions"}
        </span>
      </header>
      {courses.map((course) => (
        <article className="course" key={course.id}>
          <div className={`course-logo course-${course.id}`}>
            {course.id === "cub" ? (
              <img src="/courses/cub.webp" alt="" loading="lazy" width="760" height="570" />
            ) : (
              <picture>
                <source media="(max-width: 700px)" srcSet="/courses/ave.png" />
                <img
                  src="/courses/vuela-alto.png"
                  alt=""
                  loading="lazy"
                  width="1025"
                  height="675"
                />
              </picture>
            )}
          </div>
          <div className="course-meta">
            <time dateTime={course.month}>{course.date[lang]}</time>
            {" · "}
            {course.count} {es ? "clases" : "classes"}
            {course.id === "cub" && (es ? " · 6.000+ vistas" : " · 6,000+ views")}
          </div>
          <h3>{course.institution}</h3>
          <p>{course.description[lang]}</p>
          <a
            href={course.playlist}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              watch + (es ? " en YouTube con " : " on YouTube with ") + course.institution
            }
          >
            <SiYoutube aria-hidden="true" />
            {watch}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </article>
      ))}
      <article className="course assistantship">
        <div className="course-logo course-umss">
          <img src="/courses/umss.png" width="768" height="994" loading="lazy" alt="UMSS" />
        </div>
        <div className="course-meta">
          <time dateTime="2025-01">{es ? "Enero" : "January"} 2025</time> –{" "}
          <time dateTime="2026-12-19">{es ? "Diciembre" : "December"} 2026</time> ·{" "}
          {es ? "2 años" : "2 years"}
        </div>
        <h3>Universidad Mayor de San Simón</h3>
        <p>
          {es
            ? "Auxiliar de docencia en Ingeniería Informática."
            : "Teaching assistant in Computer Engineering."}
        </p>
        <a
          href="https://www.youtube.com/watch?v=8oy8B2z6SEE"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            es ? "Ver clase de Introducción a la Programación" : "Watch Introduction to Programming"
          }
        >
          <SiYoutube aria-hidden="true" />
          {es ? "Ver clase" : "Watch class"}
          <ArrowUpRight aria-hidden="true" />
        </a>
      </article>
    </section>
  );
}
