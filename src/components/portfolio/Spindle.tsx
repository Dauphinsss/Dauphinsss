// Nested loops form a moving two-dimensional line drawing under the service title.
const rings = Array.from({ length: 36 }, (_, i) => i);
export default function Spindle() {
  return (
    <svg
      aria-hidden="true"
      className="spindle"
      viewBox="0 0 520 270"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
    >
      {rings.map((i) => (
        <g key={i} transform={`translate(${94 + i * 9.45} 135)`}>
          <ellipse
            cx="0"
            cy="0"
            rx="48"
            ry="111"
            style={{ "--phase": `${i * 5}deg` } as React.CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}
