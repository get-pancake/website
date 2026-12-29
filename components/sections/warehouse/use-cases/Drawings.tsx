import { PERSON } from "../person";
import { CompanyMark } from "../Source";

/**
 * The flat drawings of the use case pages: what one sentence says, as one thing to look at. Each of them stands
 * beside its words, so none is read out.
 */

/** in one colour, in a square of 48 */
const PHONE = "M13 5l6 1.5 2.5 9-5 4c2 5 6 9 11 11l4-5 9 2.5 1.5 6c0 5-3.5 8.5-8.5 8C18 40 8 30 5 14.5 4.5 9 8 5 13 5z";
const SITE = "M9 7h30a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4zM10 18v18h28V18z";
export const Sign = ({ shape, className }: { shape: string; className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">
    <path d={shape} />
  </svg>
);

/** what starts a job */
export type Picture =
  | /** a page of your website, and how many times they read it */ { draw: "page"; times: number }
  | /** somebody who joins a company (`after`), by their role. `before`: the one they come from, where they had your
     product */
    { draw: "moves"; before?: string; who: string; after: string }
  | /** somebody you talked to `before`, who is back `now` */ { draw: "back"; before: string; who: string; now: string }
  | /** who you know there, and the place nobody has */ { draw: "roles"; know: readonly string[]; miss: string }
  | /** the day of the week, from 0 */ { draw: "week"; day: number }
  | /** a line, and where it goes */ { draw: "falls" | "grows"; to: string }
  | /** the days out of 30 that somebody was there */ { draw: "days"; days: number };

export function Drawing({ of }: { of: Picture }) {
  switch (of.draw) {
    case "page":
      return (
        <span className="uc-page" aria-hidden="true">
          <svg viewBox="0 0 120 84" focusable="false">
            <rect x="2" y="2" width="116" height="80" rx="10" fill="var(--lp-ink-0)" stroke="var(--lp-text)" strokeWidth="3" />
            <path d="M2 17.5h116" stroke="var(--lp-text)" strokeWidth="3" />
            {["$", "$$", "$$$"].map((price, i) => (
              <g key={price} transform={`translate(${9.5 + i * 35.5} 25)`}>
                <rect width="30" height="49" rx="5" fill={i === 1 ? "var(--lp-green-20)" : "var(--lp-green-10)"} />
                <text x="15" y="31" textAnchor="middle">
                  {price}
                </text>
              </g>
            ))}
          </svg>
          <b>×{of.times}</b>
        </span>
      );
    case "moves":
      return (
        <span className="uc-moves" aria-hidden="true">
          {of.before ? (
            <>
              <i>
                <CompanyMark name={of.before} />
                <small>Your user at {of.before}</small>
              </i>
              <Arrow />
            </>
          ) : null}
          <span>
            <Sign shape={PERSON} />
            <small>{of.who}</small>
          </span>
          <Arrow />
          <i>
            <CompanyMark name={of.after} />
            <small>Joins {of.after}</small>
          </i>
        </span>
      );
    case "back":
      return (
        <span className="uc-moves" aria-hidden="true">
          <i>
            <Sign shape={PHONE} className="hs-co" />
            <small>{of.before}</small>
          </i>
          <Arrow />
          <span>
            <Sign shape={PERSON} />
            <small>{of.who}</small>
          </span>
          <Arrow />
          <i>
            <Sign shape={SITE} className="hs-co" />
            <small>{of.now}</small>
          </i>
        </span>
      );
    case "roles":
      return (
        <span className="uc-seats">
          {of.know.map((role) => (
            <span key={role}>
              <i aria-hidden="true">
                <Sign shape={PERSON} />
              </i>
              {role}
            </span>
          ))}
          <span data-empty="">
            <i aria-hidden="true">?</i>
            {of.miss}
          </span>
        </span>
      );
    case "week":
      return (
        <span className="uc-week" aria-hidden="true">
          {"MTWTF".split("").map((day, i) => (
            <i key={i} data-on={i === of.day ? "" : undefined}>
              {i === of.day ? <Sign shape={PHONE} /> : null}
              {day}
            </i>
          ))}
        </span>
      );
    case "falls":
    case "grows": {
      const falls = of.draw === "falls";
      return (
        <span className="uc-line" data-to={of.draw} aria-hidden="true">
          <svg viewBox="0 0 240 110" focusable="false">
            <path d={falls ? "M6 22C46 8 62 34 100 24S140 14 150 20" : "M6 96C40 84 62 104 96 92S132 84 146 84"} />
            <path d={falls ? "M150 20C172 32 190 82 228 96" : "M146 84C176 76 196 40 228 14"} />
            <path d={falls ? "M228 96h.01" : "M228 14h.01"} />
          </svg>
          <b>{of.to}</b>
        </span>
      );
    }
    case "days":
      return (
        <span className="uc-days" aria-hidden="true">
          <b>{of.days} of 30 days</b>
          {Array.from({ length: 30 }, (_, day) => (
            <i key={day} data-off={[8, 15, 22].slice(0, 30 - of.days).includes(day) ? "" : undefined} />
          ))}
        </span>
      );
  }
}

export const Arrow = () => (
  <svg className="uc-arrow" viewBox="0 0 28 24" aria-hidden="true" focusable="false">
    <path d="M3 12h20M15 4l8 8-8 8" />
  </svg>
);

/** Everyone you have, as a field of dots, a hundred when there are more, and as many of them lit as were found.
 *  `people`: a person is round, a company is a tile */
export function Crowd({ of, lit, people }: { of: number; lit: number; people?: boolean }) {
  const all = Math.min(of, 100);
  // 37 steps at a time go through the whole field and never come back to the same place before the end
  const found = new Set(Array.from({ length: lit }, (_, k) => (3 + k * 37) % all));
  return (
    <svg className="uc-crowd" viewBox={`-1 -1 ${20 * 16 - 4} ${Math.ceil(all / 20) * 16 - 4}`} aria-hidden="true" focusable="false">
      {Array.from({ length: all }, (_, i) => (
        <rect key={i} x={(i % 20) * 16} y={Math.floor(i / 20) * 16} width="10" height="10" rx={people ? 5 : 2.8} data-lit={found.has(i) ? "" : undefined} />
      ))}
    </svg>
  );
}

/** the warehouse, as a sign: its floors, one over the other */
export const Stack = () => (
  <svg className="uc-stack" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {[15.2, 12, 8.8].map((top, i) => (
      <path key={top} d={`M12 ${top - 4.6}l9 4.6-9 4.6-9-4.6z`} data-floor={i} />
    ))}
  </svg>
);

/** somebody by their role, and their company */
export const Whom = ({ name, who }: { name: string; who: string }) => (
  <span className="uc-whom">
    <CompanyMark name={who} />
    <b>{name}</b>
    <span>{who}</span>
  </span>
);

/** `[words|tool]`: what the warehouse knows, and the tool that knows it */
export const marked = (text: string) =>
  text.split(/[[\]]/).map((one, i) => {
    if (i % 2 === 0) return one;
    const [words] = one.split("|");
    // "7 people" stays on one line
    return <mark key={words}>{words.replace(/^(\S{1,2}) /, "$1\u00a0")}</mark>;
  });
