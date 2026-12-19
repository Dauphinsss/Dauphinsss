import { ArrowUpRight, ArrowLeft, ArrowRight, Pause, Play, Maximize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "../../data/portfolioContent";
import { visualProjects } from "../../data/visualProjects";
import ProjectStack, { type Technology } from "./ProjectStack";
import { AnimatePresence, motion, useReducedMotion, useIsPresent } from "framer-motion";
import FlowerMark from "./FlowerMark";
import "../../styles/gallery.css";

type Photo = { src: string; alt: string };
type Mobile = {
  name: string;
  tags: readonly Technology[];
  text: string;
  url: string;
  cta: string;
  shots: readonly Photo[];
};
type Work = {
  name: string;
  tech: readonly Technology[];
  text: string;
  url: string;
  video: string;
  shots: readonly Photo[];
  style: string;
  label: string;
};
const base = "/projects/galeria/";
const num = (i: number) => String(i).padStart(2, "0");
const words = {
  es: {
    close: "Cerrar",
    pause: "Pausar",
    play: "Reproducir",
    next: "Siguiente",
    prev: "Anterior",
    open: "Ampliar",
    reel: "Ver reel",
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
    reel: "Play reel",
    media: "Video",
    go: "Visit",
    more: "View project",
    stills: "Screenshots",
    montage: "Screenshot montage",
    tour: "Walkthrough",
    game: "Demo game",
  },
};
function catalog(lang: Lang, mobile: Mobile) {
  const t = words[lang];
  const list: Work[] = visualProjects.map((p) => ({
    name: p.name,
    tech: p.tech,
    url: p.url,
    style: p.style,
    text: p[lang],
    video: p.video,
    label: p.group.includes("desktop") && p.video !== "audio" ? t.game : t.tour,
    shots: p.shots.map((id, i) => ({
      src: base + id + ".jpg",
      alt: `${p.name} · ${t.stills} ${i + 1}`,
    })),
  }));
  list.splice(3, 0, {
    name: mobile.name,
    tech: mobile.tags,
    url: mobile.url,
    style: "phone",
    text: mobile.text,
    video: "informatica",
    label: t.montage,
    shots: mobile.shots,
  });
  return list;
}
type FilmProps = {
  work: Work;
  lang: Lang;
  preview: boolean;
  open: () => void;
  onScreen?: boolean;
  select?: () => void;
};
function Film({ work, lang, preview, open, onScreen = false, select }: FilmProps) {
  const t = words[lang];
  const present = useIsPresent();
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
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
    return () => {
      observer.disconnect();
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
          src={`${base}${work.video}.mp4`}
          ref={video}
          poster={work.shots[0].src}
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
function Viewer({ work, lang, close }: { work: Work | null; lang: Lang; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(0);
  const t = words[lang];
  const count = (work?.shots.length ?? 0) + 1;
  const step = (inc: number) => setPage((prev) => (prev + inc + count) % count);
  const start = useRef<[number, number] | null>(null);
  const photo = work?.shots[page - 1];
  const name = work?.name ?? "Dauphinsss / Reel";
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  return createPortal(
    <dialog
      className="folio-view"
      ref={ref}
      aria-label={name}
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLVideoElement) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <div className="project-inside">
        <header>
          <h3>{name}</h3>
          <button type="button" onClick={close} aria-label={t.close}>
            <X size={24} />
          </button>
        </header>
        <div
          className="project-media"
          onTouchStart={(e) => {
            start.current = [e.touches[0].clientX, e.touches[0].clientY];
          }}
          onTouchEnd={(e) => {
            if (!start.current || !photo) return;
            const x = e.changedTouches[0].clientX - start.current[0],
              y = e.changedTouches[0].clientY - start.current[1];
            if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
            start.current = null;
          }}
        >
          {photo ? (
            <a href={photo.src} target="_blank" rel="noreferrer">
              <img alt={photo.alt} src={photo.src} />
            </a>
          ) : (
            <video
              src={base + (work?.video ?? "reel") + ".mp4"}
              autoPlay
              muted
              loop
              playsInline
              controls
              aria-label={name}
            />
          )}
        </div>
        {work && (
          <>
            <div className="project-tools">
              <div className="project-tabs">
                <button type="button" aria-pressed={!photo} onClick={() => setPage(0)}>
                  {t.media}
                </button>
                <button type="button" aria-pressed={!!photo} onClick={() => setPage(1)}>
                  {t.stills}
                </button>
              </div>
              <div className="project-step">
                <button type="button" aria-label={t.prev} onClick={() => step(-1)}>
                  <ArrowLeft size={18} />
                </button>
                <span aria-live="polite">
                  {num(page + 1)} / {num(count)}
                </span>
                <button type="button" aria-label={t.next} onClick={() => step(1)}>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <ProjectStack items={work.tech} lang={lang} />
            <p>{work.text}</p>
            <footer>
              <span>{work.label}</span>
              {work.url && (
                <a href={work.url} target="_blank" rel="noreferrer">
                  {work.video === "informatica"
                    ? "Google Play"
                    : work.url.includes("github")
                      ? "GitHub"
                      : t.go}{" "}
                  <ArrowUpRight size={14} />
                </a>
              )}
            </footer>
          </>
        )}
      </div>
    </dialog>,
    document.body,
  );
}

export default function ProjectsSection({
  title,
  items,
  lang,
}: {
  title: string;
  items: readonly Mobile[];
  lang: Lang;
}) {
  const works = catalog(lang, items[0]);
  const [selected, setSelected] = useState(0);
  const [modal, setModal] = useState<number | null>(null);
  const [narrow, setNarrow] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const current = works[selected];
  const reduceMotion = useReducedMotion();
  const t = words[lang];
  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!list.current || modal !== null) return;
    const root = list.current;
    let id = 0;
    const choose = () => {
      id = 0;
      const bounds = root.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      if (!narrow) {
        const active = root.querySelector(".is-current")?.getBoundingClientRect();
        if (active && active.bottom > 90 && active.top < window.innerHeight) return;
      }
      let best = Infinity,
        index = 0;
      for (const [i, child] of Array.from(root.children).entries()) {
        const r = child.getBoundingClientRect();
        const center = narrow
          ? r.top + (child.firstElementChild?.clientHeight ?? 0) / 2
          : r.top + r.height / 2;
        const delta = Math.abs(center - window.innerHeight * (narrow ? 0.46 : 0.42));
        if (delta < best) {
          best = delta;
          index = i;
        }
      }
      setSelected(index);
    };
    const scroll = () => {
      if (!id) id = requestAnimationFrame(choose);
    };
    choose();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(id);
    };
  }, [narrow, modal]);
  return (
    <section id="proyectos" className="folio" aria-label={title}>
      <header className="folio-heading">
        <h2>
          {title}
          <sup>({works.length})</sup>
        </h2>
        <button type="button" className="reel-open" onClick={() => setModal(-1)}>
          <span>
            <Play size={15} fill="currentColor" />
          </span>
          {t.reel}
          <small>00:25</small>
        </button>
      </header>
      <div className="folio-layout">
        {!narrow && (
          <div className="folio-stage">
            <div className="folio-caption" key={current.video}>
              <button type="button" onClick={() => setModal(selected)}>
                {current.name}
                <ArrowUpRight size={21} />
              </button>
              <ProjectStack items={current.tech} lang={lang} />
            </div>
            <div className="preview-window">
              <AnimatePresence initial={false}>
                <motion.div
                  className="preview-layer"
                  key={current.video}
                  initial={reduceMotion ? false : { opacity: 0, scale: 1.035 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 0.75, 0.23, 1] }}
                >
                  <Film
                    work={current}
                    lang={lang}
                    preview
                    onScreen={modal !== null}
                    open={() => setModal(selected)}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
        <div className="folio-index" ref={list}>
          {works.map((w, i) => (
            <article key={w.video} className={selected === i ? "is-current" : ""}>
              {narrow && (
                <Film
                  work={w}
                  lang={lang}
                  preview={selected === i}
                  select={() => setSelected(i)}
                  onScreen={modal !== null}
                  open={() => setModal(i)}
                />
              )}
              <h3>
                <button
                  className="folio-row"
                  type="button"
                  onPointerEnter={(e) => {
                    if (!narrow && e.pointerType === "mouse") setSelected(i);
                  }}
                  onFocus={() => {
                    if (!narrow) setSelected(i);
                  }}
                  onClick={() => setModal(i)}
                >
                  <span className="folio-num">{num(i + 1)}</span>
                  <span className="folio-name">{w.name}</span>
                  <FlowerMark size={26} className="folio-flower" />
                  <ArrowUpRight size={22} className="folio-up" />
                </button>
              </h3>
              {narrow && <ProjectStack items={w.tech} lang={lang} />}
            </article>
          ))}
        </div>
      </div>
      {modal !== null && (
        <Viewer lang={lang} work={modal < 0 ? null : works[modal]} close={() => setModal(null)} />
      )}
    </section>
  );
}
