import { useEffect, useRef, useState } from "react";

const DURATION = 1050;

/**
 * Covers its parent with the canvas `color` and uncovers it once, with dots that
 * shrink from the bottom up. It removes itself when the picture is clear.
 */
export default function DotReveal() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }
    let frame = 0;
    const play = () => {
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      const ratio = Math.min(2, devicePixelRatio);
      const pitch = width / Math.max(24, Math.round(width / 17));
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.scale(ratio, ratio);
      ctx.fillStyle = getComputedStyle(canvas).color;
      ctx.fillRect(0, 0, width, height);
      canvas.style.background = "none";
      const began = performance.now();
      const paint = (now: number) => {
        const t = (now - began) / DURATION;
        if (t >= 1) {
          setDone(true);
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.beginPath();
        for (let y = pitch / 2; y < height + pitch; y += pitch) {
          for (let x = pitch / 2; x < width + pitch; x += pitch) {
            const drift = Math.sin(x / 46) * 0.05 + Math.sin(x / 19 + 2) * 0.025;
            const wait = 0.08 + 0.5 * (1 - y / height) + drift;
            const local = Math.min(1, Math.max(0, (t - wait) / 0.36));
            const r = pitch * 0.76 * (1 - local) ** 1.4;
            if (r < 0.3) continue;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
        frame = requestAnimationFrame(paint);
      };
      frame = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.2 },
    );
    io.observe(canvas);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  if (done) return null;
  return (
    <div className="dot-reveal" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
