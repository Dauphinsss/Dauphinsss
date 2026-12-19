import { ArrowUpRight } from "lucide-react";
import { SiYoutube } from "react-icons/si";
import type { Lang } from "../../data/portfolioContent";

const courses = [
  {
    id: "cub",
    institution: "Confederación Universitaria Boliviana",
    month: "2025-03",
    date: { es: "Marzo 2025", en: "March 2025" },
    count: 8,
    views: { es: "Más de 6.000 vistas", en: "Over 6,000 views" },
    description: {
      es: "Enseñé a estudiantes universitarios los fundamentos de la IA y cómo usarla para ahorrar tiempo al estudiar. Dediqué dos sesiones a resolver dudas y guié al grupo en tres tareas y un proyecto final.",
      en: "I taught university students the basics of AI and how to use it to save time while studying. I also held two Q&A sessions and guided the group through three assignments and a final project.",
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
      es: "En este curso para Vuela Alto 360, una consultora de Sucre que impulsa proyectos y talentos, enseñé a usar herramientas de IA en tareas cotidianas del trabajo y los estudios.",
      en: "I taught a hands-on course for Vuela Alto 360, a consultancy in Sucre that supports local talent and projects. We practiced using AI tools for everyday tasks at work and in school.",
    },
    playlist: "https://www.youtube.com/playlist?list=PLC9efpZWfzog",
  },
];

export default function CoursesSection({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const watch = es ? "Ver clases" : "Watch classes";
  return (
    <section id="cursos" className="courses" aria-labelledby="courses-title">
      <header>
        <h2 id="courses-title">
          {es ? (
            <>
              Cursos <span className="pixel-word">de IA</span>
            </>
          ) : (
            <>
              AI <span className="pixel-word">courses</span>
            </>
          )}
        </h2>
        <span>Instructor · {es ? "Virtual" : "Online"}</span>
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
            {course.views && <> · {course.views[lang]}</>}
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
    </section>
  );
}
