import FlowerMark from "./FlowerMark";

type Props = { title: string; items: readonly string[] };

export default function WorkShowcase({ title, items }: Props) {
  const line = items.map((item) => (
    <span key={item}>
      {item}
      <FlowerMark size={32} />
    </span>
  ));
  return (
    <section className="js-work statement" aria-label={title}>
      <div className="statement-track">
        <div>{line}</div>
        <div aria-hidden="true">{line}</div>
      </div>
    </section>
  );
}
