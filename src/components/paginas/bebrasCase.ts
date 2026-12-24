// Motion of the Bebras case. Everything is readable without it: the canvas is the
// only piece that needs this file, and its caption tells the same story.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const TOTAL = 1500;
const LUCKY = 35;
type Phase = "before" | "after";

function startTest(figure: HTMLElement) {
  const canvas = figure.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  const count = figure.querySelector<HTMLElement>("[data-started]");
  const cover = figure.closest<HTMLElement>("[data-phase]");
  const buttons = Array.from(figure.querySelectorAll<HTMLButtonElement>("[data-run]"));
  if (!canvas || !ctx || !count || !cover) return;

  const format = new Intl.NumberFormat(figure.dataset.lang, {
    useGrouping: "always",
  } as unknown as Intl.NumberFormatOptions);
  // Each student presses "Start" at a random moment. The first 35 are the ones who got in.
  const order = Array.from({ length: TOTAL }, (_, i) => i);
  for (let i = TOTAL - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const turn = new Float32Array(TOTAL);
  for (const [place, dot] of order.entries()) turn[dot] = place / TOTAL;

  let phase: Phase = "after";
  let begun = -1e5;
  let frame = 0;
  let columns = 75;
  let cell = 10;
  const pointer = { x: -999, y: -999, heat: 0, on: false };

  const draw = (now: number) => {
    const age = (now - begun) / 1000;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0a0a0a";
    let inside = 0;
    for (let i = 0; i < TOTAL; i++) {
      const x = ((i % columns) + 0.5) * cell;
      const y = (Math.floor(i / columns) + 0.5) * cell;
      // Seconds since this student pressed the button.
      const since = age - turn[i] * (phase === "before" ? 1.1 : 1.9);
      const admitted = phase === "after" || turn[i] * TOTAL < LUCKY;
      let size = 0.13;
      if (since > 0) {
        const pop = Math.min(1, since / 0.28);
        if (admitted) {
          inside++;
          size = 0.13 + 0.29 * pop + 0.07 * Math.sin(pop * Math.PI);
        } else {
          // Tries, swells and is turned away.
          size = 0.13 + 0.25 * Math.sin(Math.min(1, since / 0.55) * Math.PI);
        }
      }
      if (pointer.heat > 0.01) {
        const gap = Math.hypot(x - pointer.x, y - pointer.y) / (cell * 5);
        size += 0.12 * pointer.heat * Math.exp(-gap * gap);
      }
      ctx.beginPath();
      ctx.arc(x, y, Math.min(0.5, size) * cell, 0, Math.PI * 2);
      ctx.fill();
    }
    count.textContent = format.format(inside);
    return age < 2.6;
  };
  const tick = (now: number) => {
    pointer.heat += ((pointer.on ? 1 : 0) - pointer.heat) * 0.12;
    const running = draw(now);
    frame = running || pointer.on || pointer.heat > 0.01 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const run = (next: Phase) => {
    phase = next;
    cover.dataset.phase = next;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.run === next));
    }
    if (still.matches) {
      begun = -1e5;
      draw(performance.now());
      return;
    }
    begun = performance.now();
    wake();
  };

  const fit = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    columns = width < 620 ? 50 : 100;
    const scale = Math.min(devicePixelRatio, 2);
    cell = (width * scale) / columns;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(cell * (TOTAL / columns));
    draw(performance.now());
  };
  new ResizeObserver(fit).observe(canvas);

  let timer = 0;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      clearTimeout(timer);
      run(button.dataset.run as Phase);
    });
  }
  canvas.addEventListener("pointermove", (event) => {
    if (still.matches || event.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width) * canvas.width;
    pointer.y = ((event.clientY - box.top) / box.height) * canvas.height;
    pointer.on = true;
    wake();
  });
  canvas.addEventListener("pointerleave", () => {
    pointer.on = false;
  });

  if (still.matches) return;
  // Tells the story once, as soon as the field is on screen.
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      run("before");
      timer = window.setTimeout(() => run("after"), 3400);
    },
    { threshold: 0.35 },
  );
  seen.observe(canvas);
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
  { rootMargin: "0px 0px -12% 0px" },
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
