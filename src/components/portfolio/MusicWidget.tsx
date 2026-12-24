import { useEffect, useRef, useState } from "react";

const SONG_SRC = "/Home (Extended Version) - Undertale.mp3";
const AUTHOR_URL = "https://www.youtube.com/@SiIvaGunner";

export default function MusicWidget({ lang }: { lang: "es" | "en" }) {
  const es = lang === "es";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  // The song weighs 1.5 MB, so it is only requested when somebody asks for it.
  const load = () => {
    const audio = new Audio(SONG_SRC);
    audio.volume = 0.25;
    audio.loop = true;
    audio.addEventListener("play", () => setIsPlaying(true));
    audio.addEventListener("pause", () => setIsPlaying(false));
    audioRef.current = audio;
    return audio;
  };

  const toggleMute = async () => {
    const audio = audioRef.current ?? load();

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        return;
      }
    }

    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    setIsExpanded(true);
  };

  return (
    <div className="mast-audio">
      <div className="music-credits" hidden={!isExpanded}>
        <div className="flex items-start gap-2">
          <img
            src="/silvagunner.png"
            alt="SiIvaGunner avatar"
            className="h-9 w-9 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="[font-family:var(--font-mono)] text-[0.65rem] tracking-[0.08em] text-[color:var(--muted)] uppercase">
              {es ? "Sonando ahora" : "Now Playing"}
            </p>
            <div className="song-marquee [font-family:var(--font-body)] text-xs leading-tight">
              <div className="song-marquee-track">
                <span>Home (Extended Version) - Undertale</span>
                <span aria-hidden="true">Home (Extended Version) - Undertale</span>
              </div>
            </div>
            <a
              href={AUTHOR_URL}
              target="_blank"
              rel="noreferrer"
              className="[font-family:var(--font-mono)] text-[0.68rem] text-[color:var(--muted)] transition hover:text-[color:var(--fg)]"
            >
              @SilvaGunner
            </a>
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            className="ml-1 cursor-pointer border border-[var(--border)] px-1.5 py-0.5 [font-family:var(--font-mono)] text-[0.62rem] text-[color:var(--muted)] transition hover:text-[color:var(--fg)]"
            aria-label={es ? "Cerrar créditos" : "Close music credits"}
          >
            X
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          void toggleMute();
        }}
        className="js-control"
        aria-label={
          es
            ? isMuted
              ? "Activar música"
              : "Silenciar música"
            : isMuted
              ? "Unmute background music"
              : "Mute background music"
        }
        title={es ? (isMuted ? "Activar música" : "Silenciar música") : isMuted ? "Unmute" : "Mute"}
      >
        <span className="flex items-end gap-[2px]">
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={`music-bar h-2 w-[3px] bg-[var(--fg)] ${
                isPlaying && !isMuted ? "opacity-100" : "opacity-35"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            />
          ))}
        </span>
      </button>
    </div>
  );
}
