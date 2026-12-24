import { useEffect, useRef } from "react";

// The dots share a fixed grid with a travelling wave of changing radii.
export default function Orbit() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const points: { x: number; y: number; edge: number; phase: number }[] = [];
    const pitch = 10;
    for (let y = -250; y <= 250; y += pitch) {
      for (let x = -250; x <= 250; x += pitch) {
        const distance = Math.hypot(x, y);
        if (distance > 249) continue;
        points.push({
          x,
          y,
          edge: Math.min(1, (250 - distance) / 42),
          phase: (y + 44 * Math.sin(x / 65) + x * 0.33) / 44,
        });
      }
    }
    let px = 0,
      py = 0,
      x = 0,
      y = 0,
      last = 0,
      frame = 0,
      visible = false;
    const draw = (time: number) => {
      const t = reduced.matches ? 0 : time / 980;
      x += (px - x) * 0.1;
      y += (py - y) * 0.1;
      ctx.clearRect(-260, -260, 520, 520);
      ctx.fillStyle = "#fc522b";
      ctx.beginPath();
      for (const dot of points) {
        const wave = Math.sin(dot.phase + t - x * 1.5 + Math.sin(dot.x / 72 + t * 0.6 + y));
        const r = (5.45 + wave * 2.45) * dot.edge;
        ctx.moveTo(dot.x + r, dot.y);
        ctx.arc(dot.x, dot.y, r, 0, 2 * Math.PI);
      }
      ctx.fill();
    };
    const tick = (time: number) => {
      if (time - last > 32) {
        draw(time);
        last = time;
      }
      frame = requestAnimationFrame(tick);
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      draw(performance.now());
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    };
    const pointer = (e: PointerEvent) => {
      if (!visible || reduced.matches) return;
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reset();
    });
    const ro = new ResizeObserver(() => {
      const side = Math.min(1200, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)));
      if (!side) return;
      canvas.width = canvas.height = side;
      ctx.setTransform(side / 520, 0, 0, side / 520, side / 2, side / 2);
      draw(performance.now());
    });
    ro.observe(canvas);
    io.observe(canvas);
    reduced.addEventListener("change", reset);
    window.addEventListener("pointermove", pointer, { passive: true });
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", reset);
      window.removeEventListener("pointermove", pointer);
    };
  }, []);
  return (
    <div className="orbit" aria-hidden="true">
      <canvas ref={ref} width="520" height="520" />
      <svg className="orbit-line" viewBox="-300 -300 600 600" fill="none" aria-hidden="true">
        <ellipse
          rx="307"
          ry="94"
          transform="rotate(-29)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <circle cx="264" cy="-160" r="7" fill="currentColor" />
        <path
          className="spark"
          d="M-198 -198h10v20h10v10h20v10h-20v10h-10v20h-10v-20h-10v-10h-20v-10h20v-10h10z"
          fill="currentColor"
        />
        <path
          className="spark"
          d="M210 147h8v16h16v8h-16v16h-8v-16h-16v-8h16z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
