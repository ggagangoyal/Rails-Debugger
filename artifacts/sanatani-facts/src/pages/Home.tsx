import FactCard from "@/components/FactCard";
import { facts } from "@/data/facts";

export default function Home() {
  return (
    <div>
      <section aria-labelledby="intro-title" className="prose">
        <h2 id="intro-title">Welcome — जय श्री राम</h2>
        <p>
          This is a proud Sanatani space. We celebrate the wisdom of the Vedas, Itihasas,
          and Shastras with reverence — and we also engage with science honestly. Below are
          curated facts and stories with clear citations. Where parallels are interpretive
          or inspired, that is stated transparently.
        </p>
      </section>
      <section aria-labelledby="facts-title" style={{ marginTop: "1rem" }}>
        <h2 id="facts-title">Explore Facts & Stories</h2>
        <div className="grid" role="list">
          {facts.map((f) => (
            <div role="listitem" key={f.slug}>
              <FactCard fact={f} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
