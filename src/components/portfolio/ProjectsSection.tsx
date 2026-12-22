import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "../../data/portfolioContent";
import { visualProjects } from "../../data/visualProjects";
import BebrasResults from "./BebrasResults";
import DownloadLink from "./DownloadLink";
import FlowerMark from "./FlowerMark";
import KineticTitle from "./KineticTitle";
import ProjectStack, { type Technology } from "./ProjectStack";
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
const featuredOrder = ["informatica", "bebras", "zaha", "valle", "slash"];

function catalog(lang: Lang, mobile: Mobile) {
  const t = words[lang];
  const list: Work[] = visualProjects.map((p) => ({
    name: p.name,
    tech: p.tech,
    url: p.url,
    style: p.style,
    text: p[lang],
    video: p.video,
    label: p.group.includes("montage")
      ? t.montage
      : p.group.includes("desktop") && p.video !== "audio"
        ? t.game
        : t.tour,
    shots: p.shots.map((id, i) => ({
      src: base.concat(id, ".jpg"),
      alt: `${p.name} · ${t.stills} ${i + 1}`,
    })),
  }));
  list.unshift({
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
function Viewer({
  work,
  lang,
  close,
  switchProject,
}: {
  work: Work;
  lang: Lang;
  close: () => void;
  switchProject: (video: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(0);
  const t = words[lang];
  const count = work.shots.length + 1;
  const step = (inc: number) => setPage((prev) => (prev + inc + count) % count);
  const start = useRef<[number, number] | null>(null);
  const photo = work.shots[page - 1];
  const name = work.name;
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
              src={base.concat(work.video, ".mp4")}
              autoPlay
              muted
              loop
              playsInline
              controls
              aria-label={name}
            />
          )}
        </div>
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
        <BebrasResults video={work.video} lang={lang} />
        <p>{work.text}</p>
        <footer>
          <span>
            {work.video === "bebras" || work.video === "contest"
              ? lang === "es"
                ? "Primera edición nacional · Noviembre 2026"
                : "First national edition · November 2026"
              : work.label}
          </span>
          {(work.video === "bebras" || work.video === "contest") && (
            <button
              type="button"
              className="related-bebras"
              onClick={() => switchProject(work.video === "bebras" ? "contest" : "bebras")}
            >
              {work.video === "bebras"
                ? lang === "es"
                  ? "Ver plataforma del desafío"
                  : "View contest platform"
                : lang === "es"
                  ? "Ver sitio del concurso"
                  : "View competition site"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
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
  const all = catalog(lang, items[0]);
  const [archive, setArchive] = useState(false);
  const featured = all
    .filter((w) => featuredOrder.includes(w.video))
    .sort((a, b) => featuredOrder.indexOf(a.video) - featuredOrder.indexOf(b.video));
  const other = all.filter((w) => !featuredOrder.includes(w.video));
  const works = archive ? other : featured;
  const [selected, setSelected] = useState(0);
  const [modal, setModal] = useState<string | null>(null);
  const modalWork = all.find((work) => work.video === modal);
  const [narrow, setNarrow] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const current = works[selected];
  const reduceMotion = useReducedMotion();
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
          <KineticTitle>{title}</KineticTitle>
          <sup>({all.length})</sup>
        </h2>
        <fieldset className="project-filter" aria-label={title}>
          <button
            type="button"
            aria-pressed={!archive}
            onClick={() => {
              if (archive) {
                setSelected(0);
                setArchive(false);
              }
            }}
          >
            {lang === "es" ? "Destacados" : "Featured"} <span>{num(featured.length)}</span>
          </button>
          <button
            type="button"
            aria-pressed={archive}
            onClick={() => {
              if (!archive) {
                setSelected(0);
                setArchive(true);
              }
            }}
          >
            {lang === "es" ? "Archivo" : "Archive"} <span>{num(other.length)}</span>
          </button>
        </fieldset>
      </header>
      <div className="folio-layout">
        {!narrow && (
          <div className="folio-stage">
            <div className="folio-caption" key={current.video}>
              <button type="button" onClick={() => setModal(current.video)}>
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
                  initial={reduceMotion ? false : { clipPath: "inset(100% 0 0 0)", scale: 1.1 }}
                  animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                  exit={{ scale: 0.96, y: "-8%" }}
                  transition={{ duration: reduceMotion ? 0 : 0.54, ease: [0.76, 0, 0.18, 1] }}
                >
                  <Film
                    work={current}
                    lang={lang}
                    preview
                    onScreen={modal !== null}
                    open={() => setModal(current.video)}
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
                  open={() => setModal(w.video)}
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
                  onClick={() => setModal(w.video)}
                >
                  <span className="folio-num">{num(i + 1)}</span>
                  <span className="folio-name">{w.name}</span>
                  {w.video === "bebras" || w.video === "contest" ? (
                    <img
                      className="folio-castor"
                      src={base.concat(w.video === "bebras" ? "cochabamba.webp" : "la-paz.webp")}
                      alt=""
                      width="64"
                      height="64"
                      loading="lazy"
                    />
                  ) : (
                    <FlowerMark size={26} className="folio-flower" />
                  )}
                  <ArrowUpRight size={22} className="folio-up" />
                </button>
              </h3>
              {narrow && <ProjectStack items={w.tech} lang={lang} />}
              {w.video === "informatica" && <DownloadLink url={w.url} lang={lang} />}
              <BebrasResults video={w.video} lang={lang} compact />
            </article>
          ))}
        </div>
      </div>
      {modalWork && (
        <Viewer
          key={modalWork.video}
          lang={lang}
          work={modalWork}
          switchProject={setModal}
          close={() => setModal(null)}
        />
      )}
    </section>
  );
}
