import { ArrowDownRight } from "lucide-react";
import CatModel from "./CatModel";
import HalftoneField from "./HalftoneField";
import Orbit from "./Orbit";
import PixelWord from "./PixelWord";

type Props = { name: string; bio: string; projects: string };

export default function HeroSection({ name, bio, projects }: Props) {
  const [first, ...rest] = name.split(" ");
  const last = rest.pop();
  return (
    // On phones the cover stays pinned while the projects slide over it, so the
    // anchor lives on the wrapper: a sticky element has no fixed position to jump to.
    <div className="opening" id="inicio">
      <section className="js-hero cover">
        <HalftoneField className="cover-field" variant="disc" />
        <h1 aria-label={name}>
          <span>{first}</span> <span>{rest.join(" ")}</span>{" "}
          <span>
            <PixelWord>{last ?? ""}</PixelWord>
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
    </div>
  );
}
