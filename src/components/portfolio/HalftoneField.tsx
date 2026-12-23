import { useEffect, useRef } from "react";

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

// One circle per grid cell. Its radius comes from the cover disc, from the rising
// tide of the closing section, or from a ripple started by a finger.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float dpr, time, pitch, base, radius, flood, front, span, tide;
uniform vec2 center, lean;
uniform vec3 taps[3];

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 cell = (floor(p / pitch) + 0.5) * pitch;
  float k;
  if (tide > 0.5) {
    float swell = sin(cell.x / 58.0 + time * 0.8) * 0.5 + sin(cell.x / 23.0 - time * 0.55) * 0.22;
    k = clamp((cell.y - front + swell * span * 0.2) / span, 0.0, 1.0) * 0.84;
  } else {
    vec2 q = (cell - center) / base * 250.0;
    float phase = (q.y + 44.0 * sin(q.x / 65.0) + q.x * 0.33) / 44.0;
    float wave = sin(phase + time - lean.x * 1.5 + sin(q.x / 72.0 + time * 0.6 + lean.y));
    float edge = clamp((radius - distance(cell, center)) / (base * 0.17), 0.0, 1.0);
    k = mix(0.545 + 0.245 * wave, 0.84, flood) * edge;
  }
  for (int i = 0; i < 3; i++) {
    float age = taps[i].z;
    if (age < 0.0 || age > 2.4) continue;
    float gap = (distance(cell, taps[i].xy) - age * 330.0) / 34.0;
    float ring = exp(-gap * gap) * exp(-age * 1.7);
    k = max(k + ring * 0.24, ring * 0.62);
  }
  float r = k * pitch;
  float alpha = r < 0.35 ? 0.0 : 1.0 - smoothstep(r - 0.55, r + 0.55, distance(p, cell));
  gl_FragColor = vec4(vec3(0.988, 0.322, 0.169) * alpha, alpha);
}`;

const UNIFORMS = [
  "size",
  "dpr",
  "time",
  "pitch",
  "base",
  "radius",
  "flood",
  "front",
  "span",
  "tide",
  "center",
  "lean",
  "taps",
] as const;

function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: this is a WebGL call, not a React hook.
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
}

type Props = {
  className?: string;
  /** `disc` sits behind the cat and floods the cover. `tide` fills the closing section. */
  variant: "disc" | "tide";
};

/**
 * Halftone background for phones. CSS hides it on larger screens, where the
 * observer never fires and no WebGL context is created.
 */
export default function HalftoneField({ className, variant }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement?.parentElement;
    if (!canvas || !host) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const tide = variant === "tide";
    let gl: WebGLRenderingContext | null = null;
    let u: ReturnType<typeof build> = null;
    let width = 0,
      height = 0,
      base = 1,
      frame = 0,
      last = 0,
      begun = 0,
      visible = false,
      seen = -1;
    const center = [0, 0];
    const aim = [0, 0];
    const lean = [0, 0];
    const taps: [number, number, number][] = [];

    const measure = () => {
      if (!gl || !u) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio, 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, width, canvas.height / dpr);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.pitch, Math.max(10, width / 37));
      gl.uniform1f(u.tide, tide ? 1 : 0);
      const art = host.querySelector<HTMLElement>(".cover-art");
      if (art) {
        base = art.offsetWidth * 0.5;
        center[0] = art.offsetLeft + art.offsetWidth / 2;
        center[1] = art.offsetTop + art.offsetHeight / 2;
      }
      gl.uniform1f(u.base, base);
      gl.uniform2f(u.center, center[0], center[1]);
      seen = -1;
    };

    // The cover is sticky, so it stays "visible" to the observer after the next
    // section has slid over it. Scroll position is what tells us it is covered.
    const progress = () => {
      if (!tide) return Math.max(0, window.scrollY / height);
      const top = host.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, (innerHeight - top) / Math.min(innerHeight, height)));
    };

    const draw = (now: number) => {
      if (!gl || !u || !width) return;
      const at = progress();
      if (!tide && at > 1) return;
      const reduced = still.matches;
      const moving = at !== seen || taps.length > 0 || now - begun < 1700;
      if (!moving && now - last < 32) return;
      last = now;
      seen = at;
      lean[0] += (aim[0] - lean[0]) * 0.1;
      lean[1] += (aim[1] - lean[1]) * 0.1;
      gl.uniform1f(u.time, reduced ? 0 : now / 980);
      gl.uniform2f(u.lean, lean[0], lean[1]);
      if (tide) {
        const rise = reduced ? 1 : 1 - (1 - at) ** 2;
        const span = Math.min(height * 0.42, 300);
        gl.uniform1f(u.span, span);
        gl.uniform1f(u.front, height * 0.8 * (1 - rise));
      } else {
        const t = reduced ? 1 : Math.min(1, (now - begun) / 1300);
        const grown = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
        const flood = reduced ? 0 : Math.min(1, Math.max(0, (at - 0.04) / 0.5));
        gl.uniform1f(u.radius, base * grown + flood ** 1.6 * (Math.hypot(width, height) + base));
        gl.uniform1f(u.flood, flood ** 2);
      }
      const data = new Float32Array(9).fill(-1);
      for (let i = taps.length - 1; i >= 0; i--) {
        if (now - taps[i][2] > 2400) taps.splice(i, 1);
      }
      for (const [i, tap] of taps.entries()) {
        data.set([tap[0], tap[1], (now - tap[2]) / 1000], i * 3);
      }
      gl.uniform3fv(u.taps, data);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      if (still.matches) {
        begun = -1e4;
        seen = -1;
        draw(performance.now());
      } else frame = requestAnimationFrame(tick);
    };
    const start = () => {
      gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
      u = gl && build(gl);
      begun = performance.now();
      measure();
    };
    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      u = null;
    };
    const restored = () => {
      start();
      run();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !gl) start();
      run();
    });
    const ro = new ResizeObserver(() => {
      measure();
      if (visible) draw(performance.now());
    });

    const point = (event: PointerEvent) => {
      if (still.matches) return;
      const rect = canvas.getBoundingClientRect();
      aim[0] = ((event.clientX - rect.left) / width) * 2 - 1;
      aim[1] = ((event.clientY - rect.top) / height) * 2 - 1;
    };
    const tap = (event: MouseEvent) => {
      if (still.matches || !visible) return;
      const rect = canvas.getBoundingClientRect();
      if (taps.length > 2) taps.shift();
      taps.push([event.clientX - rect.left, event.clientY - rect.top, performance.now()]);
    };
    const tilt = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      aim[0] = Math.max(-1, Math.min(1, event.gamma / 28));
      aim[1] = Math.max(-1, Math.min(1, (event.beta - 45) / 32));
    };
    io.observe(canvas);
    ro.observe(canvas);
    host.addEventListener("pointermove", point, { passive: true });
    host.addEventListener("click", tap);
    still.addEventListener("change", run);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    if (!tide) window.addEventListener("deviceorientation", tilt);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", point);
      host.removeEventListener("click", tap);
      still.removeEventListener("change", run);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      window.removeEventListener("deviceorientation", tilt);
    };
  }, [variant]);
  return (
    <div className={className} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
