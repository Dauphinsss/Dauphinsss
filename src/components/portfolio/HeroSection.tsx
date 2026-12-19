import { ArrowDownRight } from "lucide-react";
import CatModel from "./CatModel";
import FlowerMark from "./FlowerMark";

type Props = { name: string; bio: string; projects: string };

export default function HeroSection({ name, bio, projects }: Props) {
  const [first, ...rest] = name.split(" ");
  const last = rest.pop();
  return (
    <section className="js-hero cover" id="inicio">
      <h1 aria-label={name}>
        <span>
          {first}
          <FlowerMark className="cover-mark" />
        </span>{" "}
        <span>{rest.join(" ")}</span> <em>{last}</em>
      </h1>
      <div className="cover-art">
        <div className="cover-orbit" aria-hidden="true" />
        <CatModel className="js-cat" />
      </div>
      <p className="js-bio">{bio}</p>
      <a className="cover-link" href="#proyectos">
        <ArrowDownRight aria-hidden="true" />
        {projects}
      </a>
    </section>
  );
}
