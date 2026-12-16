/* eslint-disable @next/next/no-img-element -- small stills, drawn at twice their size on the page */

/**
 * The use cases in the menus: the panel of the bar's "Use cases", and the same pages in the phone's
 * sheet. Each page has its small 3D mark, its name and one short line; they are grouped by the way a
 * company sells. The page that lists them all closes both, and the bar's panel ends on one picture.
 */
export type UseCaseMenu = {
  /** the page that lists them all */
  href: string;
  groups: readonly { name: string; pages: readonly { label: string; line: string; href: string; art: string }[] }[];
  /** the picture at the end of the panel */
  card: { title: string; line: string; href: string; art: string };
};

const ALL = "All use cases";
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
    <path d="M2 7h10M8 3l4 4-4 4" />
  </svg>
);
const headOf = (name: string, where: string) => `lp-nav-uc-${where}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** the bar's panel */
export function LpNavUseCases({ menu: { href, groups, card } }: { menu: UseCaseMenu }) {
  return (
    <>
      <div className="lp-nav-uc__cols">
        {groups.map(({ name, pages }) => (
          <div key={name} className="lp-nav-uc__col" role="group" aria-labelledby={headOf(name, "bar")}>
            <p className="lp-nav-uc__head" id={headOf(name, "bar")}>
              {name}
            </p>
            <ul>
              {pages.map((page) => (
                <li key={page.href}>
                  <a href={page.href}>
                    <img src={page.art} alt="" width={44} height={44} loading="lazy" decoding="async" />
                    <span>
                      <b>{page.label}</b>
                      <span className="lp-nav-uc__line">{page.line}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a className="lp-nav-uc__more" href={href}>
          {ALL}
          <Arrow />
        </a>
      </div>
      <a className="lp-nav-uc__pic" href={card.href}>
        <img src={card.art} alt="" width={1280} height={800} loading="lazy" decoding="async" />
        <b>{card.title}</b>
        <span className="lp-nav-uc__line">{card.line}</span>
      </a>
    </>
  );
}

/** the phone's sheet, under its "Use cases" row */
export function LpNavUseCasesRows({ menu: { href, groups }, onPick }: { menu: UseCaseMenu; onPick: () => void }) {
  return (
    <div className="lp-nav-menu-uc">
      {groups.map(({ name, pages }) => (
        <div key={name} role="group" aria-labelledby={headOf(name, "sheet")}>
          <p className="lp-nav-uc__head" id={headOf(name, "sheet")}>
            {name}
          </p>
          <ul>
            {pages.map((page) => (
              <li key={page.href}>
                <a href={page.href} onClick={onPick}>
                  <img src={page.art} alt="" width={32} height={32} loading="lazy" decoding="async" />
                  {page.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <a className="lp-nav-uc__more" href={href} onClick={onPick}>
        {ALL}
        <Arrow />
      </a>
    </div>
  );
}
