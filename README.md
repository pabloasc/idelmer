# Idelmer

A daily word puzzle at [www.idelmer.com](https://www.idelmer.com). One word a day, one letter given away, and
squares with the same pattern hide the same letter.

The site is a static Next.js export. There is no server, database or login.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site at http://localhost:3000 |
| `npm run build` | Build the static site into `out/` |
| `npm test` | Test the game rules and check every word in the vault |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run words:decrypt` | Write the word schedule to `scripts/words.txt` |
| `npm run words:encrypt` | Encrypt `scripts/words.txt` into `src/data/vault.json` |

Vercel builds and hosts the site. `vercel.json` sends pages from the old version to the home page. No environment
variables are needed. Visits are counted by Vercel Web Analytics and Google Analytics.

## Words

`src/data/vault.json` holds one encrypted word per day, from December 25, 2026 to December 31, 2028. After the last
one, the list starts again from the top.

To change or add words, run `words:decrypt`, edit `scripts/words.txt`, then run `words:encrypt`. Words need 5 to 8
letters and at least one repeated letter. Two days out of three have a word with two or more, like COFFEE. Avoid plurals. `words.txt` is ignored by git; keep it that way.

The encryption stops spoilers from showing up in the source. It is not a secret: the browser has to open the day's
word, so the key ships with the site.

## Layout

- `src/lib/game.ts`: the rules and scoring
- `src/lib/entry.ts`: typing letters into the squares
- `src/lib/patterns.ts`: the patterns, the logo and which pattern goes with which letter
- `src/lib/picture.ts`: draws the picture players share
- `src/lib/vault.ts`, `src/lib/days.ts`: encryption and dates
- `src/components/Game.tsx`: the puzzle itself
- `artwork/`: full-size original drawings (the site uses the smaller versions in `public/images/`)
