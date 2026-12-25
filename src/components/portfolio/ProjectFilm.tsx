import { useIsPresent } from "framer-motion";
import { Maximize2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../data/portfolioContent";
import type { Technology } from "./ProjectStack";

type Photo = { src: string; alt: string };
export type Mobile = {
  name: string;
  tags: readonly Technology[];
  text: string;
  url: string;
  cta: string;
  shots: readonly Photo[];
};
export type Work = {
  name: string;
  tech: readonly Technology[];
  text: string;
  url: string;
  /** Repository, when `url` already points to the live site. */
  code?: string;
  /** People who worked on it, counted from the repository. Missing means unknown or solo. */
  team?: number;
  video: string;
  shots: readonly Photo[];
  style: string;
  label: string;
};
export const base = "/projects/galeria/";
// Browsers keep the recordings for hours: raise the number when one is replaced.
const takes: Record<string, number> = {
  slash: 2,
  informatica: 2,
  bebras: 2,
  zaha: 2,
  valle: 2,
  contest: 2,
};
export const film = (id: string) => `${base}${id}.mp4${takes[id] ? `?v=${takes[id]}` : ""}`;
export const num = (i: number) => String(i).padStart(2, "0");
export const words = {
  es: {
    close: "Cerrar",
    pause: "Pausar",
    play: "Reproducir",
    next: "Siguiente",
    prev: "Anterior",
    open: "Ampliar",
    media: "Video",
    go: "Visitar",
    more: "Ver proyecto",
    stills: "Capturas",
    montage: "Montaje de capturas",
    tour: "Recorrido",
    game: "Partida de muestra",
  },
  en: {
    close: "Close",
    pause: "Pause",
    play: "Play",
    next: "Next",
    prev: "Previous",
    open: "Expand",
    media: "Video",
    go: "Visit",
    more: "View project",
    stills: "Screenshots",
    montage: "Screenshot montage",
    tour: "Walkthrough",
    game: "Demo game",
  },
};

/** Two more screens behind the recording of a phone app. */
export function PhoneFan({ work }: { work: Work }) {
  if (work.style !== "phone" || work.shots.length < 3) return null;
  return work.shots
    .slice(1, 3)
    .map((shot, side) => (
      <img
        key={shot.src}
        className={side ? "fan fan-right" : "fan fan-left"}
        src={shot.src}
        alt=""
        width="480"
        height="1039"
        loading="lazy"
      />
    ));
}

type FilmProps = {
  work: Work;
  lang: Lang;
  preview: boolean;
  open: () => void;
  onScreen?: boolean;
  select?: () => void;
};
export default function Film({ work, lang, preview, open, onScreen = false, select }: FilmProps) {
  const t = words[lang];
  const present = useIsPresent();
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  // The first still is only fetched when the film is about to be seen.
  const [near, setNear] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setMotion(!mq.matches);
    change();
    mq.addEventListener("change", change);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "0px 0px 0px 0px",
      threshold: 0.12,
    });
    observer.observe(el);
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    approach.observe(el);
    return () => {
      observer.disconnect();
      approach.disconnect();
      mq.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (present && inView && preview && !onScreen && (manual ?? motion)) {
      void el.play().catch(() => {});
    } else el.pause();
  }, [preview, inView, manual, motion, onScreen, present]);
  useEffect(() => {
    if (!preview) setManual(null);
  }, [preview]);
  const toggle = () => {
    if (!video.current) return;
    if (video.current.paused) {
      select?.();
      setManual(true);
      void video.current.play().catch(() => {});
    } else {
      setManual(false);
      video.current.pause();
    }
  };
  return (
    <div inert={!present} className={`folio-film style-${work.style} film-${work.video}`}>
      <button
        type="button"
        className="film-open"
        onClick={open}
        aria-label={`${t.more} · ${work.name}`}
      >
        <video
          src={film(work.video)}
          ref={video}
          poster={near ? work.shots[0].src : undefined}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (bar.current && el.duration)
              bar.current.style.transform = `scaleX(${el.currentTime / el.duration})`;
          }}
        />
      </button>
      <div className="film-controls">
        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? t.pause : t.play} · ${work.name}`}
        >
          {playing ? (
            <Pause fill="currentColor" size={15} />
          ) : (
            <Play fill="currentColor" size={15} />
          )}
        </button>
        <div className="film-line">
          <span ref={bar} />
        </div>
        <button type="button" onClick={open} aria-label={`${t.open} · ${work.name}`}>
          <Maximize2 size={16} />
        </button>
      </div>
    </div>
  );
}
