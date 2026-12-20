import { Box, Globe, GraduationCap, PanelsTopLeft, Plus, Smartphone, Workflow } from "lucide-react";
import type { Lang } from "../../data/portfolioContent";
import KineticTitle from "./KineticTitle";
import Spindle from "./Spindle";

const icons = [Globe, Smartphone, PanelsTopLeft, Box, Workflow, GraduationCap];
const services = {
  es: [
    ["Sitios web", "Portafolios, catálogos y páginas para captar clientes."],
    ["Apps móviles", "Aplicaciones para Android y iOS, desde el diseño hasta la publicación."],
    ["Sistemas a medida", "Paneles para gestionar pedidos, usuarios y operaciones."],
    ["Experiencias 3D", "Recorridos interactivos de edificios y productos en el navegador."],
    ["Automatización con IA", "Flujos que clasifican datos y generan informes."],
    ["Cursos y talleres", "Clases prácticas de IA y programación para equipos y estudiantes."],
  ],
  en: [
    ["Websites", "Portfolios, catalogues and landing pages for new customers."],
    ["Mobile apps", "Android and iOS apps, from design to launch."],
    ["Custom software", "Dashboards to manage orders, users and operations."],
    ["3D experiences", "Interactive property tours and product previews in the browser."],
    ["AI automation", "Workflows that classify data and generate reports."],
    ["Courses and workshops", "Hands-on AI and programming classes for teams and students."],
  ],
};
export default function Services({ lang }: { lang: Lang }) {
  return (
    <section id="servicios" className="services" aria-labelledby="services-title">
      <div className="service-art">
        <h2 id="services-title">
          <KineticTitle>{lang === "es" ? "Servicios" : "Services"}</KineticTitle>
        </h2>
        <Spindle />
      </div>
      <div>
        {services[lang].map(([name, detail], index) => {
          const Icon = icons[index];
          return (
            <details key={name} name="service">
              <summary>
                <Icon className="service-symbol" aria-hidden="true" />
                {name}
                <Plus className="service-plus" aria-hidden="true" />
              </summary>
              <p>{detail}</p>
            </details>
          );
        })}
      </div>
    </section>
  );
}
