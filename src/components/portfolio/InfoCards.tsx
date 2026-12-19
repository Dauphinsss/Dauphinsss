import { profile } from "../../data/portfolioContent";
import SocialLinks from "./SocialLinks";

type Props = {
  aboutTitle: string;
  aboutText: string;
  linksTitle: string;
  labels: {
    github: string;
    youtube: string;
    email: string;
    whatsapp: string;
  };
};

export default function InfoCards({ aboutTitle, aboutText, linksTitle, labels }: Props) {
  return (
    <section className="js-cards grid grid-cols-2 max-[740px]:grid-cols-1">
      <article className="card group relative overflow-hidden border border-[var(--border)] bg-[var(--card)] p-[1.1rem]">
        <h2 className="js-scramble mb-3.5 text-[0.95rem] [font-family:var(--font-mono)] tracking-[0.03em] uppercase">
          {aboutTitle}
        </h2>
        <p className="leading-[1.55] text-[color:var(--muted)]">{aboutText}</p>
      </article>

      <article className="card group relative overflow-hidden border border-[var(--border)] bg-[var(--card)] p-[1.1rem]">
        <h2 className="js-scramble mb-3.5 text-[0.95rem] [font-family:var(--font-mono)] tracking-[0.03em] uppercase">
          {linksTitle}
        </h2>
        <SocialLinks
          labels={labels}
          urls={{
            github: profile.github,
            youtube: profile.youtube,
            email: profile.email,
            whatsapp: profile.whatsapp,
          }}
        />
      </article>
    </section>
  );
}
