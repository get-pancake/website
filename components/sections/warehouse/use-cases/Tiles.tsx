import { hrefOf, markOf, USE_CASES_PATH, type UseCasePage } from "./data";

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
    <path d="M2 7h10M8 3l4 4-4 4" />
  </svg>
);

/** use cases side by side, each with its 3D mark; `all` adds the way to the page that lists them */
export function Tiles({ pages, all }: { pages: readonly UseCasePage[]; all?: boolean }) {
  return (
    <ul className="uc-tiles">
      {pages.map((page) => (
        <li key={page.slug}>
          <a className="uc-tile" href={hrefOf(page)} data-group={page.group}>
            <span className="uc-tile__art">
              {/* eslint-disable-next-line @next/next/no-img-element -- a small still */}
              <img src={markOf(page)} alt="" width={160} height={160} loading="lazy" decoding="async" />
            </span>
            <b>{page.name}</b>
            <span>{page.title}</span>
          </a>
        </li>
      ))}
      {all ? (
        <li>
          <a className="uc-tile uc-tile--all" href={USE_CASES_PATH}>
            All use cases
            <Arrow />
          </a>
        </li>
      ) : null}
    </ul>
  );
}
