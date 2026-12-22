import { vxNoWidow } from "@/components/sections/verticals/vx-text";

/**
 * The one section-head pattern of the /for template (spec §1.3): the hero's own split: headline
 * left, lede in the hero-lede column (368px) right, bottoms aligned. Every H2 and lede starts at
 * --vx-edge, the hero H1's left edge at each width. No label and no line over the title
 * (2026-12-21): the space over a section separates it, as on the homepage and the use case pages.
 *
 * `as="h1"` is the hub's head (the H1 at H2 scale, §3).
 */
export function VxHead({ id, title, lede, as: Tag = "h2" }: { id: string; title: string; lede?: string; as?: "h1" | "h2" }) {
  return (
    <div className={`vx-head${lede ? "" : " vx-head--solo"}`}>
      <Tag id={id} className="vx-h2 lp-display">
        {title}
      </Tag>
      {lede ? <p className="vx-lede">{vxNoWidow(lede)}</p> : null}
    </div>
  );
}
