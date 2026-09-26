# Encoding & Special Character Handling Reference

> **Canonical source**: `../../docs/technical/encoding-reference.md` (NF root).
> This project keeps **no local copy**. Project-specific encoding cases, if any, are
> appended below this line. Do not duplicate the canonical 12-case catalog here.

## Project-specific cases

- **French blog accents.** NFW blog notes in `content/blog/*.md` are French
  prose. Missing accents, dropped apostrophes (`lEtat`), unreplaced
  placeholders (`imp{oo}ts`) and em-dash mojibake (`â€"`) are checked by
  `scripts/check-french-accents.mjs` (part of `pnpm check:blog`). See
  `docs/technical/french-content-quality.md`.
