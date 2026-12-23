import { ArrowUpRight } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Lang } from "../../data/portfolioContent";
import BebrasResults from "./BebrasResults";
import DotReveal from "./DotReveal";
import DownloadLink from "./DownloadLink";
import Film, { type Work } from "./ProjectFilm";
import ProjectStack from "./ProjectStack";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type Props = {
  works: readonly Work[];
  lang: Lang;
  /** True while a project is open in the viewer, so the previews stop. */
  busy: boolean;
  open: (video: string) => void;
};

/**
 * Featured projects on phones. Every card sticks a little lower than the one
 * before, so the names pile up at the top and work as an index.
 */
export default function ProjectDeck({ works, lang, busy, open }: Props) {
  const deck = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const root = deck.current;
    if (!root) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let step = 0;
    let parts: {
      card: HTMLElement;
      title: HTMLElement | null;
      media: HTMLElement | null;
      video: HTMLVideoElement | null;
      height: number;
      spare: number;
      phone: boolean;
    }[] = [];
    // Sizes only change on resize, so scrolling never has to ask for layout.
    const measure = () => {
      const cards = Array.from(root.children) as HTMLElement[];
      step = Number.parseFloat(getComputedStyle(cards[0]).getPropertyValue("--step-px")) || 0;
      parts = cards.map((card) => {
        const video = card.querySelector("video");
        return {
          card,
          title: card.querySelector("h3"),
          media: card.querySelector<HTMLElement>(".deck-media"),
          video,
          height: card.offsetHeight,
          spare: Math.max(0, (video?.offsetWidth ?? 0) - card.offsetWidth),
          phone: card.querySelector(".fan") !== null,
        };
      });
    };
    const update = () => {
      frame = 0;
      const view = innerHeight;
      const { top, bottom } = root.getBoundingClientRect();
      if (top > view * 1.2 || bottom < 0) return;
      const tops = parts.map(({ card }) => card.getBoundingClientRect().top);
      setCurrent(
        Math.max(
          0,
          tops.findLastIndex((y) => y < view * 0.5),
        ),
      );
      for (const [i, { title, media, video, height, spare, phone }] of parts.entries()) {
        const rest = i * step;
        const next = tops[i + 1];
        const last = next === undefined;
        if (tops[i] > view) continue;
        const enter = 1 - clamp((tops[i] - rest) / (view * 0.72 - rest));
        const leave = last
          ? clamp((rest - tops[i]) / (height * 0.7))
          : 1 - clamp((next - rest - step) / (height - step));
        // The name shrinks into its tab even with reduced motion, or it would be cut.
        if (!last) title?.style.setProperty("--shrink", clamp((leave - 0.6) / 0.36).toFixed(3));
        if (still.matches) continue;
        if (phone) media?.style.setProperty("--enter", enter.toFixed(3));
        // The recording is wider than the phone: scrolling pans across it.
        else if (video && spare > 2) {
          const pan = enter * 0.2 + leave * 0.8;
          video.style.transform = `translate3d(${(-spare * pan).toFixed(1)}px,0,0)`;
        }
      }
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(() => {
      measure();
      request();
    });
    ro.observe(root);
    addEventListener("scroll", request, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", request);
      cancelAnimationFrame(frame);
    };
  }, []);

  const pick = (index: number) => {
    const root = deck.current;
    if (!root || index === current) {
      open(works[index].video);
      return;
    }
    const cards = Array.from(root.children) as HTMLElement[];
    const above = cards.slice(0, index).reduce((sum, card) => sum + card.offsetHeight, 0);
    const tab = Number.parseFloat(getComputedStyle(cards[0]).getPropertyValue("--step-px")) || 0;
    // Going back up would bring the header over the card, so it waits for this jump.
    const page = document.documentElement;
    page.dataset.jump = "";
    const finish = () => {
      delete page.dataset.jump;
    };
    addEventListener("scrollend", finish, { once: true });
    setTimeout(finish, 1200);
    scrollTo({
      top: root.getBoundingClientRect().top + scrollY + above - index * tab + 1,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <div className="deck" ref={deck} style={{ "--count": works.length } as CSSProperties}>
      {works.map((work, i) => (
        <article
          key={work.video}
          className={`deck-card deck-${work.video}`}
          style={{ "--i": i } as CSSProperties}
          data-current={current === i}
        >
          <h3>
            <button type="button" onClick={() => pick(i)}>
              <span>{work.name}</span>
              <ArrowUpRight aria-hidden="true" />
            </button>
          </h3>
          <div className="deck-media">
            {work.style === "phone" &&
              work.shots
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
                ))}
            <Film
              work={work}
              lang={lang}
              preview={current === i}
              select={() => setCurrent(i)}
              onScreen={busy}
              open={() => open(work.video)}
            />
            <DotReveal />
          </div>
          <div className="deck-notes">
            <p>{work.text}</p>
            {work.video === "informatica" && <DownloadLink url={work.url} lang={lang} />}
            <BebrasResults video={work.video} lang={lang} compact />
            <ProjectStack items={work.tech} lang={lang} />
          </div>
        </article>
      ))}
    </div>
  );
}
