export type Lang = "en" | "es";
export type ThemeMode = "light" | "dark";

export const profile = {
  name: "Marcos Velasquez Vela",
  handle: "Dauphinsss",
  email: "marcosvelasquezvela123@gmail.com",
  github: "https://github.com/Dauphinsss",
  youtube: "https://youtube.com/@dauphinsss",
  whatsapp: "https://wa.me/59172776768",
  /**
   * Drop a PDF at `public/cv.pdf` and set this to "/cv.pdf" — the download
   * button stays hidden while it is empty, so there is never a dead link.
   */
  cv: "",
};

export const copy = {
  en: {
    bio: "Based in Bolivia, I design and build websites and apps for businesses and institutions.",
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
        siteUrl: "https://informatica.art",
        siteCta: "informatica.art",
        shots: [
          { src: "/projects/informatica/inicio.webp", alt: "Subject feed in dark mode" },
          { src: "/projects/informatica/inicio-claro.webp", alt: "Subject feed in light mode" },
          {
            src: "/projects/informatica/publicaciones.webp",
            alt: "Latest posts with views and reactions",
          },
          { src: "/projects/informatica/materia.webp", alt: "Subject detail with sort filters" },
          {
            src: "/projects/informatica/secciones.webp",
            alt: "Sections: notes, slides, past exams",
          },
          { src: "/projects/informatica/dashboard.webp", alt: "Admin dashboard with live stats" },
          {
            src: "/projects/informatica/gestion-materias.webp",
            alt: "Subject management with cover art",
          },
          { src: "/projects/informatica/docentes.webp", alt: "Teacher directory" },
          { src: "/projects/informatica/denuncias.webp", alt: "Moderation report queue" },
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
    bio: "Desde Bolivia, diseño y desarrollo webs y apps para empresas e instituciones.",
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
        siteUrl: "https://informatica.art",
        siteCta: "informatica.art",
        shots: [
          { src: "/projects/informatica/inicio.webp", alt: "Listado de materias en modo oscuro" },
          {
            src: "/projects/informatica/inicio-claro.webp",
            alt: "Listado de materias en modo claro",
          },
          {
            src: "/projects/informatica/publicaciones.webp",
            alt: "Últimas publicaciones con vistas y reacciones",
          },
          {
            src: "/projects/informatica/materia.webp",
            alt: "Detalle de materia con filtros de orden",
          },
          {
            src: "/projects/informatica/secciones.webp",
            alt: "Secciones: apuntes, diapositivas, exámenes",
          },
          {
            src: "/projects/informatica/dashboard.webp",
            alt: "Panel de administración con métricas en vivo",
          },
          {
            src: "/projects/informatica/gestion-materias.webp",
            alt: "Gestión de materias con portadas",
          },
          { src: "/projects/informatica/docentes.webp", alt: "Directorio de docentes" },
          { src: "/projects/informatica/denuncias.webp", alt: "Cola de denuncias para moderar" },
          { src: "/projects/informatica/perfil.webp", alt: "Pantalla de perfil de usuario" },
        ],
      },
    ],
    ctaTitle: "Construyamos algo",
    ctaEmail: "Escribime",
    ctaWhatsapp: "WhatsApp",
    ctaCv: "Descargar CV",
  },
} as const;
