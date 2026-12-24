import { useEffect, useRef } from "react";

// Few and thick strokes: with many it turned into a tangle of hairs.
const RINGS = 13;
const STEPS = 72;
const TAU = Math.PI * 2;

type Ring = [x: number, y: number, rx: number, ry: number, turn: number, power: number];

// One line drawing per service, in the order of the list. `u` runs from 0 to 1
// along the rings; a higher power squares the ellipse into a screen.
const shapes: ((u: number, t: number, i: number) => Ring)[] = [
  // Websites: a globe.
  (u, t, i) => {
    if (i % 3 === 2) {
      const lat = (u - 0.5) * Math.PI * 0.94;
      return [
        Math.sin(lat) * 24,
        Math.sin(lat) * 98,
        Math.cos(lat) * 102,
        Math.cos(lat) * 22,
        -0.24,
        2,
      ];
    }
    return [0, 0, Math.cos(u * Math.PI + t * 0.35) * 102, 102, -0.24, 2];
  },
  // Mobile apps: a run of phones.
  (u, t) => [
    (u - 0.5) * 214,
    Math.sin(u * 4.4 + t * 0.9) * 13,
    43,
    88 - Math.abs(u - 0.5) * 34,
    0.13,
    7,
  ],
  // Custom software: nested windows.
  (u, t) => [
    Math.sin(t * 0.5) * 26 * u,
    Math.cos(t * 0.4) * 12 * u,
    164 * (1 - u * 0.93),
    98 * (1 - u * 0.93),
    Math.sin(t * 0.3) * 0.5 * u,
    12,
  ],
  // 3D: isometric floors of a building.
  (u, t) => [
    0,
    (0.5 - u) * 138,
    104 - 22 * Math.max(0, Math.sin(Math.floor(u * 4) * 2.1)),
    45 - 9 * Math.max(0, Math.sin(Math.floor(u * 4) * 2.1)),
    Math.sin(t * 0.4) * 0.035,
    1,
  ],
  // AI automation: orbits around one core.
  (u, t) => [0, 0, 152, 30 + 16 * Math.sin(u * TAU + t * 0.6), u * Math.PI + t * 0.12, 2],
  // Courses: the pages of an open book.
  (u, t) => {
    const a = Math.PI * (0.05 + 0.9 * u) + Math.sin(t * 0.7 + u * 5) * 0.035;
    return [Math.cos(a) * 78, 74 - Math.sin(a) * 78, 78, 13, -a, 2.6];
  },
];

/** `active` is the service under the reading line, or the one left open. */
export default function ServiceFigure({ active }: { active: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wanted = useRef(active);
  const redraw = useRef(() => {});
  useEffect(() => {
    wanted.current = active;
    redraw.current();
  }, [active]);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const now: Ring[] = [];
    let frame = 0,
      last = 0,
      visible = false,
      scale = 1;
    const cos = Array.from({ length: STEPS }, (_, i) => Math.cos((i / STEPS) * TAU));
    const sin = Array.from({ length: STEPS }, (_, i) => Math.sin((i / STEPS) * TAU));
    const bend = (value: number, power: number) =>
      Math.sign(value) * Math.abs(value) ** (2 / power);
    const draw = (time: number, ease: number) => {
      const shape = shapes[wanted.current] ?? shapes[0];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      ctx.strokeStyle = "#fc522b";
      ctx.lineWidth = 4.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < RINGS; i++) {
        const u = i / (RINGS - 1);
        const goal = shape(u, time, i);
        const ring = now[i] ?? [...goal];
        // Rings further along arrive later, so the drawing unravels as it changes.
        const speed = ease === 1 ? 1 : ease * (1 - u * 0.55);
        for (let k = 0; k < 6; k++) ring[k] += (goal[k] - ring[k]) * speed;
        now[i] = ring as Ring;
        const [x, y, rx, ry, turn, power] = ring;
        const c = Math.cos(turn),
          s = Math.sin(turn);
        for (let k = 0; k <= STEPS; k++) {
          const px = bend(cos[k % STEPS], power) * rx;
          const py = bend(sin[k % STEPS], power) * ry;
          ctx[k ? "lineTo" : "moveTo"](x + px * c - py * s, y + px * s + py * c);
        }
      }
      ctx.stroke();
    };
    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      const gap = Math.min(64, ms - last);
      if (gap < 15) return;
      last = ms;
      draw(ms / 1000, 1 - 0.0009 ** (gap / 1000));
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      if (still.matches) draw(0, 1);
      else frame = requestAnimationFrame(tick);
    };
    redraw.current = () => {
      if (still.matches && visible) draw(0, 1);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const ro = new ResizeObserver(() => {
      const ratio = Math.min(2.5, devicePixelRatio);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      scale = Math.min(canvas.width / 366, canvas.height / 236);
      run();
    });
    ro.observe(canvas);
    io.observe(canvas);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      still.removeEventListener("change", run);
    };
  }, []);
  return (
    <div className="service-figure" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
