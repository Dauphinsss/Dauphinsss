// Shared by the written cases. Everything is readable without it.
export const still = matchMedia("(prefers-reduced-motion: reduce)");
export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => {
  const k = clamp(value);
  return k * k * (3 - 2 * k);
};
/** Goes a little past the end and settles. */
export const spring = (value: number) => {
  const k = clamp(value);
  return 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
};

/** Calls `draw` with the seconds elapsed, only while the element is on screen. */
export function whileVisible(element: Element, draw: (seconds: number) => void) {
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

/** Sections appear as they are reached, figures count up and films play on their own. */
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
