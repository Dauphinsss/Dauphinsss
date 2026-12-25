import { clamp, smooth, spring, still, whileVisible } from "./caseMotion";

const INK = "#12201a";
const LEAF = "#0f7a55";
const PENCIL = "#f6c531";

/**
 * The exam that goes on without a signal. The left sheet is the student's phone and the
 * right one is what reached the school. Every circle is a function of time.
 */
function signalStory(figure: HTMLElement) {
  const canvas = figure.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  const count = figure.querySelector<HTMLElement>("[data-arrived]");
  const cover = figure.closest<HTMLElement>("[data-signal]");
  const waiting = cover?.querySelector<HTMLElement>("[data-waiting]");
  const pause = figure.querySelector<HTMLButtonElement>("[data-pause]");
  if (!canvas || !ctx || !count || !cover || !pause) return;

  const QUESTIONS = 32;
  const EACH = 0.29;
  const LOST = 3.1;
  const BACK = 7.4;
  const LOOP = 13.4;
  const picks = Array.from({ length: QUESTIONS }, (_, i) => (i * 7 + (i % 3) * 2 + 1) % 5);
  const marked = (i: number) => 0.4 + i * EACH;
  // Answers given without a signal leave in order as soon as it returns.
  const held = picks.map((_, i) => marked(i) > LOST - 0.1 && marked(i) < BACK);
  let queue = 0;
  const sent = picks.map((_, i) => (held[i] ? BACK + 0.25 + queue++ * 0.085 : marked(i) + 0.12));
  const FLIGHT = 0.62;

  let upright = false;
  let cell = 10;
  /** Middle of a circle, in cells. `side` 0 is the phone and 1 is the school. */
  const spot = (side: number, question: number, option: number) => {
    const x = Math.floor(question / 8) * 6 + option + 0.5;
    const y = (question % 8) + 0.5;
    return upright ? [x, y + side * 12] : [x + side * 37, y];
  };

  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x * cell, y * cell, Math.max(0, r) * cell, 0, Math.PI * 2);
    ctx.fill();
  };

  const draw = (seconds: number) => {
    const t = seconds % LOOP;
    const gone = smooth((t - LOOP + 0.9) / 0.7);
    const off = smooth((t - LOST) / 0.35) * (1 - smooth((t - BACK) / 0.35));
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = LEAF;
    ctx.lineWidth = cell * 0.13;
    ctx.beginPath();
    for (let side = 0; side < 2; side++) {
      for (let q = 0; q < QUESTIONS; q++) {
        for (let o = 0; o < 5; o++) {
          const [x, y] = spot(side, q, o);
          ctx.moveTo((x + 0.33) * cell, y * cell);
          ctx.arc(x * cell, y * cell, 0.33 * cell, 0, Math.PI * 2);
        }
      }
    }
    ctx.stroke();

    // The road between both sheets: its middle falls apart while there is no signal.
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12;
      const middle = Math.exp(-(((k - 0.5) / 0.24) ** 2));
      const flow = 0.5 + 0.5 * Math.sin((k * 2.2 - t * 1.5) * Math.PI * 2);
      const r = (0.12 + 0.07 * flow * (1 - off)) * (1 - middle * off);
      if (upright) dot(11.5, 8.2 + k * 3.6, r, INK);
      else dot(23.4 + k * 13.2, 4 + middle * off * 1.6, r, INK);
    }

    let arrived = 0;
    let wait = 0;
    for (let q = 0; q < QUESTIONS; q++) {
      const pop = spring((t - marked(q)) / 0.3) * (1 - gone);
      const [x0, y0] = spot(0, q, picks[q]);
      const [x1, y1] = spot(1, q, picks[q]);
      const go = clamp((t - sent[q]) / FLIGHT);
      if (t > marked(q)) {
        const paused = held[q] && t < sent[q] + FLIGHT * 0.3;
        if (paused) wait++;
        dot(x0, y0, 0.43 * pop, INK);
        if (held[q]) dot(x0, y0, 0.3 * pop * (1 - smooth((t - sent[q]) / 0.25)), PENCIL);
      }
      if (go > 0 && go < 1) {
        const k = smooth(go);
        const lift = Math.sin(k * Math.PI) * (upright ? 0 : 1.1 + (q % 5) * 0.25);
        dot(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - lift, 0.3, held[q] ? PENCIL : INK);
        if (held[q]) dot(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - lift, 0.14, INK);
      }
      if (go >= 1) {
        arrived++;
        dot(x1, y1, 0.43 * spring((t - sent[q] - FLIGHT) / 0.3) * (1 - gone), LEAF);
      }
    }
    count.textContent = String(gone > 0.6 ? 0 : arrived);
    if (waiting) waiting.textContent = String(wait);
    const phase = t > LOST && t < BACK ? "off" : t >= BACK && t < LOOP - 0.9 ? "back" : "on";
    if (cover.dataset.signal !== phase) cover.dataset.signal = phase;
    figure.style.setProperty("--told", clamp(t / (LOOP - 0.9)).toFixed(4));
  };

  const fit = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    upright = width < 620;
    const scale = Math.min(devicePixelRatio, 2);
    const [columns, rows] = upright ? [23, 20] : [60, 8];
    cell = (width * scale) / columns;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(cell * rows);
    if (still.matches) draw(LOST + 3.4);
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

/** A room with 1,500 students. It only shows the crowd: the real times are written below. */
function room(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const TOTAL = 1500;
  const noise = Float32Array.from({ length: TOTAL }, Math.random);
  let columns = 100;
  let cell = 10;
  const draw = (seconds: number) => {
    const t = seconds % 9;
    const leaving = smooth((t - 8) / 0.8);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#4f8f79";
    ctx.lineWidth = cell * 0.12;
    ctx.beginPath();
    const full: [number, number, number][] = [];
    for (let i = 0; i < TOTAL; i++) {
      const x = ((i % columns) + 0.5) * cell;
      const y = (Math.floor(i / columns) + 0.5) * cell;
      const open = spring((t - 0.5 - noise[i] * 2.4) / 0.5) * (t > 0.5 ? 1 : 0) * (1 - leaving);
      const answering = 0.5 + 0.5 * Math.sin(seconds * (1.4 + noise[i] * 1.6) + noise[i] * 40);
      ctx.moveTo(x + cell * 0.34, y);
      ctx.arc(x, y, cell * 0.34, 0, Math.PI * 2);
      if (open > 0.02) full.push([x, y, (0.2 + 0.13 * answering) * open * cell]);
    }
    ctx.stroke();
    ctx.fillStyle = "#c9f2da";
    ctx.beginPath();
    for (const [x, y, r] of full) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  const fit = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    columns = width < 620 ? 50 : 100;
    const scale = Math.min(devicePixelRatio, 2);
    cell = (width * scale) / columns;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(cell * (TOTAL / columns));
    if (still.matches) draw(5);
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  if (!still.matches) whileVisible(canvas, draw);
}

for (const figure of document.querySelectorAll<HTMLElement>("[data-story]")) signalStory(figure);
for (const canvas of document.querySelectorAll<HTMLCanvasElement>("[data-room]")) room(canvas);
