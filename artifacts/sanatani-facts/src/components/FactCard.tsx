import { Link } from "wouter";
import type { Fact } from "@/data/facts";

export default function FactCard({ fact }: { fact: Fact }) {
  return (
    <article className="card" aria-labelledby={`${fact.slug}-title`}>
      <h3 id={`${fact.slug}-title`}>{fact.title}</h3>
      <p>{fact.summary}</p>
      {fact.tags?.length ? (
        <div className="tags" aria-label="Tags">
          {fact.tags.map((t) => (
            <span className="tag" key={t}>{t}</span>
          ))}
        </div>
      ) : null}
      <Link className="button" href={`/facts/${fact.slug}`} aria-label={`Read: ${fact.title}`}>
        Read
      </Link>
    </article>
  );
}
