/**
 * The vision homepage's pictures (2026-11-09): each one is a real table, as a database tool shows
 * it. A name bar, typed columns, row numbers, a full grid, NULL where nothing is known, a count
 * under it. The founder, on the first pictures: "quand on construit des tables, des viz de db,
 * prends vraiment des tableaux … faut que ça fasse sérieux, genre de la vraie db".
 *
 * The table's look follows real ones (Mobbin): Glide's data grid (typed column heads, every line
 * of the grid drawn), Retool's table (flat tags, a count under the rows), Airtable's "sources
 * into one table" (two tables joined into a third).
 * A data provider is named only if the product uses it, with its own mark, unmodified.
 *
 * Rules kept: no person and no real company is named. A row is an id, and what its columns say.
 * The providers' count is written exactly as the founder gave it (lp-vision-data.ts). Read by scripts/homepage-lint.mjs (FILES); drawn by
 * LpVisionDb.tsx.
 */

export type DbCellObj = {
  v: string;
  /** how the value is drawn: a flat tag (one value of a few), a reference to another row, a live
   *  state, a ticked or an empty box */
  as?: "tag" | "ref" | "live" | "check" | "uncheck";
  /** the cell the picture points at */
  hit?: true;
  /** a value that no longer holds, struck out */
  cut?: true;
  /** a value that comes while the picture plays: NULL and the value share the cell (the hero's
   *  table). The key is the one the take knows the cell by (lp-vision-curtain-timeline.ts) */
  land?: string;
  /** such a value is NULL until the take lands it, and the value at rest */
  nil?: "take";
  /** the agent that works from this cell: its ring and its mark on the ring's corner, as a shared
   *  canvas shows a collaborator's selection (the hero's table: the cells Claude ran) */
  by?: string;
  /** a state the value takes once the agent has acted on it, printed after it (the hero's table) */
  state?: string;
  /** the agent has moved on from this cell: its ring and its mark are not on it at rest (the
   *  hero's table: they are on the last cell it ran) */
  idle?: true;
  /** a vendor's own mark before the value */
  logo?: string;
};
/** null is drawn as NULL */
export type DbCell = string | null | DbCellObj;

export type DbCol = {
  name: string;
  type?: string;
  /** width on a desktop, in px or as a share of the table ("7.4%"); a column without one takes
   *  what is left */
  w?: number | string;
  /** width on a tablet, when it differs: a share, or "auto" for the column that takes what is
   *  left there (the hero's table) */
  wm?: string;
  /** width in px on a phone, when it differs */
  wp?: number;
  /** numbers sit on the right */
  end?: true;
  /** where the column comes from, printed over its name (the hero's table) */
  src?: string;
  /** not shown on a phone, or on a tablet ("mid": the hero's table, which has no room there) */
  hide?: "phone" | "mid" | "phone mid";
  /** the hero's table. "play": the column a command adds while the picture plays (shut until
   *  then). "deal", "signal": columns a narrow window folds away when that one opens */
  join?: "deal" | "signal" | "play";
};

export type DbRow = {
  c: readonly DbCell[];
  /** hit: the row the picture points at · new: a row just added · cut: a row merged away ·
   *  sum: the line under the others */
  mark?: "hit" | "new" | "cut" | "sum";
  /** the name the take knows the row by (the hero's table) */
  key?: string;
  /** a row that is in the table before the commands and not in the view they end on (the hero's
   *  table): not shown at rest */
  out?: true;
  /** what the row-number cell prints instead of the number */
  n?: string;
};

export type DbTableData = {
  name: string;
  /** what the table sits under, printed before its name */
  path?: string;
  /** the right end of the bar: how many rows */
  meta?: string;
  numbered?: boolean;
  cols: readonly DbCol[];
  rows: readonly DbRow[];
  foot?: string;
  footEnd?: string;
};

const tag = (v: string, hit?: true): DbCellObj => ({ v, as: "tag", ...(hit ? { hit } : {}) });
const hit = (v: string): DbCellObj => ({ v, hit: true });

/* ── hero: Pancake's tables, alive, and Claude at work on them (the curtain, LpVisionCurtain.tsx) ── */

/** the tables of the data layer, each a tab of the window's bar. The signals' count is the one at
 *  the take's end: it starts 12 lower and ticks up as the batches land */
export const DB_HERO_TABS = [
  { name: "companies", rows: "4,812" },
  { name: "people", rows: "12,960" },
  { name: "signals", rows: "38,216" },
] as const;

const lost = tag("closed_lost");
const open = tag("open");
const won = tag("closed_won");
/** a value that lands while the take plays: NULL until then, the value at rest */
const lands = (key: string, v: string, more: Partial<DbCellObj> = {}): DbCellObj => ({ v, land: key, nil: "take", ...more });
/** a Play written and run while the take plays: NULL, then its name, then live (in one batch) */
const play = (row: string, v: string, more: Partial<DbCellObj> = {}): DbCellObj => ({ ...lands(`${row}-play`, v), state: "live", ...more });
type Rest = readonly [deal: DbCell, signal: DbCell, fit: DbCell, play: DbCell, contacts: string, touch: DbCell, reason: DbCell, source: string, region: string, created: string];
/** a row: the company, its industry, then what the visitor's data says of it (`contacts`: how
 *  many contacts their CRM has there) */
const row = (key: string, company: DbCell, industry: string, rest: Rest, more: Pick<DbRow, "mark" | "out"> = {}): DbRow => {
  const [deal, signal, fit, play, contacts, touch, reason, source, region, created] = rest;
  return { key, ...more, c: [company, signal, fit, play, industry, deal, contacts, touch, reason, tag(source), region, created] };
};
const out = { out: true } as const;
/** an account with no signal: the filter drops it (it fills the table when the camera pulls back) */
const quiet = (key: string, company: string, industry: string, fit: string, deal: DbCell, contacts: string, source: string, region: string, created: string) =>
  row(key, company, industry, [deal, null, fit, null, contacts, null, null, source, region, created], out);

/** The hero's companies table (2026-11-11, reworked 2026-11-12). The founder, on the takes before
 *  this one: "plus de dynamisme: filtrage, ajout de colonne, merge de rows", "un data model
 *  underneath mon Claude", "il faut qu'on retrouve un côté plus autonome et dynamique où la base vit
 *  seule", "je veux plus être sur quels accounts on veut work on", then "I don't want to see line
 *  by line actions, more bulk stuff, and the mono selection of cells makes think it's a gsheet",
 *  and on the window's side: "it switches from tables, scroll right, sometimes unzoom to show much
 *  more cells, not reproduce a human scrolling an excel".
 *  So everything that happens here happens IN BULK: a batch of signals lands on several accounts
 *  at once, the fit column is recomputed for all of them, the whole table re-sorts in one move,
 *  duplicates merge together, a column opens and fills at once, five Plays go live together. No
 *  cell is ever selected on its own. The window moves over the data like a camera
 *  (lp-vision-curtain-timeline.ts): it pulls back to show thousands of cells, pans right to the
 *  CRM's columns, and switches to the people and signals tables (DB_PEOPLE, DB_SIGNALS).
 *  THE COMPANIES are well-known ones, by name, the industry in its own column (founder,
 *  2026-11-12: "what does it mean to put categories in the name of companies? put hot companies
 *  instead"). None is a customer of Pancake (the logo strip's) and none a tool of its own field.
 *  What the table says of them is the visitor's own data in an example (their deal, their fit, a
 *  signal, the contacts their CRM has there), not a fact about them: no size, no figure, no date
 *  of theirs.
 *  THE ROWS, in the markup's order: first the sixteen accounts the take ends on, in their final
 *  order (their fit, falling); then the rows that are in the table while the take plays and not in
 *  the view it ends on (`out`, not shown at rest): three duplicates, and the accounts with no
 *  signal. DB_HERO_STORY gives the fit and the signal of every row that changes, moment by moment;
 *  the take sorts the rows from them.
 *  THE COLUMNS: a name and a type, as a database tool prints them, nothing over them (founder,
 *  2026-11-11: "évite les mots type fioriture"). `next_best_play` is shut until Claude runs the
 *  Plays (`join: "play"`). Its width is that of what it pushes out of sight (industry and crm_deal:
 *  224 px), so the card's edge falls on a column's line before and after: at rest the window
 *  shows the four columns of the story (company, signal, fit and the Play: 504 px, vision.css
 *  --vc-cols). The table is half as wide again as the card: what is pushed right stays in it, past
 *  the edge, for the camera to pan to. A narrow window (a tablet on its side, a phone: widths `wm`,
 *  shares of the card, and `wp`) has no room for all of them: there the deal's and the signal's
 *  columns fold away as the Plays' opens (vision.css). */
export const DB_HERO: DbTableData = {
  name: "companies",
  numbered: true,
  cols: [
    { name: "company", type: "text", w: 100, wm: "12.5%", wp: 90 },
    { name: "signal", type: "text", w: 112, wm: "15%", wp: 104, join: "signal" },
    { name: "fit", type: "int", w: 68, wm: "9%", wp: 42, end: true },
    { name: "next_best_play", type: "text", w: 224, wm: "28.5%", wp: 202, join: "play" },
    { name: "industry", type: "text", w: 120, wm: "13.5%", wp: 98 },
    { name: "crm_deal", type: "enum", w: 104, wm: "13.5%", wp: 98, join: "deal" },
    { name: "crm_contacts", type: "int", w: 132, wm: "13.8%", wp: 104, end: true },
    { name: "last_touch", type: "text", w: 132, wm: "13.8%", wp: 104 },
    { name: "lost_reason", type: "enum", w: 132, wm: "14.3%", wp: 100 },
    { name: "source", type: "enum", w: 104, wm: "11%", wp: 84 },
    { name: "region", type: "text", w: 88, wm: "10%", wp: 72 },
    { name: "created", type: "date" },
  ],
  rows: [
    // the accounts to work, ranked as the take ends. The first is the one it turns on: a lost
    // deal, no signal until its new VP Sales lands; at the end, the new VP Sales replies (the deal
    // is the CRM's: it stays as it was)
    row(
      "fi",
      hit("Ramp"),
      "Fintech",
      [lost, lands("fi-signal", "new VP Sales", { hit: true }), hit("96"), play("fi", "Reach back out", { hit: true }), "3", "replied", tag("timing"), "crm", "US", "2025-03-11"],
      { mark: "hit" },
    ),
    row("dv", "Linear", "Dev tools", [null, "new signup", "93", lands("dv-play", "Book a demo"), "0", "asked pricing", null, "website", "US", "2025-06-02"]),
    row("lg", "Supabase", "Database", [lost, "new funding", "92", null, "4", null, tag("timing"), "crm", "US", "2025-01-27"]),
    row("lo", "Mercury", "Fintech", [open, "hiring SDRs", "91", play("lo", "Event follow-up"), "3", "follow-up sent", null, "event", "US", "2024-11-19"]),
    row("ro", "Lovable", "AI", [null, lands("ro-signal", "new funding"), "89", play("ro", "Event follow-up"), "2", "follow-up sent", null, "event", "EU", "2025-10-03"]),
    row("ba", "Deel", "HR software", [open, lands("ba-signal", "hiring SDRs"), "88", play("ba", "Demo follow-up"), "4", "follow-up sent", null, "product", "US", "2025-10-20"]),
    row("pp", "Dust", "AI agents", [lost, "new CRO", "86", play("pp", "Pricing follow-up"), "3", "follow-up sent", tag("no budget"), "website", "US", "2025-08-14"]),
    row("rt", "Framer", "Design", [null, lands("rt-signal", "new CMO"), "84", null, "1", null, null, "crm", "EU", "2024-09-03"]),
    row("in", "Retool", "Internal tools", [open, "visits up", "81", null, "3", "demo request", null, "website", "US", "2025-04-22"]),
    row("hr", "Rippling", "HR software", [null, "headcount up", "77", null, "2", null, null, "crm", "US", "2025-02-08"]),
    row("se", "Vanta", "Security", [null, lands("se-signal", "headcount up"), "74", null, "1", "attended event", null, "event", "US", "2025-05-30"]),
    row("tr", "Brex", "Fintech", [lost, lands("tr-signal", "new CFO"), "71", null, "5", null, tag("no budget"), "crm", "US", "2024-12-12"]),
    row("ga", "Replit", "Dev tools", [open, "new funding", "68", null, "2", "asked pricing", null, "product", "US", "2025-07-01"]),
    row("bi", "Runway", "AI video", [null, "visits up", "61", null, "1", null, null, "crm", "US", "2025-03-25"]),
    row("ed", "Descript", "Media", [lost, "new CMO", "58", null, "3", null, tag("timing"), "crm", "US", "2024-10-16"]),
    row("te", "Pitch", "Productivity", [null, "visits up", "49", null, "0", "attended event", null, "event", "EU", "2025-07-23"]),
    // the same accounts, entered twice: merged into their rows
    row("in2", "Retool", "Internal tools", [open, "visits up", "81", null, "1", null, null, "crm", "US", "2025-04-29"], out),
    row("bi2", "Runway", "AI video", [null, "visits up", "61", null, "0", null, null, "website", "US", "2025-08-02"], out),
    row("te2", "Pitch", "Productivity", [null, "visits up", "49", null, "1", null, null, "crm", "EU", "2025-09-15"], out),
    // no signal: not in the accounts to work
    quiet("ht", "Notion", "Productivity", "97", won, "9", "crm", "US", "2024-08-21"),
    quiet("ec", "Cursor", "AI coding", "95", open, "2", "website", "US", "2025-09-12"),
    quiet("f1", "Airtable", "No-code", "94", null, "1", "crm", "US", "2024-06-30"),
    quiet("ad", "Perplexity", "AI search", "92", open, "3", "crm", "US", "2025-09-28"),
    quiet("cl", "Mistral", "AI", "90", won, "6", "crm", "EU", "2025-02-17"),
    quiet("f2", "Miro", "Collaboration", "87", lost, "4", "event", "EU", "2024-05-14"),
    quiet("f3", "Webflow", "Web", "83", null, "0", "website", "US", "2025-01-09"),
    quiet("f4", "Zapier", "Automation", "80", open, "2", "crm", "US", "2024-12-01"),
    quiet("f5", "Intercom", "Support", "76", null, "1", "crm", "US", "2024-07-22"),
    quiet("f6", "Mixpanel", "Analytics", "72", lost, "3", "event", "US", "2025-03-03"),
    quiet("f7", "Calendly", "Scheduling", "69", null, "0", "website", "US", "2024-10-28"),
    quiet("f8", "Typeform", "Forms", "66", null, "1", "crm", "EU", "2025-05-06"),
    quiet("f9", "Loom", "Video", "63", won, "5", "crm", "US", "2024-03-19"),
    quiet("me", "Hex", "Data", "55", lost, "2", "event", "US", "2025-06-18"),
    quiet("f10", "Grammarly", "Writing", "46", null, "0", "website", "US", "2024-02-12"),
  ],
};

/** What the take needs to know of DB_HERO's rows (their keys). It happens in four moments: before
 *  anything (0), after the first batch of signals (1), after three people changed jobs (2), after
 *  the second batch of signals (3). The table is ranked by fit all along: the take sorts the rows
 *  it shows by these fits at each moment (ties keep the markup's order).
 *  `rows`: the fit and the signal of every row that changes, at the four moments (NULL: none); the
 *  last are the cells' own. A row whose signal is NULL at first lands it (its cell is a `lands`
 *  one); another has it replaced.
 *  `pairs`: [the row that stays, its duplicate]. `runs`: the five accounts Claude runs the Plays
 *  on: the first gets its own Play; the four others are the follow-ups the visitor owes, each
 *  fitted to its last touch (an event, a demo, a pricing visit), sent in one HeyReach sequence.
 *  Their names fit the column's first 120 px with the live dot (the split once scrolled onto,
 *  vision.css data-wide). `drafted`: the Play written and not run. `touch`: the five's last
 *  touch, Pancake's own record of it, before → after: the four follow-ups go out as the Plays go
 *  live, the hero's new VP Sales replies at the end. `crm`: the contacts the visitor's CRM (HubSpot,
 *  where the take's first line sends the hot accounts) has at the five, before → after the take's end, the column the camera pans to: the people the Plays
 *  reached that it did not have go to it as new contacts (an export adds records and never
 *  changes one already there: no deal or touch of the CRM's changes).
 *  `count`: what the view bar's count says: filtered, deduplicated, after the people's moves.
 *  `status`: what the table's status line says as each thing happens. */
export const DB_HERO_STORY = {
  rows: {
    fi: { fit: [64, 64, 96, 96], signal: [null, null, "new VP Sales", "new VP Sales"] },
    dv: { fit: [82, 82, 82, 93], signal: ["visits up", "visits up", "visits up", "new signup"] },
    lg: { fit: [79, 79, 79, 92], signal: ["headcount up", "headcount up", "headcount up", "new funding"] },
    lo: { fit: [78, 91, 91, 91], signal: ["visits up", "hiring SDRs", "hiring SDRs", "hiring SDRs"] },
    ro: { fit: [85, 89, 89, 89], signal: [null, "new funding", "new funding", "new funding"] },
    ba: { fit: [80, 88, 88, 88], signal: [null, "hiring SDRs", "hiring SDRs", "hiring SDRs"] },
    pp: { fit: [83, 83, 86, 86], signal: ["visits up", "visits up", "new CRO", "new CRO"] },
    rt: { fit: [76, 84, 84, 84], signal: [null, "new CMO", "new CMO", "new CMO"] },
    se: { fit: [70, 74, 74, 74], signal: [null, "headcount up", "headcount up", "headcount up"] },
    tr: { fit: [66, 66, 71, 71], signal: [null, null, "new CFO", "new CFO"] },
    ga: { fit: [62, 68, 68, 68], signal: ["visits up", "new funding", "new funding", "new funding"] },
  },
  pairs: [
    ["in", "in2"],
    ["bi", "bi2"],
    ["te", "te2"],
  ],
  hero: "fi",
  runs: ["fi", "lo", "ro", "ba", "pp"],
  drafted: "dv",
  touch: {
    fi: ["demo call", "replied"],
    lo: ["attended event", "follow-up sent"],
    ro: ["attended event", "follow-up sent"],
    ba: ["demo call", "follow-up sent"],
    pp: ["visited pricing", "follow-up sent"],
  },
  crm: { col: "crm_contacts", rows: { fi: ["2", "3"], lo: ["1", "3"], ro: ["0", "2"], ba: ["3", "4"], pp: ["2", "3"] } },
  count: ["86 rows", "83 rows", "85 rows"],
  status: {
    idle: "Synced",
    batch1: "6 signals in",
    rescore1: "6 accounts rescored",
    merge: "3 duplicates merged",
    moves: "3 people moved",
    rescore2: "3 accounts rescored",
    plays: "5 Plays live",
    batch2: "3 signals in",
    rescore3: "2 accounts rescored",
    crm: "HubSpot: 7 contacts added",
  },
} as const;

/** The people table (a tab of the window): one row a person, by role, never by name; the company
 *  they are at, the one they were at, whether they bought from you there. Sorted by when they
 *  moved. Three people change jobs while the take plays, in one batch (DB_PEOPLE_STORY): the
 *  first is the take's turn, the VP Sales who bought from you at Notion, now at Ramp. */
export const DB_PEOPLE: DbTableData = {
  name: "people",
  numbered: true,
  cols: [
    { name: "id", type: "pk", w: 64, hide: "phone" },
    { name: "role", type: "text", w: 120, wp: 104 },
    { name: "company", type: "text", w: 100, wp: 80 },
    { name: "was_at", type: "text", w: 88, wp: 80 },
    { name: "bought", type: "bool", w: 88, wp: 70 },
    { name: "moved", type: "date", hide: "phone" },
  ],
  rows: [
    { key: "p1", mark: "hit", c: ["p_7c21", hit("VP Sales"), hit("Ramp"), lands("p1-was", "Notion", { hit: true }), { v: "", as: "check", hit: true }, "today"] },
    { key: "p2", c: ["p_9e04", "CFO", "Brex", lands("p2-was", "Mercury"), { v: "", as: "uncheck" }, "today"] },
    { key: "p3", c: ["p_2b7a", "CRO", "Dust", lands("p3-was", "Retool"), { v: "", as: "uncheck" }, "today"] },
    { key: "p4", c: ["p_0d3e", "Head of Growth", "Linear", null, { v: "", as: "uncheck" }, "2025-10-30"] },
    { key: "p5", c: ["p_e5c9", "Head of Sales", "Deel", null, { v: "", as: "check" }, "2025-10-12"] },
    { key: "p6", c: ["p_71aa", "VP Engineering", "Linear", null, { v: "", as: "uncheck" }, "2025-09-02"] },
    { key: "p7", c: ["p_8b62", "RevOps lead", "Supabase", null, { v: "", as: "uncheck" }, "2025-08-21"] },
    { key: "p8", c: ["p_3f07", "Founder", "Lovable", null, { v: "", as: "uncheck" }, "2025-07-14"] },
    { key: "p9", c: ["p_4a90", "VP Marketing", "Descript", null, { v: "", as: "uncheck" }, "2025-06-03"] },
    { key: "p10", c: ["p_c118", "CMO", "Framer", null, { v: "", as: "uncheck" }, "2025-05-19"] },
    { key: "p11", c: ["p_d2e6", "Head of Sales", "Mercury", null, { v: "", as: "check" }, "2025-04-08"] },
    { key: "p12", c: ["p_5f31", "CFO", "Vanta", null, { v: "", as: "uncheck" }, "2025-03-27"] },
    { key: "p13", c: ["p_b7c4", "Head of RevOps", "Rippling", null, { v: "", as: "uncheck" }, "2025-02-11"] },
  ],
};

/** The people who change jobs while the take plays: where they were and since when, before the
 *  batch. Before it they stand where their old date ranks them (at the bottom); after it, at the
 *  top together */
export const DB_PEOPLE_STORY = {
  movers: {
    p1: { company: "Notion", moved: "2024-03-04" },
    p2: { company: "Mercury", moved: "2024-11-20" },
    p3: { company: "Retool", moved: "2025-01-15" },
  },
  before: ["p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p12", "p13", "p3", "p2", "p1"],
  hero: "p1",
} as const;

/** The signals table (a tab of the window): every signal as it comes in, the newest first. Two
 *  batches arrive while the take plays (and one more lands while another table is on show):
 *  DB_SIGNALS_STORY. */
export const DB_SIGNALS: DbTableData = {
  name: "signals",
  numbered: true,
  cols: [
    { name: "at", type: "time", w: 60, wp: 52 },
    { name: "company", type: "text", w: 100, wp: 92 },
    { name: "signal", type: "text", w: 124, wp: 110 },
    { name: "source", type: "enum", wp: 80 },
  ],
  rows: [
    { key: "s5a", c: ["10:44", "Linear", "new signup", tag("your product")] },
    { key: "s5b", c: ["10:44", "Supabase", "new funding", tag("funding news")] },
    { key: "s5c", c: ["10:43", "Runway", "visits up", tag("your website")] },
    { key: "s3a", c: ["10:42", "Ramp", "new VP Sales", tag("team pages")] },
    { key: "s3b", c: ["10:42", "Brex", "new CFO", tag("team pages")] },
    { key: "s3c", c: ["10:42", "Dust", "new CRO", tag("team pages")] },
    { key: "s1a", c: ["10:41", "Mercury", "hiring SDRs", tag("job posts")] },
    { key: "s1b", c: ["10:41", "Lovable", "new funding", tag("funding news")] },
    { key: "s1c", c: ["10:40", "Deel", "hiring SDRs", tag("job posts")] },
    { key: "s1d", c: ["10:40", "Framer", "new CMO", tag("team pages")] },
    { key: "s1e", c: ["10:39", "Vanta", "headcount up", tag("team pages")] },
    { key: "s1f", c: ["10:39", "Replit", "new funding", tag("funding news")] },
    { key: "s0a", c: ["10:31", "Retool", "visits up", tag("your website")] },
    { key: "s0b", c: ["10:28", "Rippling", "headcount up", tag("team pages")] },
    { key: "s0c", c: ["10:26", "Descript", "new CMO", tag("team pages")] },
    { key: "s0d", c: ["10:22", "Pitch", "visits up", tag("your website")] },
    { key: "s0e", c: ["10:19", "Supabase", "headcount up", tag("team pages")] },
    { key: "s0f", c: ["10:15", "Linear", "visits up", tag("your website")] },
    { key: "s0g", c: ["10:12", "Mercury", "visits up", tag("your website")] },
    { key: "s0h", c: ["10:09", "Dust", "visits up", tag("your website")] },
    { key: "s0i", c: ["10:05", "Runway", "visits up", tag("your website")] },
    { key: "s0j", c: ["10:02", "Replit", "visits up", tag("your website")] },
  ],
};

/** the batches of signals, in the order they arrive (each lands on top of the ones before) */
export const DB_SIGNALS_STORY = {
  batches: [
    ["s1a", "s1b", "s1c", "s1d", "s1e", "s1f"],
    ["s3a", "s3b", "s3c"],
    ["s5a", "s5b", "s5c"],
  ],
  /** the signals' count before any batch */
  count: 38204,
} as const;

/* ── the window's two other use cases (2026-12-08): the signups and the target accounts ──
   The window shows three use cases, one at a time (lp-vision-data.ts VISION_CASES): the TAM
   above, then these two. Each is drawn as the TAM is (a main table the camera moves over, its
   view bar, a second table the take cuts to, the status line) and told the same way, by one take
   (lp-vision-case-timeline.ts). The companies are well-known ones by name, as in the TAM, and
   what the tables say of them is the visitor's own data in an example (who signed up, a score,
   a visit, a signal), never a fact of theirs: no size, no figure, no date. */

type Val = string | number | null;
/** What the take of a use case needs to know of its tables (lp-vision-case-timeline.ts). It
 *  happens in three moments: before anything (0), after the first batch (1), after the second
 *  table's batch (2). The main table is ranked by its score (a feed: by when the rows came in,
 *  until Claude's filter ranks them by the score).
 *  THE ROWS of the main table, in the markup's order: first the rows the take ends on, in their
 *  final order; then the rows that are in the table while it plays and not in the view it ends on
 *  (`out`). The take checks both, and every value below against the cell's own. */
export type CaseStory = {
  /** the main table's pane, the one the take cuts to once, and the bar's tabs in order (a cut
      comes from the side of its tab) */
  main: string;
  side: string;
  order: readonly string[];
  /** the column the main table is ranked by, and what Claude's filter keeps (that score or more) */
  score: string;
  keep: number;
  /** A feed (the signups): the first batch comes in at the top. `order`: every row, the newest
      first, once that batch is in; `batch`: its rows (not in the table before it); `total`: the
      table's count before and after it. Without one, the first batch lands on rows that are there */
  feed?: { order: readonly string[]; batch: readonly string[]; total: readonly [number, number] };
  /** what changes, by row and by column: the value at the three moments (null: NULL). A cell
      that is NULL and then has a value is a `lands` one; the score counts from one to the next */
  rows: Readonly<Record<string, Readonly<Record<string, readonly [Val, Val, Val]>>>>;
  /** [the row that stays, its duplicate]: they merge after the filter */
  pairs: readonly (readonly [string, string])[];
  /** the row that stops you: Claude names it unasked */
  hero: string;
  /** the second table's batch (its rows, the newest first) and its count before and after */
  sideBatch: readonly string[];
  sideCount: readonly [number, number];
  /** what the CRM says of the rows the Plays run on, before → after: the column the camera pans to */
  crm: { col: string; rows: Readonly<Record<string, readonly [string | null, string]>> };
  /** the view bar's count: filtered, after the merge, after the second batch */
  count: readonly [string, string, string];
  /** what the status line says as each thing happens */
  status: { idle: string; batch: string; rescore1: string; merge?: string; side: string; rescore2: string; plays: string; crm: string };
};

/** a use case's tables as the window draws them: the bar's tabs (the main table first), the main
 *  table, the others the take cuts to (by their names; a tab without one is only in the bar), and
 *  the status line at the end of the take */
export type CaseTables = {
  tabs: readonly { name: string; rows: string }[];
  main: DbTableData;
  more: readonly DbTableData[];
  status: string;
};

/* ── the signups: a product-led team's day of signups ── */

/** The signups table: the day's signups as they come in (the time each signed up), each with
 *  what Pancake knows of them: the company and the role it resolved from the email, the PQL score
 *  (a product-qualified lead's, 0 to 100: who they are, their company, what they do in the
 *  product), the Play once one runs, their last activity, the email's domain, where they came
 *  from, what your CRM has, their plan, their country, the seats in their workspace.
 *  The columns are the TAM's widths, place for place (DB_HERO): the four of the story first
 *  (the company, the role, the score, the Play: 504 px, vision.css --vc-cols), the Play's column
 *  shut until Claude runs them (its 224 px are the activity's and the domain's), the role's and
 *  the domain's folded on a narrow window once it opens, the CRM's eighth for the camera's pan.
 *  A signup with a personal email has no company (NULL) and scores low; two people signed up
 *  twice, once with a personal email and once with a work one: Pancake knows them for one person,
 *  and the take merges them. */
const signup = (
  key: string,
  company: DbCell,
  rest: readonly [role: DbCell, pql: DbCell, play: DbCell, activity: DbCell, domain: string, source: string, crm: DbCell, plan: string, country: string, seats: string, at: string],
  more: Pick<DbRow, "mark" | "out"> = {},
): DbRow => {
  const [role, pql, played, activity, domain, source, crm, plan, country, seats, at] = rest;
  return { key, ...more, c: [company, role, pql, played, activity, domain, tag(source), crm, tag(plan), country, seats, at] };
};
/** what your CRM has once the take has run the Plays: a new lead, or more */
const lead = (key: string, v = "new lead") => lands(`${key}-crm`, v);

export const DB_SIGNUPS_TABS = [
  { name: "signups", rows: "412" },
  { name: "events", rows: "86,412" },
  { name: "companies", rows: "3,960" },
] as const;

export const DB_SIGNUPS: DbTableData = {
  name: "signups",
  numbered: true,
  cols: [
    { name: "company", type: "text", w: 100, wm: "12.5%", wp: 90 },
    { name: "role", type: "text", w: 112, wm: "15%", wp: 104, join: "signal" },
    { name: "pql", type: "int", w: 68, wm: "9%", wp: 42, end: true },
    { name: "next_best_play", type: "text", w: 224, wm: "28.5%", wp: 202, join: "play" },
    { name: "activity", type: "text", w: 120, wm: "13.5%", wp: 98 },
    { name: "domain", type: "text", w: 104, wm: "13.5%", wp: 98, join: "deal" },
    { name: "source", type: "enum", w: 120, wm: "10%", wp: 84 },
    { name: "crm_status", type: "enum", w: 132, wm: "13.8%", wp: 104 },
    { name: "plan", type: "enum", w: 132, wm: "14.3%", wp: 100 },
    { name: "country", type: "text", w: 104, wm: "11%", wp: 84 },
    { name: "seats", type: "int", w: 88, wm: "10%", wp: 72, end: true },
    { name: "signed_up", type: "time" },
  ],
  rows: [
    // the signups worth a call, ranked by their score as the take ends. The first is the one it
    // turns on: Plaid's VP Engineering, who signed up twice and then added four teammates
    signup(
      "pl",
      lands("pl-company", "Plaid", { hit: true }),
      [lands("pl-role", "VP Engineering"), lands("pl-pql", "98", { hit: true }), play("pl", "Route to AE", { hit: true }), lands("pl-activity", "added 4 teammates", { hit: true }), "plaid.com", "google", lead("pl", "call booked"), "trial", "US", "5", "10:44"],
      { mark: "hit" },
    ),
    signup("gu", "Gusto", ["Head of Data", "96", play("gu", "Team plan offer"), "plan limit", "gusto.com", "docs", lead("gu"), "free", "US", "3", "09:47"]),
    signup("ne", lands("ne-company", "Neon"), [lands("ne-role", "CTO"), lands("ne-pql", "95"), play("ne", "Book a demo"), lands("ne-activity", "API key created"), "neon.tech", "referral", lead("ne"), "trial", "US", "1", "10:43"]),
    signup("du", "Duolingo", ["Eng Manager", "92", play("du", "Book a demo"), "opened docs", "duolingo.com", "blog", lead("du"), "free", "US", "2", "10:05"]),
    signup("di", lands("di-company", "Discord"), [lands("di-role", "Staff Engineer"), lands("di-pql", "92"), play("di", "Onboarding call"), lands("di-activity", "signed up"), "discord.com", "google", lead("di"), "free", "US", "1", "10:42"]),
    signup("ch", "Chime", ["Platform lead", "91", play("ch", "Route to AE"), "visited pricing", "chime.com", "referral", lead("ch"), "trial", "US", "2", "09:58"]),
    signup("ca", lands("ca-company", "Canva"), [lands("ca-role", "Data Lead"), lands("ca-pql", "90"), play("ca", "Onboarding call"), lands("ca-activity", "signed up"), "canva.com", "docs", lead("ca"), "free", "AU", "1", "10:41"]),
    signup("ro", "Robinhood", ["VP Data", "90", play("ro", "Book a demo"), "ran first query", "robinhood.com", "google", lead("ro"), "trial", "US", "1", "10:31"]),
    signup("al", "Algolia", ["VP Product", "90", play("al", "Route to AE"), "opened docs", "algolia.com", "blog", lead("al"), "free", "FR", "2", "09:52"]),
    // the same two people, signed up before with a personal email: merged into their rows
    signup("pl2", "Plaid", ["VP Engineering", "94", null, "opened docs", "gmail.com", "google", null, "free", "US", "1", "10:12"], out),
    signup("ch2", "Chime", ["Platform lead", "91", null, "signed up", "gmail.com", "referral", null, "free", "US", "1", "10:20"], out),
    // the rest of the day: under 90, not worth a call yet. The two of the first batch come in with it
    signup("n1", null, [lands("n1-role", "Student"), lands("n1-pql", "12"), null, lands("n1-activity", "signed up"), "gmail.com", "google", null, "free", "IN", "1", "10:43"], out),
    signup("n2", null, [lands("n2-role", "Freelancer"), lands("n2-pql", "24"), null, lands("n2-activity", "signed up"), "outlook.com", "blog", null, "free", "BR", "1", "10:41"], out),
    signup("n3", null, ["Student", "8", null, "opened docs", "yahoo.com", "google", null, "free", "US", "1", "10:38"], out),
    signup("n4", "Figma", ["Designer", "41", null, "signed up", "figma.com", "referral", null, "free", "US", "1", "10:36"], out),
    signup("n5", "Coinbase", ["Intern", "18", null, "opened docs", "coinbase.com", "google", null, "free", "IE", "1", "10:33"], out),
    signup("n6", null, ["Hobbyist", "15", null, "signed up", "gmail.com", "blog", null, "free", "DE", "1", "10:27"], out),
    signup("n7", "Notion", ["Product Manager", "63", null, "ran first query", "notion.so", "docs", null, "free", "US", "1", "10:24"], out),
    signup("n8", "PagerDuty", ["SRE", "72", null, "opened docs", "pagerduty.com", "google", null, "free", "US", "1", "10:16"], out),
    signup("n9", "Shopify", ["Support Lead", "34", null, "signed up", "shopify.com", "referral", null, "free", "CA", "1", "10:09"], out),
    signup("n10", null, ["Student", "6", null, "signed up", "hotmail.com", "google", null, "free", "GB", "1", "10:01"], out),
    signup("n11", "Zillow", ["Analyst", "52", null, "opened docs", "zillow.com", "blog", null, "free", "US", "1", "09:55"], out),
    signup("n12", null, ["Founder", "58", null, "visited pricing", "gmail.com", "referral", null, "free", "US", "1", "09:49"], out),
  ],
};

/** The events table (the signups' second tab): what the signups do in your product, on your docs
 *  and on your website, the newest first. Three come in while the take plays, the first the one
 *  that stops you: Plaid adds four teammates. */
export const DB_EVENTS: DbTableData = {
  name: "events",
  numbered: true,
  cols: [
    { name: "at", type: "time", w: 60, wp: 52 },
    { name: "company", type: "text", w: 100, wp: 92 },
    { name: "event", type: "text", w: 136, wp: 110 },
    { name: "source", type: "enum", wp: 80 },
  ],
  rows: [
    { key: "e1", c: ["10:46", "Plaid", "added 4 teammates", tag("your product")] },
    { key: "e2", c: ["10:46", "Gusto", "hit the plan limit", tag("your product")] },
    { key: "e3", c: ["10:45", "Neon", "created an API key", tag("your product")] },
    { key: "e4", c: ["10:44", "Plaid", "signed up", tag("your product")] },
    { key: "e5", c: ["10:43", "Neon", "signed up", tag("your product")] },
    { key: "e6", c: ["10:42", "Discord", "signed up", tag("your product")] },
    { key: "e7", c: ["10:41", "Canva", "signed up", tag("your product")] },
    { key: "e8", c: ["10:39", "Robinhood", "ran first query", tag("your product")] },
    { key: "e9", c: ["10:37", "Duolingo", "opened docs", tag("your docs")] },
    { key: "e10", c: ["10:35", "Chime", "visited pricing", tag("your website")] },
    { key: "e11", c: ["10:30", "Algolia", "opened docs", tag("your docs")] },
    { key: "e12", c: ["10:28", "Gusto", "created a project", tag("your product")] },
    { key: "e13", c: ["10:25", "Notion", "ran first query", tag("your product")] },
    { key: "e14", c: ["10:22", "Plaid", "opened docs", tag("your docs")] },
    { key: "e15", c: ["10:19", "Zillow", "opened docs", tag("your docs")] },
    { key: "e16", c: ["10:14", "Chime", "signed up", tag("your product")] },
  ],
};

/** The signups' take: a batch of six signups comes in (two of them with a personal email: no
 *  company, a low score) and Pancake scores them; Claude's filter keeps the ten at 90 or more,
 *  the two duplicates merge; three product events come in and rescore three signups, Gusto's
 *  into the view; the Plays run on the nine, and the CRM gets them as leads. */
export const DB_SIGNUPS_STORY: CaseStory = {
  main: "signups",
  side: "events",
  order: ["signups", "events", "companies"],
  score: "pql",
  keep: 90,
  feed: {
    order: ["pl", "n1", "ne", "di", "n2", "ca", "n3", "n4", "n5", "ro", "n6", "n7", "ch2", "n8", "pl2", "n9", "du", "n10", "ch", "n11", "al", "n12", "gu"],
    batch: ["pl", "n1", "ne", "di", "n2", "ca"],
    total: [406, 412],
  },
  rows: {
    pl: { company: [null, "Plaid", "Plaid"], role: [null, "VP Engineering", "VP Engineering"], pql: [null, 94, 98], activity: [null, "signed up", "added 4 teammates"], seats: ["1", "1", "5"] },
    gu: { pql: [87, 87, 96], activity: ["3 projects", "3 projects", "plan limit"] },
    ne: { company: [null, "Neon", "Neon"], role: [null, "CTO", "CTO"], pql: [null, 93, 95], activity: [null, "signed up", "API key created"] },
    di: { company: [null, "Discord", "Discord"], role: [null, "Staff Engineer", "Staff Engineer"], pql: [null, 92, 92], activity: [null, "signed up", "signed up"] },
    ca: { company: [null, "Canva", "Canva"], role: [null, "Data Lead", "Data Lead"], pql: [null, 90, 90], activity: [null, "signed up", "signed up"] },
    n1: { role: [null, "Student", "Student"], pql: [null, 12, 12], activity: [null, "signed up", "signed up"] },
    n2: { role: [null, "Freelancer", "Freelancer"], pql: [null, 24, 24], activity: [null, "signed up", "signed up"] },
  },
  pairs: [
    ["pl", "pl2"],
    ["ch", "ch2"],
  ],
  hero: "pl",
  sideBatch: ["e1", "e2", "e3"],
  sideCount: [86409, 86412],
  crm: {
    col: "crm_status",
    rows: {
      pl: [null, "call booked"],
      gu: [null, "new lead"],
      ne: [null, "new lead"],
      du: [null, "new lead"],
      di: [null, "new lead"],
      ch: [null, "new lead"],
      ca: [null, "new lead"],
      ro: [null, "new lead"],
      al: [null, "new lead"],
    },
  },
  count: ["10 rows", "8 rows", "9 rows"],
  status: {
    idle: "Synced",
    batch: "6 signups in",
    rescore1: "6 signups scored",
    merge: "2 duplicates merged",
    side: "3 product events in",
    rescore2: "3 signups rescored",
    plays: "9 Plays live",
    crm: "Your CRM: 9 leads created",
  },
};

/* ── the target accounts: an ABM team's twenty ── */

/** The accounts table: the twenty accounts an ABM team works, one column a kind of signal (visits
 *  to your website, a new executive, funding, hiring), the week's count of them, the Play once
 *  one runs, and what your CRM and your team know of each (the contacts your CRM has there, the
 *  buying committee you have mapped, its tier, its region, since when it is a target). The columns are the TAM's
 *  widths, place for place (DB_HERO, and see DB_SIGNUPS). */
const account = (
  key: string,
  name: DbCell,
  rest: readonly [visits: DbCell, signals: DbCell, play: DbCell, exec: DbCell, funding: DbCell, hiring: DbCell, contacts: string, committee: string, tier: string, region: string, since: string],
  more: Pick<DbRow, "mark" | "out"> = {},
): DbRow => {
  const [visits, signals, played, exec, funding, hiring, contacts, committee, tier, region, since] = rest;
  return { key, ...more, c: [name, visits, signals, played, exec, funding, hiring, contacts, committee, tag(tier), region, since] };
};

export const DB_ACCOUNTS_TABS = [
  { name: "accounts", rows: "20" },
  { name: "signals", rows: "1,236" },
  { name: "people", rows: "148" },
] as const;

export const DB_ACCOUNTS: DbTableData = {
  name: "accounts",
  numbered: true,
  cols: [
    { name: "account", type: "text", w: 100, wm: "12.5%", wp: 90 },
    { name: "visits", type: "text", w: 112, wm: "15%", wp: 90, join: "signal" },
    { name: "signals", type: "int", w: 68, wm: "9%", wp: 56, end: true },
    { name: "next_best_play", type: "text", w: 224, wm: "28.5%", wp: 202, join: "play" },
    { name: "new_exec", type: "text", w: 120, wm: "13.5%", wp: 98 },
    { name: "funding", type: "text", w: 104, wm: "13.5%", wp: 98, join: "deal" },
    { name: "hiring", type: "text", w: 120, wm: "10%", wp: 84 },
    { name: "crm_contacts", type: "int", w: 132, wm: "13.8%", wp: 104, end: true },
    { name: "committee", type: "text", w: 132, wm: "14.3%", wp: 100 },
    { name: "tier", type: "enum", w: 104, wm: "11%", wp: 84 },
    { name: "region", type: "text", w: 88, wm: "10%", wp: 72 },
    { name: "since", type: "date" },
  ],
  rows: [
    // the accounts with three signals or more as the take ends. The first is the one it turns
    // on: Datadog, back on your pricing page with a new CMO
    account(
      "dd",
      hit("Datadog"),
      [lands("dd-visits", "pricing ×3", { hit: true }), hit("5"), play("dd", "Committee intro", { hit: true }), lands("dd-new_exec", "new CMO", { hit: true }), null, "hiring AEs", "8", "6 people", "tier 1", "US", "2025-09-02"],
      { mark: "hit" },
    ),
    account("sn", "Snowflake", [lands("sn-visits", "pricing ×6"), "5", play("sn", "Pricing follow-up"), lands("sn-new_exec", "new VP Sales"), "new funding", lands("sn-hiring", "hiring AEs"), "5", "4 people", "tier 1", "US", "2025-06-18"]),
    account("st", "Stripe", ["pricing ×4", "4", play("st", "New CRO intro"), lands("st-new_exec", "new CRO"), null, "hiring SDRs", "7", "5 people", "tier 1", "US", "2025-03-11"]),
    account("rv", "Revolut", [lands("rv-visits", "pricing ×2"), "3", play("rv", "Funding intro"), null, "new funding", "hiring SDRs", "4", "3 people", "tier 2", "EU", "2025-07-01"]),
    account("cf", "Cloudflare", ["blog ×2", "3", play("cf", "New CMO intro"), lands("cf-new_exec", "new CMO"), null, lands("cf-hiring", "hiring AEs"), "4", "4 people", "tier 1", "US", "2025-01-27"]),
    // fewer than three this week: not in the view the take ends on
    account("mo", "MongoDB", ["blog ×2", "2", null, null, null, lands("mo-hiring", "hiring AEs"), "3", "2 people", "tier 2", "US", "2025-05-30"], out),
    account("ok", "Okta", [lands("ok-visits", "docs ×3"), "2", null, "new CRO", null, null, "1", "3 people", "tier 2", "US", "2025-02-08"], out),
    account("db", "Databricks", [null, "2", null, null, "new funding", lands("db-hiring", "hiring AEs"), "2", "2 people", "tier 1", "US", "2025-04-22"], out),
    account("at", "Atlassian", ["docs ×5", "2", null, lands("at-new_exec", "new VP Sales"), null, null, "4", "3 people", "tier 2", "APAC", "2024-12-12"], out),
    account("sp", "Spotify", [lands("sp-visits", "blog ×1"), "1", null, null, null, null, "1", "1 person", "tier 3", "EU", "2025-08-14"], out),
    account("kl", "Klarna", [null, "1", null, null, null, "hiring SDRs", "0", "2 people", "tier 2", "EU", "2024-11-19"], out),
    account("sh", "Shopify", ["blog ×3", "1", null, null, null, null, "2", "1 person", "tier 3", "US", "2025-10-03"], out),
    account("ic", "Instacart", [null, "1", null, "new CMO", null, null, "1", "2 people", "tier 2", "US", "2025-10-20"], out),
    account("ab", "Airbnb", [null, "1", null, null, null, "hiring AEs", "0", "1 person", "tier 3", "US", "2024-09-03"], out),
    account("dx", "Dropbox", ["pricing ×1", "1", null, null, null, null, "1", "2 people", "tier 3", "US", "2025-04-29"], out),
    account("ay", "Adyen", [null, "0", null, null, null, null, "0", "1 person", "tier 2", "EU", "2025-08-02"], out),
    account("mz", "Monzo", [null, "0", null, null, null, null, "1", "1 person", "tier 3", "EU", "2025-09-15"], out),
    account("ub", "Uber", [null, "0", null, null, null, null, "2", "2 people", "tier 2", "US", "2024-08-21"], out),
    account("ds", "DoorDash", [null, "0", null, null, null, null, "0", "1 person", "tier 3", "US", "2025-09-12"], out),
    account("zm", "Zoom", [null, "0", null, null, null, null, "1", "1 person", "tier 3", "US", "2024-06-30"], out),
  ],
};

/** The signals table (the accounts' second tab): every signal on the twenty, the newest first.
 *  Three come in while the take plays, all on Datadog: its new CMO, and two visits. */
export const DB_ACCOUNT_SIGNALS: DbTableData = {
  name: "signals",
  numbered: true,
  cols: [
    { name: "at", type: "time", w: 60, wp: 52 },
    { name: "account", type: "text", w: 100, wp: 92 },
    { name: "signal", type: "text", w: 136, wp: 110 },
    { name: "source", type: "enum", wp: 80 },
  ],
  rows: [
    { key: "g1", c: ["10:44", "Datadog", "new CMO", tag("team pages")] },
    { key: "g2", c: ["10:44", "Datadog", "pricing page ×3", tag("your website")] },
    { key: "g3", c: ["10:43", "Datadog", "case studies ×2", tag("your website")] },
    { key: "g4", c: ["10:31", "Snowflake", "pricing page ×6", tag("your website")] },
    { key: "g5", c: ["10:30", "Stripe", "new CRO", tag("team pages")] },
    { key: "g6", c: ["10:28", "Cloudflare", "new CMO", tag("team pages")] },
    { key: "g7", c: ["10:27", "Stripe", "pricing page ×4", tag("your website")] },
    { key: "g8", c: ["10:26", "Revolut", "pricing page ×2", tag("your website")] },
    { key: "g9", c: ["10:24", "Okta", "docs ×3", tag("your website")] },
    { key: "g10", c: ["10:21", "Atlassian", "new VP Sales", tag("team pages")] },
    { key: "g11", c: ["10:19", "Cloudflare", "hiring AEs", tag("job posts")] },
    { key: "g12", c: ["10:15", "Databricks", "hiring AEs", tag("job posts")] },
    { key: "g13", c: ["10:12", "MongoDB", "hiring AEs", tag("job posts")] },
    { key: "g14", c: ["10:09", "Datadog", "docs ×2", tag("your website")] },
    { key: "g15", c: ["10:05", "Spotify", "blog ×1", tag("your website")] },
    { key: "g16", c: ["10:02", "Snowflake", "new VP Sales", tag("team pages")] },
  ],
};

/** The target accounts' take: fifteen signals land on ten accounts at once and the week's counts
 *  go up; Claude's filter keeps the four with three or more; three signals come in on Datadog
 *  (a new CMO, the pricing page, the case studies) and it comes into the view at the top; the
 *  Plays run on the five, and the people on their buying committees go to your CRM as new
 *  contacts (an export adds records and never changes one already there). */
export const DB_ACCOUNTS_STORY: CaseStory = {
  main: "accounts",
  side: "signals",
  order: ["accounts", "signals", "people"],
  score: "signals",
  keep: 3,
  rows: {
    dd: { signals: [1, 2, 5], visits: [null, "docs ×2", "pricing ×3"], new_exec: [null, null, "new CMO"] },
    sn: { signals: [2, 5, 5], visits: [null, "pricing ×6", "pricing ×6"], new_exec: [null, "new VP Sales", "new VP Sales"], hiring: [null, "hiring AEs", "hiring AEs"] },
    st: { signals: [1, 4, 4], visits: ["docs ×1", "pricing ×4", "pricing ×4"], new_exec: [null, "new CRO", "new CRO"] },
    rv: { signals: [2, 3, 3], visits: [null, "pricing ×2", "pricing ×2"] },
    cf: { signals: [1, 3, 3], new_exec: [null, "new CMO", "new CMO"], hiring: [null, "hiring AEs", "hiring AEs"] },
    mo: { signals: [1, 2, 2], hiring: [null, "hiring AEs", "hiring AEs"] },
    ok: { signals: [1, 2, 2], visits: [null, "docs ×3", "docs ×3"] },
    db: { signals: [1, 2, 2], hiring: [null, "hiring AEs", "hiring AEs"] },
    at: { signals: [1, 2, 2], new_exec: [null, "new VP Sales", "new VP Sales"] },
    sp: { signals: [0, 1, 1], visits: [null, "blog ×1", "blog ×1"] },
  },
  pairs: [],
  hero: "dd",
  sideBatch: ["g1", "g2", "g3"],
  sideCount: [1233, 1236],
  crm: {
    col: "crm_contacts",
    rows: {
      dd: ["2", "8"],
      sn: ["1", "5"],
      st: ["2", "7"],
      rv: ["1", "4"],
      cf: ["0", "4"],
    },
  },
  count: ["4 rows", "4 rows", "5 rows"],
  status: {
    idle: "Synced",
    batch: "15 signals in",
    rescore1: "10 accounts updated",
    side: "3 signals in",
    rescore2: "Datadog: 5 signals",
    plays: "5 Plays live",
    crm: "Your CRM: 22 contacts added",
  },
};

/** the three use cases' tables, as the window draws each (LpVisionCurtain.tsx) */
export const VISION_CASE_TABLES: Readonly<Record<"tam" | "signups" | "accounts", CaseTables>> = {
  tam: { tabs: DB_HERO_TABS, main: DB_HERO, more: [DB_PEOPLE, DB_SIGNALS], status: DB_HERO_STORY.status.crm },
  signups: { tabs: DB_SIGNUPS_TABS, main: DB_SIGNUPS, more: [DB_EVENTS], status: DB_SIGNUPS_STORY.status.crm },
  accounts: { tabs: DB_ACCOUNTS_TABS, main: DB_ACCOUNTS, more: [DB_ACCOUNT_SIGNALS], status: DB_ACCOUNTS_STORY.status.crm },
};
