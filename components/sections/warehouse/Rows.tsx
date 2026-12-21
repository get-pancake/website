import type { ReactNode } from "react";

import { vxNoWidow } from "@/components/sections/verticals/vx-text";

import { Played } from "./why/Played";
import "./why.css";
import "./rows.css";

/**
 * The blocks of the pages around the warehouse (/compare, /claude, /chatgpt, /codex): one idea each, as a
 * title, one sentence, one link at most and a picture larger than the words. What needs more words goes
 * into a closed question, or into what the assistants read (public/guides/claude.md, public/llms.txt).
 * The page is `.lp-vx .lp-wide`: the kit's page on the homepage's grid, without a label over the titles.
 */
export type Row = {
  id: string;
  title: string;
  line: string;
  link?: { href: string; label: string };
  /** one of the pictures of the clouds (why/Pictures.tsx), or the kitchen without Pancake */
  picture: "truth" | "story" | "builds" | "dots" | "agents" | "kitchen";
  ground: "blue" | "pink" | "yellow";
};

/** the title of a block, in the middle, and one sentence under it */
export function BlockHead({ id, title, line }: { id: string; title: string; line?: string }) {
  return (
    <div className="rw-head">
      <h2 id={id} className="lp-title-section">
        {title}
      </h2>
      {line ? <p>{vxNoWidow(line)}</p> : null}
    </div>
  );
}

export function More({ href, label }: { href: string; label: string }) {
  return (
    <p className="rw-more">
      <a className="lp-textlink" href={href}>
        {label}
        <span aria-hidden="true"> →</span>
      </a>
    </p>
  );
}

/** the words on one side, the picture on the other, then the other way round */
export function Rows({ rows }: { rows: readonly Row[] }) {
  return (
    <div className="rw">
      {rows.map(({ id, title, line, link, picture, ground }) => (
        <section key={id} className="rw-row" aria-labelledby={id}>
          <div className="rw-text">
            <h2 id={id} className="lp-title-section">
              {title}
            </h2>
            <p>{vxNoWidow(line)}</p>
            {link ? <More {...link} /> : null}
          </div>
          <div className="rw-pic" data-ground={ground}>
            {picture === "kitchen" ? <Kitchen /> : <Played id={picture} />}
          </div>
        </section>
      ))}
    </div>
  );
}

function Kitchen(): ReactNode {
  // eslint-disable-next-line @next/next/no-img-element -- the poster of the homepage's kitchen, with the tags of its phone size
  return <img src="/lp/kitchen/without-pancakes-phone.webp" alt="A kitchen that went wrong: a sync is stuck at 18%, the pancakes burn, and the order is two weeks late." width={1170} height={546} loading="lazy" decoding="async" />;
}
