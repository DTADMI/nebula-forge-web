# French Content Quality - Accents & Special Characters

**Owner:** Nebula Forge Web maintainers
**Last updated:** 2026-09-26

> This document explains the French accent-quality rules for Nebula Forge Web
> blog content, the corruption classes we have seen, and the guard that keeps
> them from coming back.

## Why this document exists

The NFW blog is written in Quebec French. A single missing accent is a spelling
error, but an entire file written without accents is a different problem: it
looks broken, it undermines credibility, and it is expensive to repair by hand.

On 2026-09-26 an audit found that several blog notes had been authored with
**every French accent removed** (for example `mecanisme` instead of `mécanisme`,
`Etats` instead of `États`). An earlier repair pass (2026-09-16) had only fixed
part of the corpus. This document records the classes of corruption and the
guard that now blocks them.

## Corruption classes

| Class | Example (wrong) | Correct | Where it comes from |
| --- | --- | --- | --- |
| Accent stripping | `mecanisme` | `mécanisme` | Content authored or copied through a code path that dropped non-ASCII characters |
| Wrong accent position | `modéle`, `intérét` | `modèle`, `intérêt` | Manual typing or a naive accent-restoration dictionary |
| Dropped apostrophe | `laccumulation`, `lEtat` | `l'accumulation`, `l'État` | Accent stripping that also removed the apostrophe |
| Unreplaced placeholder | `imp{oo}ts` | `impôts` | The NF placeholder system (`{O}` etc.) left unreplaced |
| Mojibake | `â€"` | `-` | A UTF-8 em-dash read through a Windows-1252 code path |
| English word accented | `Second-Génération`, `Fédéral Trade Commission` | `Second-Generation`, `Federal Trade Commission` | A French accent pass applied to English titles inside FR files |

## The rule

1. **Every French note in `content/blog/*.md` must carry correct accents.**
   This includes `title`, `excerpt`, headings, body, tables and `Sources`.
2. **English titles quoted inside a French note keep their English spelling.**
   Do not add French accents to proper names or English titles, even when they
   contain a word that looks French (`Evolution`, `Education`, `Regulation`).
3. **Use a plain ASCII hyphen (`-`), never an em-dash (U+2014), in any content
   file.** The root NF rule forbids U+2014 in committed files. The guard now
   enforces this on every `content/blog/*.md` file (FR and EN).
4. **Never leave an NF placeholder (`{O}`, `{E}`, `{oo}`, ...) in committed
   content.** Resolve tokens before writing the file.

## The guard

`scripts/check-french-accents.mjs` enforces the rule. It runs as part of
`pnpm check:blog`, which the pre-commit hook and CI already run.

The guard processes every `content/blog/*.md` file (FR and `.en.md`) and checks:

- **Em-dash (U+2014)** in any content file - fails; use an ASCII hyphen.
- **Mojibake signatures** (`Ã©`, `â€`, `\uFFFD`, `Â«` / `Â»`).
- **Unreplaced placeholders** (`{oo}`, `{E}`, ...).

And, for French notes only (excluding `.en.md`):

- **Unaccented French words** from a curated denylist
  (`scripts/french-accent-denylist.json`), e.g. `mecanisme`, `allegorie`,
  `Etats`. The denylist is matched with Unicode-aware word boundaries, so
  `clé` is not mistaken for `cle`.
- **An advisory accent-density floor** (20 accents per 1000 letters). A file
  far below the floor is a strong signal of whole-file accent stripping. This
  is a warning, not a failure, because link-heavy notes naturally sit lower.

Run it directly:

```bash
pnpm check:blog
node scripts/check-french-accents.mjs
```

## How to repair a flagged note

1. Read the note and restore the accents by hand. Automated
   accent-restoration dictionaries exist but caused the "English word accented"
   class above, so review every change.
2. Fix dropped apostrophes (`lEtat` -> `l'État`) and placeholders in the same
   pass.
3. Regenerate the committed data file:

   ```bash
   pnpm build:blog
   ```

4. Re-run the guards:

   ```bash
   pnpm check:blog
   ```

5. Add any newly observed corrupt form to
   `scripts/french-accent-denylist.json` so the guard catches it next time.

A regression test lives in `tests/unit/french-accents.test.ts`. It feeds a
corrupted note, a clean note, a placeholder and a mojibake sequence to the
guard and asserts the expected pass/fail result.

## 2026-09-27 verification pass (beyond the denylist)

The 2026-09-26 repair fixed the accent-stripping class. On 2026-09-27 the whole FR
corpus was re-checked with methods that do not depend on the denylist, to confirm the
class is really gone and to find anything the denylist cannot see.

| Method | Scope | Result |
|---|---|---|
| `pnpm check:blog` | 78 FR notes, denylist + mojibake + placeholders | pass |
| `hunspell -d fr_CA` on the extracted prose (frontmatter, code, links, URLs and `**Sources**` paragraphs removed, inclusive-writing dots joined) | 79 FR notes | 1141 unknown words, all reviewed: English citation titles, proper nouns, deliberate loanwords, inclusive forms. No French word with a missing accent |
| Corpus consistency (same root written with and without accents) | 79 FR notes | 235 candidate roots, 228 reviewed. All legitimate: verb pairs (`montre` / `montré`), homographs (`marche` / `marché`), and nouns (`la finance`, `une analyse`) |
| Special-character audit | 79 FR notes | 0 zero-width, 0 BOM, 0 U+FFFD, 0 bidi marks, 0 stray variation selectors. The 9 U+FE0F found are attached to real emoji. The 1635 middle dots are inclusive writing |
| Generated-file sync | `lib/blog-posts.generated.ts` | no mojibake, and regenerating produced no diff |
| i18n bundles | `lib/i18n/translations/{fr,en}.ts` | 0 mojibake |

Two genuine defects were found and fixed, both in the *proper noun / borrowed term* class,
which the denylist did not cover:

| Defect | Location | Fix |
|---|---|---|
| `Leger` for the Quebec polling firm, while two other notes correctly write `Léger` | `content/blog/economie-jeu-somme-nulle-capitalisme.md` (2 occurrences) | `Léger`, and `leger` added to the denylist |
| `renoviction` unaccented and with the wrong gender (`un incitatif au renoviction`) | `content/blog/mythes-logement-abordable-montreal.md` | `un incitatif à la rénoviction`, and `renoviction` added to the denylist |

Deliberately **not** changed, because they are correct as written:

- `Quebec` and `Montreal` unaccented: every occurrence in FR prose is inside an English
  citation title or in the newspaper name *Montreal Gazette*.
- `Mondragon` (8x) vs `Mondragón` (2x): the corporation's official name carries the
  accent, but `Mondragon` is an accepted French form and is the dominant one here, so both
  are left in place. This is a style variant, not a defect.
- `Meta`, `General Motors`, `General Mining Law`, `Legal Analysis`, `Theory and Decision`,
  `Creative Commons`, `Metro`, `Pidgin Cooperative`: brand and citation names, unaccented
  by design.
- Verb and noun forms that legitimately need no accent: `il en prive`, `il se prive`,
  `tu te prives`, `la finance`, `une analyse`, `sous-paye`, `gratuite`.

### Method note (an error made and corrected during this pass)

The first corpus-consistency script reported "0 suspects". That result was meaningless:
the script skipped every word without an accent (`if key == lw: continue`) before grouping,
so the "unaccented form" side of every comparison was empty and it could never find
anything. The corrected script produced 235 candidates. Lesson: a checker that returns
the empty result must be validated against a known positive before its output is trusted.
Recorded in `../../docs/technical/improvement-log.md`.

## Known remaining work

- **Homographs.** The guard cannot detect an accent stripped from a word whose
  unaccented form is also valid French (`marche` / `marché`, `cote` / `côté`,
  `a` / `à`). Those require reading the sentence. Prefer a full read of any new
  note before publishing.
- **Repo-wide em-dashes.** All 784 em-dashes in `content/blog` (22 files, FR and
  EN) were normalized to ASCII hyphens on 2026-09-26 and the guard now blocks
  new ones. Other NFW files (`AGENTS.md`, some `docs/`) still contain em-dashes
  that predate the root rule; normalizing those is a separate cleanup.

## Related documents

- `docs/technical/encoding-reference.md` - the canonical NF encoding catalog
- `docs/technical/blog-content-management.md` - content workflow
- `../../docs/technical/improvement-log.md` - the incident entry
- `.agents/skills/encoding-handling/SKILL.md` - encoding-safe patterns
