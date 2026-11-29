---
name: blog-writing-style
description: Write and revise Nebula Forge blog posts (NFW + QH) using evidence-based communication patterns grounded in cognitive psychology, neurobiology, and science communication. Use when writing, revising, translating, or auditing any blog post or long-form article so it captivates, explains complex topics, and is memorable - without manipulating.
---

# blog-writing-style

## Purpose

Produce blog notes that **captivate, explain, and are remembered** - backed by the science of communication, not intuition. This skill operationalizes `nebula-forge-web/docs/technical/blog-communication-strategies.md` (read it first for the full evidence base and sources). It applies to NFW blog posts (editorial, Marxist/anti-imperialist/decolonial, in `nebula-forge-web/lib/data.ts`) and QH blog posts (product/community, in `quest-hunt-web/lib/blog/posts.ts`).

## The Prime Constraint: captivate without manipulating

Our studio's Prime Directive is **"Don't Do Evil. Never Do Evil."** Our blog actively denounces *dark patterns*. So every technique here must pass one test:

> **Does this make the reader more lucid, or less?**

Curiosity, narrative, concrete examples, and framing that increase understanding are legitimate. Clickbait, manufactured FOMO, fear-mongering, and cherry-picking are forbidden - regardless of how effective they are. Captivation built on genuine relevance and curiosity, never on deception.

## Editorial stance (NFW only)

NFW posts are **truthful and objective about the facts, and explicitly partisan about the politics.** Not neutral, and not pretending to be. Epistemology: **Marxist, materialist, anti-imperialist, decolonial** (anti-fascism follows directly). "Not neutral" does NOT license fabrication, cherry-picking, or straw-manning - the position is defended with evidence, not despite it. Remove any disclaimer claiming the blog is "neutral" or "balanced between both sides". QH posts are product/community content and do not carry this stance.

**In practice (election and political notes especially)**: never present competing options as equally valid when they are not. State the preferred option plainly and explain why, explain why the alternatives are worse, and be explicit about the preferred option's own limits. Some positions are dangerous, and pretending otherwise "for balance" is a lie - and it abandons readers who don't read between the lines. Invite the reader to verify (simulator, sources) rather than demanding faith. Be honest and humble, never moralizing or condescending. Contextualize every label (e.g. "socialist", "decommodification") so it never appears as a dangling word without its reasoning.

## Research requirements (NF-BLOG-003)

Every note MUST be grounded in **fresh, sourced research that goes beyond the requester's examples**. The requester's examples are a starting point, never the ceiling.

- **Research pass before drafting**: at least one web research pass per note (multiple queries, multiple angles), before writing.
- **Go beyond the requester's examples**: if they cite Kyoto, also research Catalonia, Wales, the Māori language nests, the Dutch waterschappen, etc. Always seek counter-examples, comparative cases, historical precedents.
- **Fact-check every figure**: every statistic and factual claim MUST be checked against a source. Mark order-of-magnitude figures with `~` (e.g. `~42 G$/an`).
- **Broad, not thin**: multiple sources, multiple regions, multiple eras. A single example is insufficient.
- **Collect the worldwide, centuries-long record**: actively research **collectivist, emancipatory and alternative experiments across regions and eras** (self-management, commons, cooperatives, communal and collective land, redistribution, public ownership), **including their failures, costs and coercive variants**. On any social problem, a note MUST show what has been tried elsewhere and when, evaluate the outcomes, and state what should and should not be reproduced. One region and one era is not a research pass, and "the requester only listed X" is never a reason to stop at X.
- **Cite in the Sources footer**: every note ends with a `**Sources** :` footer listing the real, verifiable references.
- A note is **not complete** without this pass. This is a hard rule (NF-BLOG-003), not a suggestion.

## The 10 patterns

**Every blog post MUST use at least one of these patterns** (rule NF-BLOG-002). Most good posts combine 2-3. Full recipes in the strategy doc, section 3.

| # | Patron | Science | La recette en une phrase |
|---|---|---|---|
| 1 | **Accroche par écart d'information** | Loewenstein (1994), Gruber (2014) | Ouvrir par une question/statistique qui rend visible un vide de connaissance à combler |
| 2 | **Débunk réfutatif** (Ce qu'on nous dit / La réalité) | littérature refutation-texts | Nommer l'idée fausse, puis la corriger par les données, mythe par mythe |
| 3 | **Pont analogique** (concret → abstrait) | Gentner (1983), Thibodeau (2011) | Une image familière dont la structure relationnelle éclaire exactement l'idée abstraite |
| 4 | **Récit transportant** (personnage + arc) | Green & Brock (2000), Braddock & Dillard (2016) | Une personne, un arc situation→obstacle→transformation, combiné aux données |
| 5 | **Chiffre humanisé** (données à échelle humaine) | Paivio (1986), Freling (2020) | Chaque nombre reçoit un traducteur concret : "X fois plus que", durée ressentie, "sur 100" |
| 6 | **Problème → Agitation → Solution (PAS)** | Kahneman & Tversky (1979) | Problème réel, pourquoi il fait mal/va empirer, puis une alternative chiffrable |
| 7 | **Ancrage local** (et vous, ici, maintenant) | Trope & Liberman (2010) | Sur un sujet politique : relier l'exemple global à Montréal/Québec/"votre portefeuille" |
| 8 | **Sandwich mémoriel** (primauté-récence) | Murdock (1962) | Idées clés au début ET à la fin, milieu découpé en blocs courts titrés |
| 9 | **Cadrage "pourquoi ça vous concerne"** | NIH, Petty & Cacioppo (1986) | Répondre dès l'ouverture à "pourquoi moi je devrais lire ça" |
| 10 | **Simplicité exigeante** (langage clair) | Sweller (1988), Harp & Mayer (1998) | Phrases courtes, zéro jargon sans définition, zéro digression, chunking |

## The horizon rule: never close the door (NF-BLOG-007)

A note must not leave the reader with a diagnosis and no hold on the future. It names a mechanism, says who benefits, **and leaves at least one door open**: a stated possibility, a documented case that worked, a path. The scientific reason is in section 5.1 of `docs/technical/blog-communication-strategies.md`: action depends on the belief in one's capacity to act (Bandura 1997), repeated exposure to a situation without purchase produces learned helplessness (Seligman & Maier 1967), and naming the world only matters in order to act on it (Freire 1970).

**The rule is conditional, not universal.** Its perimeter:

| Article type | Rule | Why |
|---|---|---|
| Policy: economy, democracy and society, political philosophy, justice, work, urbanism | Applied | The reader can act on these objects; a defeatist close is a fault. |
| Culture and media, creation and method, announcements, health, general society | Not applied by default | A review, a project note or a method note owes no programme. |
| Solemn commemorative (mass violence, mourning) | Not applied | A commemoration is not an action plan; a hopeful exit glued onto it breaks the tone rule. |
| A note declaring `horizon: required` | Applied and reinforced | The author commits the text: it must carry a constructive block ("what has already worked", "what can be done", paths, proposals). |
| Named exemption (`scripts/horizon-exemptions.json`) | Not applied | Motivated case, one reason per note; a stale exemption fails the guard. |

**Never** assert, as your own verdict: "there is nothing to be done", "no solution exists", "hope is dead", "we are doomed". A quoted, attributed or immediately reversed formula is not a verdict, and the guard distinguishes them.

**Where solutions come from**: the worldwide, centuries-long record of what has already worked, with its failures and costs, incremented by what our tools now allow (deliberation at scale, simulation, cheap renewable energy). A case is cited with its limit, never as a poster.

Enforced by `scripts/check-blog-horizon.mjs` (in `pnpm check:blog`). It has three levels: a closing formula asserted as the verdict fails; a note declaring `horizon: required` without a constructive block fails; and every in-scope note must open at least one door. Notes written before the rule sit in `scripts/horizon-baseline.json`, a rewrite debt: the guard fails when an entry becomes compliant, so the floor can only rise.

## Anti-patterns (never do these)

- **Détail séduisant hors sujet** : une anecdote/pro référence pop-culture amusante mais non pertinente **réduit** la mémorisation du message central (Harp & Mayer 1998). La référence doit éclairer, sinon on la coupe.
- **Jargon non traduit** : tout terme technique se définit immédiatement, sinon le lecteur décroche.
- **Mur de chiffres** : jamais de tableau de 30 nombres bruts ; 3 chiffres humanisés valent mieux.
- **Analogie trompeuse** : vérifier que la métaphore mène à la BONNE conclusion (Thibodeau & Boroditsky 2011).
- **Fausse neutralité** : présenter "les deux côtés" à égalité quand un seul est étayé est une position déguisée.
- **Conclusion molle** : la fin est un des 2 moments les plus retenus ; jamais de platitude.
- **Clickbait rageur** : provoquer peur/colère sans tenir la promesse du titre = dark pattern, interdit.

## Engagement techniques

Beyond the 10 patterns, make the note **worth reading** (more than a newspaper):

- **ABT narrative (And, But, Therefore)**: a setup ("And"), a complication ("But"), a resolution ("Therefore"). Gives every section a mini-arc.
- **Curiosity gap / open loop**: open a question early and answer it later; make the reader *want* to keep reading.
- **A concrete person**: ground abstraction in one specific human (a renter at 40k$ paying 1 200$, a nurse, a gig worker) and trace what each choice does to them.
- **Analogy as bridge**: link the abstract to the familiar (one strong analogy per post).
- **Humility, not talking down**: write as if to an intelligent peer who disagrees; argue, never lecture. Anticipate and answer the strongest objection.
- **Take a position out loud, then invite verification**: state the conclusion, then give the reader the tools to check it (simulator, sources). Persuasion through evidence, not authority.

## Implementation checklist

When writing or revising a blog post, verify ALL of:

- [ ] Uses **at least one** of the 10 patterns (ideally 2-3; pattern 10 is transversal).
- [ ] Opens with a hook (pattern 1/4/7/9) in the first 3 sentences - never dry exposition.
- [ ] Every statistic is contextualized/humanized (pattern 5).
- [ ] Every technical term defined at first use (pattern 10).
- [ ] Every factual claim has a source in a Sources section.
- [ ] Every mention of another note carries its link (`/blog/...`): « une note dédiée » or « la note sur… » without a link is a dangling promise, not a reference (NF-LANG-014). The guard is `scripts/check-blog-references.mjs`.
- [ ] Every clarifying reference carries a link **and**, where a short definition exists, a hover/focus tooltip (NF-LANG-015): glossary terms via `/glossaire#...` (the `remarkBlogGlossary` plugin adds the tooltip), laws via their official page with a `title` (LEGISinfo, LégisQuébec, Légifrance, EUR-Lex), institutions and party acronyms via their reference page.
- [ ] Ends with a punch (quote, call, vision) - never a weak trail-off (pattern 8).
- [ ] **Political post only** (part of, or enriching, the political program): connects the topic to at least one genuinely relevant simulator module (NFW). Culture, media, creation and announcement posts are exempt - a forced policy simulator there is filler.
- [ ] FR and EN versions both exist and follow the same patterns (NF-BLOG-001).
- [ ] **Political post**: the Montreal/Quebec local connection is explicit (pattern 7). It is not required for culture, media, creation or announcement subjects.
- [ ] No seductive/off-topic details remain (anti-pattern 1).
- [ ] Paragraphs 2-4 sentences; bold key phrases; blockquotes for emphasis.
- [ ] Ethical line respected: the text makes the reader MORE lucid, not less.
- [ ] For NFW: truthful and objective, explicitly positioned - no false-neutrality disclaimers.
- [ ] Takes a clear position: names the preferred option and why, names why alternatives are worse, names the preferred option's own limits (no false balance).
- [ ] Meets the narrative floor (NF-BLOG-005): a lived or documented scene, a voice ("vous"/"on"), one stated limit or self-objection, one sustained metaphor, a close that returns to the opening.
- [ ] The close does not conclude in powerlessness (NF-BLOG-007): at least one door is open (a stated possibility, a documented case, a path), or the note is out of scope (culture, announcement, commemoration).
- [ ] If the note declares `horizon: required`, it carries a constructive block with sourced cases, each with its limit.
- [ ] Contextualizes every label ("socialist", "decommodification") - never a dangling term without its reasoning.
- [ ] Uses ABT + curiosity gap + a concrete person + one strong analogy.
- [ ] The dominant **tone register matches the subject** (matrix above), and the extremes are not mixed.
- [ ] At least **one lived scene or direct address** to the reader (immersion), where the subject allows it.
- [ ] At least **one moment of aimed humor** where the subject allows it; it targets the system/argument/power, never a dominated group.
- [ ] At most **one or two pop-culture references**, each illuminating the point; no gratuitous reference.
- [ ] Grave subjects (violence, genocide, mourning) carry **no humor, no emoji, no light pop reference**.
- [ ] Invites verification (simulator/sources) instead of demanding faith.
- [ ] Sources are diverse: multiple outlets + primary sources (party platforms, PBO, institutes), never a single centrist media.
- [ ] Every published source is verifiable by the reader: no internal path (`docs/...`, `scripts/...`, `.agents/...`, `AGENTS.md`) and no « note interne » in a Sources footer (NF-SRC-002). Publish the method note and link it, or cite the primary source. Guard: `nebula-forge-web/scripts/check-blog-public-sources.mjs`.
- [ ] Comparisons (parties, programs, options) use a table or short list - never a wall of dense prose.
- [ ] When revising an existing note, NO substantive information is dropped (preserve point-by-point comparisons, figures, and sources); improving clarity must not delete content.

## Reading architecture (NFW)

Writing quality includes the page shape. Choose the layout from `nebula-forge-web/docs/technical/blog-reading-architecture.md`: short notes use one measured column; structured analyses expose a section map; long analyses add a persistent desktop outline. Keep body lines near 66 characters, use 1.5-1.65 unitless line-height, left-align text, and separate paragraphs clearly. Use headings that announce ideas, short comparison tables, sourced charts with alt text, and blockquotes only when they add evidence or emphasis. Never add images, graphs, animations, or visual noise merely to break up a page.

The NFW article renderer derives reading time, heading anchors, a table of contents, long-form treatment, responsive table overflow, and image loading from the Markdown. Authors still need to write the headings, sources, alt text, and explanatory captions correctly.

### Spacing contract

- Keep one idea per paragraph; do not insert extra blank Markdown lines to create visual spacing.
- Use `##` for a new major idea and `###` for a subsection. A heading must introduce the paragraph that follows it, never stand alone at the bottom of a column.
- The renderer owns spacing: body `1rem` on narrow screens / `1.0625rem` on larger screens, line-height `1.68-1.7`, paragraph separation `1.25rem`, `h2` spacing `3.25rem / 1rem`, and `h3` spacing `2.25rem / 0.75rem` before/after.
- Do not solve a dense page by adding images, bolding every sentence, or shrinking the font. Split the idea, add a meaningful heading, list, quote, or table.
- Use a Markdown list when the text names separate items or steps. The renderer restores visible bullets/numbers and adds space between items. Use an italic blockquote (`> *...*`) only for a meaningful, accurately attributed quotation, followed by context.
- The desktop reading grid must use flexible tracks so the sidebar and the measured reading column fit within the viewport. Validate at 320 px and at a desktop width with browser tests.

## Evidence, tables, graphs, and illustrations

Separate three layers in every note: **evidence** (what a source establishes), **interpretation** (the inference drawn from it), and **editorial position** (the political conclusion). Do not present a heuristic such as ABT, a narrative device, or a cognitive theory as a universal law. Social, psychological, and anthropological findings are situated and probabilistic; name the population, context, date, uncertainty, and limits when they matter.

Use a table only for a small, explicit comparison. Give it column headers, a short accessible name, units, period, missing-value conventions, and a source. Keep prose out of cells when a list or separate subsection would be clearer. A wide table must remain scrollable on mobile and the surrounding prose must state the main finding.

Use a graph or illustration only when it carries information that prose cannot carry as well. Include a precise caption, source, axes, units, period, uncertainty, and a nearby textual description of the trend. Avoid 3D effects, truncated axes, decorative gradients, and color-only distinctions. Complex visuals require a useful text alternative and a longer description. Images of people and communities need context and credit; never use suffering as decoration.

The complete operational rules and the research sources are in `nebula-forge-web/docs/technical/blog-reading-architecture.md`.

## Tone registers - one register per text, chosen from the subject (NF-BLOG-004)

A single voice for every subject is what makes a blog monotonous. **Not every tone suits every text.** Pick the dominant register from the subject, then verify the dosage in section 7.2 and 7.7 of the strategy doc.

| Register | Typical subject | Humor | Pop reference | Immersion (2nd person, lived scene) |
|---|---|---|---|---|
| **Analytical sober** | budget, taxation, program comparison, method | No | Exceptional, only to illuminate | Neutral address, numbered examples |
| **Sharp rebuttal** | economic myths, disinformation | Irony aimed at the argument | One strong analogy | "You've heard that..." |
| **Absurdist satire** | dark patterns, gurus, fraud, kafkaesque bureaucracy | Yes - the system's absurdity staged | Yes, one per note | A present-tense everyday scene |
| **Warm immersive** | housing, work, love, friendship, lived health | A light touch possible | Rare | Strong: one scene, "you" |
| **Reflective essay** | alienation, language, desire, political philosophy | Rare, one jab | A work as conceptual support | Questions to the reader |
| **Historical narrative** | strikes, colonization, events | No | No | A character, a dated scene |
| **Solemn commemorative** | violence, genocide, mourning, colonialism | **Never** | **Never** | Testimony, gravity, no emoji |

A note keeps one dominant register; it may borrow a second briefly, but never mixes the extremes (satire and a funerary subject in the same text).

## Humor, pop culture, and immersion (the pathos layer)

Our notes are already strong on **logos** (sourced figures, tables, simulator) and **ethos** (verifiable sources, stated position, acknowledged limits). The weakest layer is **pathos**: a reader who understands but feels nothing does not share. The passages below expand this skill's own "Pop culture, analogies, and humor" guidance; the evidence is in section 7 of `blog-communication-strategies.md`.

**Humor that illuminates.** Research is nuanced: humor raises attention and source liking and can reduce counterarguing (Young 2008; Nabi et al. 2007), but its direct effect on persuasion is modest and conditional (2024 meta-analysis of six experiments; 2009 presence/recall study). Rules: aim every joke at **the system, the argument, or power, never at a dominated person or group** (punch up, never punch down); **state the absurd rather than denouncing it** - let it condemn itself ("on privatise les profits, on socialise les coûts - le beurre, l'argent du beurre, et la crémière"); one jab per section, never a cascade; if the joke needs explaining, cut it.

**Pop culture, used sparingly.** A film/anime/game reference is a **bridge to the known** and must serve as a relational model (pattern 3), not decoration: *Star Wars* (Death Star = destruction at a distance), *Fullmetal Alchemist* (equivalent exchange = labour, value, cost), *Matrix*, *Dune* (spice = oil). Constraints: it must illuminate exactly the point or it goes (seductive-detail effect, Harp & Mayer 1998); one or two per note maximum; avoid ephemeral memes because they date the text; make it understandable from context or add half a sentence of reminder, because an unknown reference excludes readers.

**Immersion by the second person and a lived scene.** Opening on a scene the reader has lived, in the present, addressed to "you" ("Vous avez déjà essayé de vous désabonner...") turns an abstraction into an experience; narrative perspective and direct address influence felt immersion (Sánchez Carrasco et al. 2024; pattern 4). Name the just emotion (anger at injustice, exhaustion at red tape, relief at a solution); translate every figure into a personal consequence (pattern 5); follow one concrete person; and avoid the gimmick - not every paragraph may start with "Vous".

**Combining all three.** Logos gives the **proof**, ethos gives the **trust**, pathos gives the **desire to read and act**. A logo-heavy text stays a report; a pathos-heavy text without evidence becomes propaganda. See the pathos/logos/ethos table in section 7.6 of the strategy doc.

## Dialogue and voices: a different genre (NF-LANG-010 is out of scope)

The blog is **not** fiction: it explains, it does not stage scenes, and the constitution's rule on conversation
(NF-LANG-010) **does not apply** to it - the author's call of 2026-11-12. A note may quote a voice when a voice is the
evidence (interview, testimony, dialogue in a narrative opening), and it owes nothing to a speech-share target. The rule
that survives here is NF-BLOG-005: tell it, do not only state it.

## The sentence carries one relation: `et` is not a connector (NF-LANG-011)

A note that reads as machine-made usually has the same disease as a machine-made chapter: **the sentence that appends instead
of connecting**. Two propositions joined by a cause, a concession or a consequence are joined by `et`, which says nothing, and
the relief is always the same: **cut the sentence, name the relation, and make the comment a sentence of its own**. `et`
remains correct in a **true list** - the test is reordering: if the items can be swapped without changing the thought, it is
an enumeration. The catalogue and the measures are in
`docs/creative/hpmor-sequel/10-prose-discipline.md` (the connective rule) and the guard is
`docs/creative/hpmor-sequel/scripts/audit-robotic.mjs`. This rule **applies to blog notes and articles**; the conversation
rule (NF-LANG-010) does not, because it is a rule about scenes.

The blog now measures it: `scripts/audit-blog-and-chains.mjs` counts the sentences with `et`/`and` + subject, keeps a
per-note baseline (`docs/technical/blog-and-chains-baseline.json`, tolerance 0.5 point) and fails when a note rises above
it. Measured 2026-11-28 before the pass: 26 % average and 50-60 % in the regional series; after the rewrite of the worst
notes: 20.9 % average. The target is HPMOR's 6.5 %, not the current ceiling. `--list` prints the notes still to rewrite.

### The micro-conclusion: a sentence that comments instead of informing (NF-LANG-018)

Cutting a sentence is not enough. The cut often leaves a short sentence that **repeats the previous subject and qualifies
it**: `The opposition has a history. That history is not the one we think.` The second sentence adds no information; it
comments the first. It is the most recognisable machine tic of the blog, and it is also the least natural French or
English.

Three remedies, in order of preference:

1. **The adjective.** `The opposition has a surprising history.` The adjective carries the qualification inside the noun
   phrase, and the sentence stays one.
2. **The relative.** `The opposition has a history that is not what we think.` The relation is named by `that`/`which`,
   not by a full stop.
3. **The fusion with a real connector.** `Le coût est réel, et il faut le regarder en face.` The second clause must add a
   consequence or a condition, not repeat the subject.

A signal: a sentence of **fewer than eight words** that starts with a demonstrative (`Ce`, `Cette`, `Cela`, `C'`, `That`,
`This`, `It`, `They`) and shares its main noun with the previous sentence. Read it as a defect, not as a rhythm. The list
is in `scripts/audit-blog-tics.mjs --micro`.

**In fiction, the quotation mark is not an exemption.** A line of dialogue may stack its `and` only if that cadence
belongs to a **documented voice**: the character sheet states the lexicon, the rhythm, what the character notices, what
they never say, how they react under pressure, and how they change. Without that sheet, a mouth that speaks in chains is
not a character; it is a form. The sheets exist (`docs/creative/hpmor-sequel/14-voice-grid.md`,
`docs/creative/22-voix-et-registres.md`). The detector measures **dialogue chains** separately from narration chains, and
`scripts/check-fiction-micro.mjs` refuses a rise. A declared cadence is still a reading decision, not a blank cheque.

## Voice and narration: tell it, do not only state it (NF-BLOG-005)

A note made of maxims and bullet lists is **a report, not a text**. Before the evidence, the reader needs a **scene, a voice, and an arc**. The author's previous blog (archived at `docs/reference/ancien-blog-darnaryelfantaisie/`) demonstrates seven working registers; the full analysis is in `ANALYSE-STYLES.md` and the operational rules are here.

The seven registers, and what each one contributes:

| Register | Model text | Device to reuse |
|---|---|---|
| **Moral tale (fable)** | *La Nature Humaine* | Refrain between sections, closing twist that reverses the opening image |
| **Reflective personal essay** | *Gentleman/Gentilhomme* | Stated self-objection ("on me dira que..."), one sustained metaphor, humble ending |
| **Participatory confession** | *Sujet intime: l'effet spectateur* | Direct address, situated anecdote, admitted uncertainty, a real question |
| **Lyrical / dreamlike prose** | *Reve et Fantaisie 1* | Short-burst sentences, controlled accumulation, leitmotif question |
| **Immersive fantasy** | *Falaise* | World built through felt detail, invented lexicon justified by use, POV of the non-hero |
| **Engaged poetry** | *Interrogations a ma descendance* | Anaphora as skeleton, direct question as close |
| **Satirical theatre** | *De Griots et d'Assassins* | Stichomythia, punch-up humour, contrast between comfort and the thesis |

**Mandatory minimum per note (the narrative floor):**

1. **One lived or documented scene** in the opening or first section, in the present where possible, addressed to the reader. No invented facts: a scene is either sourced, or an explicitly labelled reconstruction of public statements.
2. **A voice**: "vous" / "on" / "nous" at least once, so a person speaks, not an institution.
3. **One stated limit or self-objection** ("la limite de cette analyse", "on me repondra que..."). Honesty buys the right to a position.
4. **One sustained metaphor**, not a scattering. It must lead to the right conclusion (Thibodeau & Boroditsky 2011).
5. **A close that returns to the opening** and shows what changed, or a direct question left to the reader. Never a flat summary.

**Length is a choice, not a burden.** A note may be long only if the reader chooses the depth: the narrative body must be self-sufficient, and extra precision belongs in collapsible "Approfondir" blocks and in linked glossary / wiki pages (see `blog-reading-architecture.md`). Never solve "this is too short" by padding: add a sourced fact, a scene, or a linked page.

**Do not import the old blog's looseness.** The archive is a voice reference, not an editorial model. The seductive-detail effect still bans off-topic digressions (Harp & Mayer 1998), every factual claim still needs a source (NF-BLOG-003), and humour never targets a dominated group.

## Emojis (with parsimony, context-aware)

Emojis improve scannability and warmth - but ONLY where appropriate:

- **Appropriate**: structural/informative notes (a program, a glossary, a list of measures), myth-busting markers (✅ / ❌), CTA links (👉), one marker per section or list item in lighter articles.
- **Inappropriate**: serious or violent topics (femicides, violence, genocide, colonialism, fascism) - no emojis there, they would trivialize the subject.
- **Parsimony**: at most one emoji per heading or list-item group; never as decoration only; never a wall of emojis.

## When verification fails (draft, or explicit caveat + backlog)

When external research fails, an API key is missing, a page is unreachable (403, JavaScript, paywall), or a figure cannot be opened at the primary source, there are only two acceptable courses:

1. **Set the note to draft** (`status: draft`) until the essential facts are verified; or
2. **Publish with an explicit caveat**: a `> **Verification to complete: …**` block naming the unverified claims, the secondary source used, and the primary source targeted.

In both cases, **add a row to `docs/technical/blog-verification-backlog.md`** (article, claim, current source, how to verify, closure condition) and return to it as soon as research is available again. An unverified fact is never presented as certain (NF-RIGOR-002), and a missing verification is a **task**, not a conclusion (NF-DATA-001).

## EN/FR parity

- The English version is a **parallel text**, not a literal translation. Same rules, same patterns; jokes adapted (not translated), data presented differently if needed.
- Default locale is `fr` (Quebec French). EN is the explicit fallback, not the default. Quebec conventions: courriel, connexion, etc.
- **Terminology (NF-LANG-002):** in French, never write "américain" to mean only the United States - write "états-unien" (lowercase). Keep "américain" for the continent, with a prefix (latino-américain, nord-américain, interaméricain, Amérique du Nord). In English, "American" is correct for the United States.

## Files affected

- `nebula-forge-web/content/blog/*.md` - NFW blog content (FR primary + `.en.md`)
- `nebula-forge-web/lib/data.ts` - blog data access facade
- `quest-hunt-web/lib/blog/posts.ts` - QH blog content
- `nebula-forge-web/docs/technical/blog-communication-strategies.md` - full evidence base (canonical reference)
- This skill (root + project copies)

## Reference

- `nebula-forge-web/docs/technical/blog-communication-strategies.md` - the full scientific evidence base with DOIs
- Root AGENTS.md, sections NF-CI-002 (editorial stance) and documentation standards
- `nebula-forge-web/AGENTS.md` sections NF-BLOG-001 / NF-BLOG-002

## Architecture : un ajout se coud, il ne se colle pas (NF-LANG-003, regle du 2026-10-16)

Cette regle vaut pour **tout ecrit** - article de blogue, documentation,
procedure, ADR, README, contenu de quete, fiction - pas seulement pour les notes
de blogue. Sa formulation de reference vit dans la constitution
(`docs/technical/nf-constitution.md`, section Langue et ecriture) et son detail
dans `AGENTS.full.md` (section NF-LANG-003).

**Symptome a ne jamais produire** : une section neuve apres le bloc de sources,
ou une phrase d'ouverture du genre « L'article parlait de X. Il manquait Y. »
Ces deux marques disent au lecteur que la piece a ete rapportee apres coup.

**Procedure obligatoire** pour tout approfondissement, nouveau point de vue ou
nouvelle analyse :

1. **Relire le texte entier** avant d'ecrire une ligne : architecture, ordre des
   sections, ce qui est deja dit et ou.
2. **Decider de la place** : le nouvel element appartient souvent a une section
   existante, ou a une position precise du raisonnement (un troisieme cas se
   place apres les deux autres cas, pas en annexe).
3. **Restructurer si necessaire** : renumeroter, fusionner, deplacer, reecrire
   les transitions, voire reecrire l'article. C'est souvent le bon choix.
4. **Ne creer une section que si elle est la meilleure reponse** - jamais par
   facilite d'ajout.
5. **Terminer par les sources**, et verifier que le texte se lit d'un bout a
   l'autre sans couture visible.

**Garde mecanique** :

- `scripts/check-blog-content.mjs` echoue si une section suit le bloc de sources
  d'une note de blogue.
- `scripts/check-blog-verification.mjs` echoue si une note publiee porte un
  caveat sans ligne au registre, si le registre cite un slug inexistant ou une
  note sans caveat, ou si le caveat n'existe que dans une langue.
- `scripts/lib/blog-architecture.mjs` echoue sur une section apres les sources,
  une section substantielle apres le bloc de lecture final, ou un bloc de
  lecture final duplique.

Pour les autres types d'ecrits, la garde est la relecture integrale : aucune
section rapportee ne se detecte automatiquement hors du blogue, donc l'auteur
(ou l'agent) reste le dernier filet. Un texte annonce comme approfondi doit donc
etre **reorganise**, pas rallonge.


## Voix humaine : les pieges qui font lire une note comme une machine (NF-BLOG-006)

Le corpus a ete relu le 2026-10-19 contre la voix de l'ancien blog
(`docs/reference/ancien-blog-darnaryelfantaisie/ANALYSE-STYLES.md`). Trois defauts
font qu'une note **se lit mal** meme quand elle est exacte, sourcee et bien
structuree. Ce sont des interdits, pas des preferences.

### 1. Ne jamais s'appuyer sur une conversation hors page

Une note ecrite a partir d'un echange prive (clavardage, appel, debat) peut y
renvoyer sans le dire : « mon interlocutrice me repondait que... », « comme on me
l'a dit », « dans notre discussion », « l'argument de mon interlocuteur ». Le
lecteur n'a pas acces a cet echange. Le texte parait decousu, et il se lit comme
le resume d'un contexte absent.

**Regle : l'objection s'ecrit dans le texte.** « On me repondra que... »,
« L'objection est raisonnable : ... », « Une idee repandue veut que... ». La garde
`scripts/check-blog-offpage.mjs` (dans `pnpm check:blog`) echoue sur les
formulations qui nomment un echange hors page.

### 2. Pas de formules d'ouverture mecaniques

Les amorces toutes faites (« Separons tout de suite deux choses », « Prenons une
personne precise », « Voila pourquoi ») donnent a chaque paragraphe la meme
respiration. Elles sont le marqueur le plus visible d'un texte fabrique. **Varier
les entrees** : une phrase nominale courte, une question, une scene, une
concession. Une formule de temps en temps n'est pas interdite ; la repetition en
serie l'est.

### 3. Le gras et les puces ne remplacent pas le raisonnement

Une note qui empile des listes a puces et met une phrase sur deux en gras **saute
le raisonnement au lieu de le conduire**. Le gras marque l'essentiel, pas la
totalite. Une liste sert des elements distincts, jamais une argumentation
continue. **Paragraphes de 2 a 4 phrases, narratifs, qui s'enchainent.**

### La voix a retrouver (rappel operationnel)

- une **scene** avant l'idee, situee et concrete ;
- une **voix** : « je » quand le sujet le permet, « vous »/« on » pour adresser,
  jamais l'institution ;
- un **doute assume** (« suis-je trop romantique ? peut-etre » ; « la limite de
  cette analyse ») ;
- une **seule metaphore filee**, tenue jusqu'a la chute ;
- une **chute qui reprend l'ouverture** et montre ce qui a change ;
- des **phrases de longueurs variees** : une courte pour frapper, une longue pour
  derouler.

Et la contrepartie non negociable : la voix ne dispense jamais de la **source**
(NF-BLOG-003). Le relachement documentaire de l'ancien blog ne se copie pas.

### La recherche ne s'abandonne pas (NF-SRC-001)

Une note s'appuie sur des pages **ouvertes**, pas sur des resultats de recherche
non lus. Un `429`, un `403` ou un resultat vide se **reprend** (autre
fournisseur, autre formulation, page directe) avant d'etre traite comme une
reponse. Si la reprise est impossible dans la passe, la requete s'inscrit dans
`docs/technical/research-ledger.json` :

```
node scripts/nf-research-ledger.mjs --add --query "..." --reason "429 exa" --target content/blog/<slug>.md
node scripts/nf-research-ledger.mjs --resolve <id> --resolution "ce qui a ete trouve" --source <url>
```

Un fait non verifie se tait ou se declare dans une entree de verification. Un
angle editorial est permis ; un chiffre invente ne l'est pas.
