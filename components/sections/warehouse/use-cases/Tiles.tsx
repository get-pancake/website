import { jobOf } from "../use-cases";
import { hrefOf, type UseCasePage } from "./data";

/** use cases side by side, each on the scene its page opens on */
export function Tiles({ pages }: { pages: readonly UseCasePage[] }) {
  return (
    <ul className="uc-tiles">
      {pages.map((page) => {
        const { id, title } = jobOf(page.slug);
        return (
          <li key={page.slug}>
            <a className="uc-tile" href={hrefOf(page)} data-group={page.group}>
              <span className="uc-tile__art">
                {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size from the scene */}
                <img src={`/lp-scheme/still/${id}-1280.webp`} alt="" width={1280} height={919} loading="lazy" decoding="async" />
              </span>
              <b>{page.name}</b>
              <span>{title}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
