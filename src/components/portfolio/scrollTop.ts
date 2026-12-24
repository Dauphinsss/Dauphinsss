/**
 * Scroll position and screen height, kept by their own events. Reading them from
 * `window` inside an animation frame makes the browser lay the page out every time.
 */
export const scroll = { y: 0, view: 1 };

if (typeof window !== "undefined") {
  const read = () => {
    scroll.y = window.scrollY;
  };
  const measure = () => {
    scroll.view = window.innerHeight;
    read();
  };
  measure();
  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
}
