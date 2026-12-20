export default function KineticTitle({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="kinetic" aria-hidden="true">
        {Array.from(children, (letter, index) => (
          <span key={children.slice(0, index + 1)}>{letter}</span>
        ))}
      </span>
    </>
  );
}
