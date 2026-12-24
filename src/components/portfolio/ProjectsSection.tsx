import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "../../data/portfolioContent";
import { onPaper, paperOf } from "../../data/projectPapers";
import { visualProjects } from "../../data/visualProjects";
import BebrasResults from "./BebrasResults";
import CaseLink from "./CaseLink";
import DownloadLink from "./DownloadLink";
import FlowerMark from "./FlowerMark";
import KineticTitle from "./KineticTitle";
import PaintField from "./PaintField";
import ProjectDeck from "./ProjectDeck";
import Film, { base, film, type Mobile, num, PhoneFan, type Work, words } from "./ProjectFilm";
import ProjectStack from "./ProjectStack";
import { COMPACT } from "./screens";
import "../../styles/gallery.css";
import "../../styles/deck.css";

const featuredOrder = ["informatica", "bebras", "casera", "zaha", "valle", "slash"];

function catalog(lang: Lang, mobile: Mobile) {
  const t = words[lang];
  const list: Work[] = visualProjects.map((p) => ({
    name: p.name,
    tech: p.tech,
    url: p.url,
    code: "code" in p ? p.code : undefined,
    team: "team" in p ? p.team : undefined,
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
    code: "https://github.com/Dauphinsss/informatica-mobile",
    team: 4,
    style: "phone",
    text: mobile.text,
    video: "informatica",
    label: t.montage,
    shots: mobile.shots,
  });
  return list;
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
      className={`folio-view ${onPaper(work.video).tone}`}
      style={onPaper(work.video).style}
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
              src={film(work.video)}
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
        <CaseLink video={work.video} lang={lang} />
        <footer>
          <span>
            {work.team && (lang === "es" ? `Equipo de ${work.team} · ` : `Team of ${work.team} · `)}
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
          {work.code && (
            <a href={work.code} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={14} />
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
  const [portrait, setPortrait] = useState(false);
  // Upright phones get the stacked cards, plus the pinned preview for the archive.
  const phone = narrow && portrait;
  const list = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const current = works[selected];
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const media = window.matchMedia(COMPACT);
    const upright = window.matchMedia("(orientation: portrait)");
    const update = () => {
      setNarrow(media.matches);
      setPortrait(upright.matches);
    };
    update();
    media.addEventListener("change", update);
    upright.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      upright.removeEventListener("change", update);
    };
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: archive swaps the measured rows.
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
      // Under the pinned preview the reading line travels from the first visible
      // row to the last, so both ends of the list can be reached.
      const under = stage.current?.getBoundingClientRect().bottom ?? 0;
      const travel = Math.max(1, bounds.height - window.innerHeight + under);
      const read = Math.min(1, Math.max(0, (under - bounds.top) / travel));
      const line = under + 26 + (window.innerHeight - under - 70) * read;
      let best = Infinity,
        index = 0;
      for (const [i, child] of Array.from(root.children).entries()) {
        const r = child.getBoundingClientRect();
        const center =
          narrow && !phone
            ? r.top + (child.firstElementChild?.clientHeight ?? 0) / 2
            : r.top + r.height / 2;
        const delta = Math.abs(
          center - (phone ? line : window.innerHeight * (narrow ? 0.46 : 0.42)),
        );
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
  }, [narrow, phone, archive, modal]);
  // On wide screens the whole section takes the colour of the selected project,
  // and the header borrows it while it is on top of the section.
  const field = onPaper(current.video);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const mast = document.querySelector(".mast");
    if (narrow || !mast || !section.current) return;
    const top = new IntersectionObserver(
      ([entry]) => {
        mast.toggleAttribute("data-paper", entry.isIntersecting);
      },
      { rootMargin: "-1px 0px -98% 0px" },
    );
    top.observe(section.current);
    return () => {
      top.disconnect();
      mast.removeAttribute("data-paper");
    };
  }, [narrow]);
  const { "--paper": paper, "--ink": ink } = field.style as Record<string, string>;
  useEffect(() => {
    // On the header itself: a variable on the root would restyle the whole page.
    const mast = document.querySelector<HTMLElement>(".mast");
    mast?.style.setProperty("--mast-paper", paper);
    mast?.style.setProperty("--mast-ink", ink);
  }, [paper, ink]);
  return (
    <section
      ref={section}
      id="proyectos"
      className={narrow ? "folio" : `folio is-tinted ${field.tone}`}
      style={narrow ? undefined : field.style}
      aria-label={title}
    >
      {!narrow && <PaintField paper={paperOf(current.video)} />}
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
      {phone && !archive ? (
        <ProjectDeck works={featured} lang={lang} busy={modal !== null} open={setModal} />
      ) : (
        <div className="folio-layout">
          {(!narrow || phone) && (
            <div className="folio-stage" ref={stage}>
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
                    exit={{
                      opacity: 0,
                      scale: 0.96,
                      transition: { duration: reduceMotion ? 0 : 0.24 },
                    }}
                    transition={{ duration: reduceMotion ? 0 : 0.54, ease: [0.76, 0, 0.18, 1] }}
                  >
                    {!narrow && <PhoneFan work={current} />}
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
                {narrow && !phone && (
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
                {narrow && !phone && <ProjectStack items={w.tech} lang={lang} />}
                {w.video === "informatica" && <DownloadLink url={w.url} lang={lang} />}
                <BebrasResults video={w.video} lang={lang} compact />
                <CaseLink video={w.video} lang={lang} />
              </article>
            ))}
          </div>
        </div>
      )}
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
