import { Box, Globe, GraduationCap, PanelsTopLeft, Plus, Smartphone, Workflow } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../data/portfolioContent";
import KineticTitle from "./KineticTitle";
import ServiceFigure from "./ServiceFigure";
import { COMPACT } from "./screens";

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
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState(-1);
  const [hovered, setHovered] = useState(-1);
  // On phones the row crossing the reading line drives the drawing above the list.
  useEffect(() => {
    const phone = matchMedia(COMPACT);
    let frame = 0;
    const read = () => {
      frame = 0;
      const root = list.current;
      if (!root || !phone.matches) return;
      const { top, bottom } = root.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) return;
      const line = innerHeight * 0.68;
      const rows = Array.from(root.children, (row) => row.getBoundingClientRect().top);
      setActive(
        Math.max(
          0,
          rows.findLastIndex((y) => y < line),
        ),
      );
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const shown = hovered >= 0 ? hovered : opened < 0 ? active : opened;
  return (
    <section id="servicios" className="services" aria-labelledby="services-title">
      <div className="service-art">
        <h2 id="services-title">
          <KineticTitle>{lang === "es" ? "Servicios" : "Services"}</KineticTitle>
        </h2>
      </div>
      <ServiceFigure active={shown} />
      <div ref={list}>
        {services[lang].map(([name, detail], index) => {
          const Icon = icons[index];
          return (
            <details
              key={name}
              name="service"
              data-active={shown === index}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(index);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "mouse") return;
                setHovered(-1);
                setActive(index);
              }}
              onFocus={() => setActive(index)}
              onToggle={(event) => {
                const { open } = event.currentTarget;
                setOpened((was) => (open ? index : was === index ? -1 : was));
              }}
            >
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
