# components/sections/verticals

The 40 industry pages (`/for/<slug>`) and their hub (`/for`) left the site on 2026-12-21, with the
paid search pages. Their addresses open `/use-cases` (`lib/retired-pages.mjs`): a use case tells the
same job from the warehouse, for every market at once. Git history keeps the pages, their 40 configs
(`lib/verticals/data/`) and their audit scripts.

What stays here is shared by pages that remain:

| File | What it is | Used by |
|---|---|---|
| `VxHead.tsx` | a section's title and its line | the comparison pages, their customer cards (`search-landing/SlProof.tsx`), the 404 page |
| `vx-text.tsx` | `vxNoWidow`: the last two words of a line stay together | `VxHead`, Build vs. buy, the Claude, ChatGPT and Codex pages, the comparison pages, `warehouse/Rows.tsx` |
| `VxArrow.tsx` | the arrow after a row's words | the 404 page |
| `vx-copy.ts` | the demo window's fixed words (`VX_DEMO`), and the words `lib/verticals/validate.ts` checks | the demo window (`landing-v3/LpDemo.tsx`, off the homepage since 2026-11-03) |

Styles: `app/_styles/verticals.css` (Build vs. buy, the Claude, ChatGPT and Codex pages, the Claude
guide, the comparison pages) and `app/_styles/verticals-hub.css` (the 404 page).

The demo window's story is `lib/verticals/home-demo.ts`. `scripts/homepage-lint.mjs` checks it
before every build with the rules in `lib/verticals/validate.ts`, and `node scripts/verticals-budget.mjs`
measures its strings with the real fonts.
