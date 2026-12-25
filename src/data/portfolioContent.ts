export type Lang = "en" | "es";
export type ThemeMode = "light" | "dark";

export const profile = {
  name: "Marcos Velasquez Vela",
  handle: "Dauphinsss",
  email: "marcosvelasquezvela123@gmail.com",
  github: "https://github.com/Dauphinsss",
  linkedin: "https://www.linkedin.com/in/dauphinsss/",
  youtube: "https://youtube.com/@dauphinsss",
  whatsapp: "https://wa.me/59172776768",
  /** Printed from /cv and /en/cv with `npm run cv`. An empty path hides the button. */
  cv: { es: "/cv-marcos-velasquez-es.pdf", en: "/cv-marcos-velasquez-en.pdf" },
};

export const copy = {
  en: {
    bio: "Full-stack developer in Bolivia. I build websites, apps and systems. Open to jobs and projects.",
    projectsTitle: "Projects",
    projects: [
      {
        name: "Informática Art",
        logo: "/projects/informatica/logo.png",
        tags: ["Expo", "React Native", "TypeScript", "Firebase"],
        status: "Live on Google Play",
        text: "UMSS students can find and share notes, past exams and videos by course. Available on Google Play.",
        url: "https://play.google.com/store/apps/details?id=com.informatica.app",
        cta: "Get it on Google Play",
        shots: [
          { src: "/projects/informatica/inicio.webp", alt: "Subject feed in dark mode" },
          { src: "/projects/informatica/inicio-claro.webp", alt: "Subject feed in light mode" },
          {
            src: "/projects/informatica/publicaciones.webp?v=2",
            alt: "Latest posts with views and reactions",
          },
          { src: "/projects/informatica/materia.webp?v=2", alt: "Subject detail with sort filters" },
          {
            src: "/projects/informatica/secciones.webp",
            alt: "Sections: notes, slides, past exams",
          },
          { src: "/projects/informatica/dashboard.webp?v=2", alt: "Admin dashboard with live stats" },
          {
            src: "/projects/informatica/gestion-materias.webp",
            alt: "Subject management with cover art",
          },
          { src: "/projects/informatica/docentes.webp?v=2", alt: "Teacher directory" },
          { src: "/projects/informatica/denuncias.webp?v=2", alt: "Moderation report queue" },
          { src: "/projects/informatica/perfil.webp", alt: "User profile screen" },
        ],
      },
    ],
    ctaTitle: "Let's build something",
    ctaEmail: "Write to me",
    ctaWhatsapp: "WhatsApp",
    ctaCv: "Download CV",
  },
  es: {
    bio: "Desarrollador full-stack en Bolivia. Hago webs, apps y sistemas. Disponible para empleo y proyectos.",
    projectsTitle: "Proyectos",
    projects: [
      {
        name: "Informática Art",
        logo: "/projects/informatica/logo.png",
        tags: ["Expo", "React Native", "TypeScript", "Firebase"],
        status: "Publicada en Google Play",
        text: "Los estudiantes de la UMSS pueden buscar y compartir apuntes, exámenes y videos por materia.",
        url: "https://play.google.com/store/apps/details?id=com.informatica.app",
        cta: "Descargar en Google Play",
        shots: [
          { src: "/projects/informatica/inicio.webp", alt: "Listado de materias en modo oscuro" },
          {
            src: "/projects/informatica/inicio-claro.webp",
            alt: "Listado de materias en modo claro",
          },
          {
            src: "/projects/informatica/publicaciones.webp?v=2",
            alt: "Últimas publicaciones con vistas y reacciones",
          },
          {
            src: "/projects/informatica/materia.webp?v=2",
            alt: "Detalle de materia con filtros de orden",
          },
          {
            src: "/projects/informatica/secciones.webp",
            alt: "Secciones: apuntes, diapositivas, exámenes",
          },
          {
            src: "/projects/informatica/dashboard.webp?v=2",
            alt: "Panel de administración con métricas en vivo",
          },
          {
            src: "/projects/informatica/gestion-materias.webp",
            alt: "Gestión de materias con portadas",
          },
          { src: "/projects/informatica/docentes.webp?v=2", alt: "Directorio de docentes" },
          { src: "/projects/informatica/denuncias.webp?v=2", alt: "Cola de denuncias para moderar" },
          { src: "/projects/informatica/perfil.webp", alt: "Pantalla de perfil de usuario" },
        ],
      },
    ],
    ctaTitle: "Construyamos algo",
    ctaEmail: "Escríbeme",
    ctaWhatsapp: "WhatsApp",
    ctaCv: "Descargar CV",
  },
} as const;
