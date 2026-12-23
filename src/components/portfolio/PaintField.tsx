import { useLayoutEffect, useRef } from "react";
import { createField } from "./glField";

const MAX = 4;
const DURATION = 820;

// Every change of colour is a wave of growing dots. Waves stack, so moving fast
// over the list never cuts one short.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float dpr, pitch;
uniform vec3 base;
uniform vec3 inks[${MAX}];
uniform vec4 waves[${MAX}];

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 cell = (floor(p / pitch) + 0.5) * pitch;
  float gap = distance(p, cell);
  vec3 color = base;
  for (int i = 0; i < ${MAX}; i++) {
    if (waves[i].z < 0.0) continue;
    float reach = distance(cell, waves[i].xy) / waves[i].w;
    float k = clamp((waves[i].z * 1.3 - reach) / 0.3, 0.0, 1.0);
    float r = k * k * (3.0 - 2.0 * k) * pitch * 0.84;
    color = mix(color, inks[i], r < 0.3 ? 0.0 : 1.0 - smoothstep(r - 0.6, r + 0.6, gap));
  }
  gl_FragColor = vec4(color, 1.0);
}`;
const UNIFORMS = ["size", "dpr", "pitch", "base", "inks", "waves"] as const;

const rgb = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255);

type Wave = { ink: number[]; x: number; y: number; far: number; from: number };

/**
 * Paints its parent with `paper`. The parent also has the colour in CSS, so this
 * canvas only shows while a change is running and costs nothing in between.
 */
export default function PaintField({ paper }: { paper: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paint = useRef<(paper: string) => void>(() => {});
  const shown = useRef(paper);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement?.parentElement;
    if (!canvas || !host) return;
    let gl: WebGLRenderingContext | null = null;
    let u: ReturnType<typeof createField<typeof UNIFORMS>> = null;
    let base = rgb(shown.current);
    let waves: Wave[] = [];
    let frame = 0;
    let pointer: [number, number] | null = null;

    const draw = (now: number) => {
      if (!gl || !u) return;
      while (waves.length > MAX || (waves[0] && now - waves[0].from > DURATION)) {
        base = (waves.shift() as Wave).ink;
      }
      if (!waves.length) {
        canvas.style.visibility = "hidden";
        return;
      }
      const inks = new Float32Array(MAX * 3);
      const data = new Float32Array(MAX * 4).fill(-1);
      for (const [i, wave] of waves.entries()) {
        const t = Math.min(1, Math.max(0, (now - wave.from) / DURATION));
        inks.set(wave.ink, i * 3);
        data.set([wave.x, wave.y, 1 - (1 - t) ** 2.2, wave.far], i * 4);
      }
      gl.uniform3fv(u.base, base);
      gl.uniform3fv(u.inks, inks);
      gl.uniform4fv(u.waves, data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };

    paint.current = (next) => {
      const ink = rgb(next);
      const rect = host.getBoundingClientRect();
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const away = rect.bottom < 0 || rect.top > innerHeight;
      gl ??= canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
      if (gl && !u) u = createField(gl, FRAGMENT, UNIFORMS);
      if (still || away || !gl || !u) {
        base = ink;
        waves = [];
        return;
      }
      const dpr = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(rect.width * dpr),
        height = Math.round(rect.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(u.size, rect.width, height / dpr);
        gl.uniform1f(u.dpr, dpr);
        gl.uniform1f(u.pitch, Math.min(24, Math.max(13, rect.width / 78)));
      }
      // From the cursor, or from the selected row when the keyboard or the scroll chose it.
      const row = host.querySelector(".is-current")?.getBoundingClientRect();
      const [px, py] = pointer ?? [
        row ? row.left + 40 : rect.width / 2,
        row ? row.top + row.height / 2 : innerHeight / 2,
      ];
      const x = px - rect.left,
        y = py - rect.top;
      const far = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
      waves.push({ ink, x, y, far, from: performance.now() });
      canvas.style.visibility = "visible";
      cancelAnimationFrame(frame);
      draw(performance.now());
    };

    const move = (event: PointerEvent) => {
      pointer = event.pointerType === "mouse" ? [event.clientX, event.clientY] : null;
    };
    const leave = () => {
      pointer = null;
    };
    const lost = (event: Event) => {
      event.preventDefault();
      u = null;
      waves = [];
      canvas.style.visibility = "hidden";
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    window.addEventListener("keydown", leave);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("keydown", leave);
      canvas.removeEventListener("webglcontextlost", lost);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      paint.current = () => {};
    };
  }, []);

  // Runs before the browser paints, so the old colour never flashes the new one.
  useLayoutEffect(() => {
    if (shown.current === paper) return;
    shown.current = paper;
    paint.current(paper);
  }, [paper]);

  return (
    <div className="paint-field" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
