import { SAME_QUESTION, type Way } from "@/components/sections/compare/one-warehouse";
import { PERSON } from "@/components/sections/warehouse/person";
import { SourceMark } from "@/components/sections/warehouse/Source";
import "./one-warehouse.css";

/**
 * The same question asked by two people, once with one connector per tool and once with Pancake
 * (one-warehouse.ts). For a page of the kit on the homepage's grid (.lp-vx .lp-wide: warehouse/rows.css).
 * `ai` is the assistant the page is about. Server, no JS.
 */
export function OneWarehouse({ ai }: { ai: string }) {
  const { asks, question, apart, together, note } = SAME_QUESTION;
  return (
    <figure className="ow">
      <div className="ow-panel">
        <p className="ow-ask">
          <span>{asks}</span>
          <q>{question}</q>
        </p>
        <div className="ow-sides">
          <Side way={apart} ai={ai} />
          <Side way={together} ai={ai} warehouse={together.reads} />
        </div>
      </div>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

/* eslint-disable @next/next/no-img-element -- small pieces of the site's scenes, at their own size */
function Side({ way: { title, runs, result }, ai, warehouse }: { way: Way; ai: string; warehouse?: string }) {
  return (
    <div className="ow-side" data-warehouse={warehouse ? "" : undefined}>
      <h3 className="lp-display">{title(ai)}</h3>
      <ul>
        {runs.map(({ who, face, reads, answer }) => (
          <li key={who}>
            <span className="ow-who">
              <svg viewBox="0 0 44 44" aria-hidden="true" focusable="false">
                <circle cx="22" cy="22" r="18" fill={`var(--lp-${face}-20)`} />
                <path d={PERSON} transform="translate(12.4 12) scale(0.4)" fill="var(--lp-text)" />
              </svg>
              {who}
            </span>
            <span className="ow-route">
              {warehouse ? (
                <span className="ow-one">
                  <img src="/lp-scheme/piece/bigger-plans.webp" alt="" width={28} height={28} loading="lazy" />
                  {warehouse}
                </span>
              ) : (
                reads.map((from) => <SourceMark key={from} from={from} />)
              )}
            </span>
            <strong className="ow-answer">{answer}</strong>
          </li>
        ))}
      </ul>
      <p className="ow-result">{result}</p>
    </div>
  );
}
