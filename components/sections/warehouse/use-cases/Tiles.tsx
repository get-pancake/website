import { jobOf } from "../use-cases";
import { hrefOf, type UseCasePage } from "./data";

/** use cases side by side: the scene each page opens on, its title and what the agent does. `short`: by their title alone */
export function Tiles({ pages, short }: { pages: readonly UseCasePage[]; short?: boolean }) {
  return (
    <ul className="uc-tiles">
      {pages.map((page, n) => {
        const { id, title, line } = jobOf(page.slug);
        const still = `/lp-scheme/still/${id}`;
        const wide = pages.length === 4 && n === 0 ? 720 : 420; // the first of four has a line of its own (pages.css)
        return (
          <li key={page.slug}>
            <a className="uc-tile" href={hrefOf(page)}>
              <span className="uc-tile__art">
                {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size from the scene */}
                <img src={`${still}-1280.webp`} srcSet={`${still}-480.webp 480w, ${still}-1280.webp 1280w`} sizes={`(max-width: 660px) 135px, ${wide}px`} alt="" width={1280} height={919} loading="lazy" decoding="async" />
              </span>
              <b>{title}</b>
              {short ? null : <span>{line}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
