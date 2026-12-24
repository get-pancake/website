---
name: verify-live-page
description: Check website pages as a visitor sees them, on a computer and on a phone, for errors, missing pictures, content wider than the screen, and tracking that the security header blocks. Use at the end of every website change, on a local copy before the merge and on pancake.ai after it, and on the main pages before a launch.
---

# Check the pages as a visitor sees them

A green build says nothing about the page itself. Run this before saying a website change is done.

1. **Before the merge**, check the pages you changed on a local copy (`npm run dev`). The script can't open Vercel previews, because they ask for a sign-in.

   ```bash
   node .claude/skills/verify-live-page/check.mjs --site=http://localhost:3001 /pricing /demo
   ```

2. **After the merge**, wait until Vercel has put the change live, about 3 to 5 minutes (`gh api repos/get-pancake/website/commits/<sha>/status`). Then run it again without `--site`. Only this run checks tracking: the tags run on pancake.ai and nowhere else.

3. **Open the pictures it saves**, one per page. The script finds errors, not a page that looks wrong: text that overlaps or is cut, an empty section, a button out of place.

4. **Give the result in one line**: the pages, both screens, and what is wrong. Fix what the change broke. If something was already wrong before, say so and leave it for its own pull request.

Name the pages you changed. When a change reaches every page (layout, menu, footer, `middleware.ts`, the security header), name none and the script takes the main ones. Do the same before a launch.

## Good to know

- `WRONG` needs a fix. `known` is a tag that was already blocked when this check was written: Google Ads, X and Reddit. Letting them through changes analytics, so it needs Tristan's go and its own pull request.
- A check never counts as a visit. The script answers what the tags send, so nothing reaches the reports.
- Run it once, fix, then run it once more. Never loop it: Vercel challenges a network that loads too many pages, and the check then stops.
- It needs Node 22 or later and Google Chrome. No packages.
