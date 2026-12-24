/** Runs once the page has painted and the main thread is free. Returns a cancel. */
export function whenIdle(run: () => void) {
  if (!("requestIdleCallback" in window)) {
    const timer = setTimeout(run, 300);
    return () => clearTimeout(timer);
  }
  const id = requestIdleCallback(run, { timeout: 1500 });
  return () => cancelIdleCallback(id);
}
