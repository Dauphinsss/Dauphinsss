import { ArrowUpRight, Download, Mail, MessageCircle } from "lucide-react";
import type { CSSProperties } from "react";
import { SiLinkedin } from "react-icons/si";
import HalftoneField from "./HalftoneField";
import PixelWord from "./PixelWord";

type Props = {
  title: string;
  labels: {
    email: string;
    whatsapp: string;
    cv: string;
  };
  email: string;
  whatsapp: string;
  linkedin: string;
  /** Empty means no CV is published yet, so the button is skipped entirely. */
  cv: string;
};

// Width of each part of the title in em, to fill the column on phones.
const widths: Record<string, number> = {
  Construyamos: 6.3,
  algo: 2.02,
  "Let's build": 4.55,
  something: 4.64,
};
const fit = (text: string) => ({ "--fit": widths[text] }) as CSSProperties;

const ACTION =
  "js-cta-action group inline-flex items-center gap-2 border border-[var(--border)] px-5 py-3 [font-family:var(--font-mono)] text-[0.86rem] transition duration-300 hover:-translate-y-px";

export default function ContactCTA({ title, labels, email, whatsapp, linkedin, cv }: Props) {
  const cut = title.lastIndexOf(" ");
  const lead = title.slice(0, cut);
  const word = title.slice(cut + 1);
  return (
    <section
      id="contacto"
      className="js-cta relative mt-10 overflow-hidden border border-[var(--border)] bg-[var(--card)] px-8 py-10 max-[768px]:px-5 max-[768px]:py-8"
    >
      <HalftoneField className="cta-field" variant="tide" />
      <div className="cta-body relative z-[2]">
        <h2>
          <span className="cta-lead" style={fit(lead)}>
            {lead}
          </span>{" "}
          <PixelWord from={2} style={fit(word)}>
            {word}
          </PixelWord>
        </h2>
        <div className="cta-actions mt-7 flex flex-wrap gap-3">
          <a
            href={`mailto:${email}`}
            className={`${ACTION} border-[var(--fg)] bg-[var(--fg)] text-[color:var(--bg)]`}
          >
            <Mail size={16} strokeWidth={1.8} />
            <span>{labels.email}</span>
            <ArrowUpRight
              size={15}
              strokeWidth={1.8}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>

          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className={`${ACTION} bg-[var(--bg)] text-[color:var(--fg)] hover:bg-[var(--fg)] hover:text-[color:var(--bg)]`}
          >
            <MessageCircle size={16} strokeWidth={1.8} />
            <span>{labels.whatsapp}</span>
          </a>

          {cv ? (
            <a
              href={cv}
              download
              className={`${ACTION} bg-[var(--bg)] text-[color:var(--fg)] hover:bg-[var(--fg)] hover:text-[color:var(--bg)]`}
            >
              <Download size={16} strokeWidth={1.8} />
              <span>{labels.cv}</span>
            </a>
          ) : null}

          <a
            href={linkedin}
            target="_blank"
            rel="noreferrer"
            className={`${ACTION} bg-[var(--bg)] text-[color:var(--fg)] hover:bg-[var(--fg)] hover:text-[color:var(--bg)]`}
          >
            <SiLinkedin size={16} aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </section>
  );
}
