import { forest } from "./forest";

// Motion of the Bebras case. Everything is readable without it: the canvas is the
// only piece that needs this file, and its caption tells the same story.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const TOTAL = 1500;
const LUCKY = 35;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const k = clamp(value);
  return k * k * (3 - 2 * k);
};
/** Goes a little past the end and settles. */
const spring = (value: number) => {
  const k = clamp(value);
  return 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
};

/** Calls `draw` with the seconds elapsed, only while the element is on screen. */
function whileVisible(element: Element, draw: (seconds: number) => void) {
  let frame = 0;
  let last = 0;
  let seconds = 0;
  let visible = false;
  let paused = false;
  const tick = (now: number) => {
    // A long gap means the tab was hidden: carry on from the same moment.
    seconds += Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(seconds);
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (!visible || paused) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(element);
  return {
    pause(value: boolean) {
      paused = value;
      update();
    },
  };
}

/**
 * The load test, told in a loop: everybody knocks and only 35 get in, then all 1,500 do.
 * Every size is a function of time, so nothing jumps between one part and the next.
 */
function startTest(figure: HTMLElement) {
  const canvas = figure.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  const count = figure.querySelector<HTMLElement>("[data-started]");
  const cover = figure.closest<HTMLElement>("[data-phase]");
  const pause = figure.querySelector<HTMLButtonElement>("[data-pause]");
  if (!canvas || !ctx || !count || !cover || !pause) return;

  const BEFORE = 4.4;
  const AFTER = 6.6;
  const LOOP = BEFORE + AFTER + 1.3;
  const SMALL = 0.12;
  const BIG = 0.41;
  const format = new Intl.NumberFormat(figure.dataset.lang, {
    useGrouping: "always",
  } as unknown as Intl.NumberFormatOptions);

  const noise = Float32Array.from({ length: TOTAL }, Math.random);
  // The students who got in, spread over the field.
  const lucky = new Set(
    Array.from(noise, (value, i) => [value, i])
      .sort((a, b) => a[0] - b[0])
      .slice(0, LUCKY)
      .map(([, i]) => i),
  );
  const far = new Float32Array(TOTAL);
  let columns = 100;
  let cell = 10;
  let shown = -1;

  const draw = (seconds: number) => {
    const t = seconds % LOOP;
    const after = t - BEFORE;
    const leaving = after - AFTER;
    let inside = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0a0a0a";
    ctx.beginPath();
    // Knocking fades in, and calms down just before the fix arrives.
    const knocking = smooth(t / 0.7) * (1 - smooth((t - BEFORE + 0.7) / 0.9));
    for (let i = 0; i < TOTAL; i++) {
      const away = far[i];
      let open = 0;
      if (lucky.has(i)) open = spring((t - 0.3 - noise[i] * 40) / 0.55);
      if (after > 0) open = Math.max(open, spring((after - away * 1.7 - noise[i] * 0.22) / 0.6));
      if (leaving > 0) open *= 1 - smooth((leaving - away * 0.55) / 0.55);
      if (open > 0.5) inside++;
      const wave = Math.max(0, Math.sin((t / 1.35 - away * 2.1 + noise[i] * 0.22) * Math.PI * 2));
      const breath = 0.035 * Math.sin(seconds * 2.1 - away * 11);
      const size =
        SMALL + (BIG - SMALL + breath) * open + 0.17 * wave ** 3 * knocking * (1 - clamp(open));
      const x = ((i % columns) + 0.5) * cell;
      const y = (Math.floor(i / columns) + 0.5) * cell;
      const r = Math.min(0.49, size) * cell;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    if (inside !== shown) {
      shown = inside;
      count.textContent = format.format(inside);
    }
    const phase = after > 0 && leaving < 0.35 ? "after" : "before";
    if (cover.dataset.phase !== phase) cover.dataset.phase = phase;
    figure.style.setProperty("--told", clamp(t / (BEFORE + AFTER)).toFixed(4));
  };

  const fit = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    columns = width < 620 ? 50 : 100;
    const scale = Math.min(devicePixelRatio, 2);
    cell = (width * scale) / columns;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(cell * (TOTAL / columns));
    // Waves start under the beaver, who sits near the right end.
    const rows = TOTAL / columns;
    const reach = Math.hypot(columns * 0.8, rows);
    for (let i = 0; i < TOTAL; i++) {
      far[i] = Math.hypot((i % columns) - columns * 0.8, Math.floor(i / columns)) / reach;
    }
    if (still.matches) draw(BEFORE + AFTER - 0.5);
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  if (still.matches) {
    pause.hidden = true;
    return;
  }
  const loop = whileVisible(canvas, draw);
  pause.addEventListener("click", () => {
    const stopped = pause.getAttribute("aria-pressed") !== "true";
    pause.setAttribute("aria-pressed", String(stopped));
    loop.pause(stopped);
  });
}

/** The task editor at work: draws an area, marks it as right and lets a student tap it. */
function editorDemo(figure: HTMLElement) {
  const find = <T extends Element>(name: string) => figure.querySelector<T>(`[data-${name}]`);
  const line = find<SVGPathElement>("draw");
  const others = Array.from(find<SVGGElement>("others")?.children ?? []) as SVGPathElement[];
  const dots = find<SVGGElement>("dots");
  const badge = find<SVGGElement>("badge");
  const hand = find<SVGPathElement>("hand");
  const tap = find<SVGCircleElement>("tap");
  const steps = Array.from(figure.querySelectorAll("[data-step]"));
  if (!line || !dots || !badge || !hand || !tap) return;

  const points = forest.zones[forest.answer];
  const lengths = [0];
  for (let i = 1; i <= points.length; i++) {
    const [x, y] = points[i % points.length];
    lengths.push(lengths[i - 1] + Math.hypot(x - points[i - 1][0], y - points[i - 1][1]));
  }
  const whole = lengths[points.length];
  for (const [x, y] of points) {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
    dots.append(dot);
  }
  const outline = (part: number) => {
    const end = part * whole;
    let d = `M${points[0].join(" ")}`;
    let i = 1;
    for (; i <= points.length && lengths[i] <= end; i++)
      d += `L${points[i % points.length].join(" ")}`;
    let tip: readonly number[] = points[(i - 1) % points.length];
    if (i <= points.length) {
      const k = (end - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
      const next = points[i % points.length];
      tip = [tip[0] + (next[0] - tip[0]) * k, tip[1] + (next[1] - tip[1]) * k];
      d += `L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
    }
    return { d: part >= 1 ? `${d}Z` : d, tip, reached: i - 1 };
  };

  const DRAWN = 4.4;
  const MARKED = 5.4;
  const STUDENT = 7.1;
  const TAPPED = 8.6;
  const LOOP = 11.6;
  const badgeAt = [800, 62];
  const pathAt = [905, 122];
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  hand.style.visibility = "visible";

  whileVisible(figure, (seconds) => {
    const t = seconds % LOOP;
    const leaving = smooth((t - LOOP + 0.6) / 0.5);
    const student = smooth((t - STUDENT) / 0.5);
    for (const [i, zone] of others.entries()) {
      const shown = smooth((t - 0.15 - i * 0.16) / 0.45) * (1 - student);
      zone.style.opacity = shown.toFixed(3);
    }
    const { d, tip, reached } = outline(smooth((t - 0.9) / (DRAWN - 0.9)));
    const tapped = clamp((t - TAPPED) / 0.35);
    line.setAttribute("d", d);
    line.classList.toggle("is-right", t > MARKED);
    line.style.opacity = (t < 0.9 ? 0 : Math.max(1 - student, tapped) * (1 - leaving)).toFixed(3);
    line.style.fillOpacity = (smooth((t - DRAWN) / 0.4) * mix(0.3, 0.55, tapped)).toFixed(3);
    for (const [i, dot] of Array.from(dots.children).entries()) {
      const on = t > 0.9 && i <= reached ? 5.5 * (1 - smooth((t - MARKED - 0.2) / 0.5)) : 0;
      dot.setAttribute("r", on.toFixed(2));
    }
    // The badge shows up twice: when the area is marked and when the student is right.
    const marked = spring((t - MARKED) / 0.45) * (1 - student);
    const right = spring((t - TAPPED - 0.12) / 0.45) * (1 - leaving);
    const size = t < MARKED ? 0 : t < TAPPED ? marked : right;
    badge.setAttribute("transform", `translate(${badgeAt.join(" ")}) scale(${size.toFixed(3)})`);

    const [x0, y0] = points[0];
    let x = tip[0];
    let y = tip[1];
    if (t < 0.9) {
      const k = smooth(t / 0.85);
      x = mix(560, x0, k);
      y = mix(560, y0, k);
    } else if (t > DRAWN) {
      const k = smooth((t - DRAWN) / 0.8);
      const go = smooth((t - STUDENT - 0.3) / 1);
      x = mix(mix(x0, 866, k), pathAt[0], go);
      y = mix(mix(y0, 82, k), pathAt[1], go);
    }
    const press =
      Math.sin(clamp((t - MARKED + 0.14) / 0.3) * Math.PI) +
      Math.sin(clamp((t - TAPPED + 0.14) / 0.3) * Math.PI);
    hand.setAttribute(
      "transform",
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1.25 - 0.22 * press).toFixed(3)})`,
    );
    hand.style.opacity = (smooth(t / 0.3) * (1 - smooth((t - TAPPED - 1) / 0.5))).toFixed(3);
    const ring = clamp((t - TAPPED) / 0.7);
    tap.setAttribute("cx", String(pathAt[0]));
    tap.setAttribute("cy", String(pathAt[1]));
    tap.setAttribute("r", (ring > 0 && ring < 1 ? 14 + 70 * ring : 0).toFixed(1));
    tap.style.opacity = (1 - ring).toFixed(3);

    const step = t < DRAWN + 0.3 ? 0 : t < STUDENT ? 1 : 2;
    for (const [i, item] of steps.entries()) item.classList.toggle("is-on", i === step);
  });
}

function countUp(element: HTMLElement) {
  const target = Number(element.dataset.to);
  const format = new Intl.NumberFormat(element.dataset.lang, {
    useGrouping: "always",
  } as unknown as Intl.NumberFormatOptions);
  const begun = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - begun) / 1300);
    element.textContent = format.format(Math.round(target * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

for (const figure of document.querySelectorAll<HTMLElement>("[data-start]")) startTest(figure);
if (!still.matches) {
  for (const figure of document.querySelectorAll<HTMLElement>("[data-tool]")) editorDemo(figure);
}

const reveal = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.classList.add("is-in");
      if (still.matches) continue;
      for (const element of target.querySelectorAll<HTMLElement>("[data-to]")) countUp(element);
    }
  },
  // Everything already above the screen counts too: a fast jump must not leave blanks behind.
  { rootMargin: "100000px 0px -12% 0px" },
);
for (const element of document.querySelectorAll("[data-reveal]")) reveal.observe(element);

const films = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    const film = target as HTMLVideoElement;
    if (isIntersecting && !still.matches) void film.play().catch(() => {});
    else film.pause();
  }
});
for (const film of document.querySelectorAll<HTMLVideoElement>("[data-film]")) {
  if (still.matches) film.controls = true;
  films.observe(film);
}
