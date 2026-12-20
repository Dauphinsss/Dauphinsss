import { useEffect, useRef, useState } from "react";

const SONG_SRC = "/Home (Extended Version) - Undertale.mp3";
const AUTHOR_URL = "https://www.youtube.com/@SiIvaGunner";

export default function MusicWidget({ lang }: { lang: "es" | "en" }) {
  const es = lang === "es";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(SONG_SRC);
    audioRef.current = audio;

    audio.volume = 0.25;
    audio.loop = true;
    audio.muted = false;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    const attemptAutoplay = async () => {
      try {
        await audio.play();
      } catch {
        // Fallback for browsers that block autoplay with sound.
        audio.muted = true;
        setIsMuted(true);
        try {
          await audio.play();
        } catch {
          setIsPlaying(false);
        }
      }
    };

    void attemptAutoplay();

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const toggleMute = async () => {
    const audio = audioRef.current;
    if (!audio) return;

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
