import { type CSSProperties, useEffect, useState } from "react";

const VARIANTS = ["", " Square", " Triangle", " Grid", " Line"].map((name) => `Geist Pixel${name}`);

/**
 * A word whose letters take turns wearing every cut of Geist Pixel. All the cuts
 * share the same widths, so nothing around it moves. `from` is the resting one.
 */
export default function PixelWord({
  children,
  from = 0,
  style,
}: {
  children: string;
  from?: number;
  style?: CSSProperties;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active = true;
    // Start once every cut is loaded, or a letter would flash in the fallback font.
    Promise.all(VARIANTS.map((name) => document.fonts.load(`20px "${name}"`, children)))
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [children]);
  return (
    <span className={ready ? "pixel-word is-cycling" : "pixel-word"} style={style}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {Array.from(children, (letter, index) => (
          <span
            key={children.slice(0, index + 1)}
            className="pixel-letter"
            style={{ "--n": index, "--from": from } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}
