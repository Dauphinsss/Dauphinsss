import { ArrowDownRight } from "lucide-react";
import CatModel from "./CatModel";
import Orbit from "./Orbit";

type Props = { name: string; bio: string; projects: string };

export default function HeroSection({ name, bio, projects }: Props) {
  const [first, ...rest] = name.split(" ");
  const last = rest.pop();
  return (
    <section className="js-hero cover" id="inicio">
      <h1 aria-label={name}>
        <span>{first}</span> <span>{rest.join(" ")}</span>{" "}
        <span>
          <span className="pixel-word">{last}</span>
        </span>
      </h1>
      <div className="cover-art">
        <Orbit />
        <CatModel className="art-object" />
      </div>
      <p className="js-bio">{bio}</p>
      <a className="cover-link" href="#proyectos">
        <ArrowDownRight aria-hidden="true" />
        {projects}
      </a>
    </section>
  );
}
