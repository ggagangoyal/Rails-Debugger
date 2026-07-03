import { useRoute } from "wouter";
import { facts } from "@/data/facts";

export default function FactDetail() {
  const [match, params] = useRoute("/facts/:slug");
  const slug = params?.slug ?? "";
  const fact = facts.find((f) => f.slug === slug);

  if (!match || !fact) {
    return (
      <div>
        <h2>Fact not found</h2>
        <p>
          We couldn't find that entry. <a href="/">Go back to the list</a>.
        </p>
      </div>
    );
  }

  const sections = fact.body.split(/\n\n+/g);

  return (
    <article className="prose" aria-labelledby="fact-title">
      <h1 id="fact-title">{fact.title}</h1>
      <p style={{ color: "var(--muted)", marginTop: "-0.25rem" }}>
        With reverence for our scriptures and commitment to honest citations.
      </p>

      <section aria-labelledby="scripture-refs">
        <h2 id="scripture-refs">Scripture references</h2>
        <ul>
          {fact.scriptureRefs.map((r, idx) => (
            <li key={idx}><strong>{r.source}:</strong> {r.text}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="scientific-refs">
        <h2 id="scientific-refs">Scientific and scholarly references</h2>
        <ul>
          {fact.scientificRefs.map((r, idx) => (
            <li key={idx}>
              <span>{r.title}</span>
              {r.author ? <> — <em>{r.author}</em></> : null}
              {r.year ? <> ({r.year})</> : null}
              {r.link ? (
                <> — <a href={r.link} target="_blank" rel="noreferrer">link</a></>
              ) : null}
              {r.note ? <> — {r.note}</> : null}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="main-body">
        <h2 id="main-body">Narrative</h2>
        {sections.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      {fact.videoOutline?.length ? (
        <section aria-labelledby="outline">
          <h2 id="outline">Video outline</h2>
          <ul>
            {fact.videoOutline.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <p>
        <a className="button" href="/">Back to all facts</a>
      </p>
    </article>
  );
}
