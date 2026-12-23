import type { CSSProperties } from "react";

// Width of each title in em (Geist 580, -0.06em). Phones divide the column by it
// so that the word spans the full screen, whatever the language.
const widths: Record<string, number> = {
  Proyectos: 4.42,
  Projects: 3.64,
  Servicios: 3.95,
  Services: 3.74,
  Trayectoria: 4.88,
  Experience: 4.87,
};

export default function KineticTitle({ children }: { children: string }) {
  return (
    <span className="title-fit" style={{ "--fit": widths[children] } as CSSProperties}>
      <span className="sr-only">{children}</span>
      <span className="kinetic" aria-hidden="true">
        {Array.from(children, (letter, index) => (
          <span key={children.slice(0, index + 1)}>{letter}</span>
        ))}
      </span>
    </span>
  );
}
