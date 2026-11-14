The scene has become a ritual. A Western lab accuses a Chinese competitor of "stealing" its models. The word used is not espionage or piracy: it is distillation. And behind the word lie a perfectly banal technique, a legal vacuum, and above all a question of power: who owns the learning infrastructure?

You may have seen the accusation pass through your news feeds. Here is what it hides.

This note explains distillation, the accusation, and the hypocrisy it reveals. It relies on dated facts and distinguishes what is confirmed from what is alleged. And one thing must be said from the outset: all generative AI is trained on data taken, often stolen, from all users, artists and participants of the web, and on the badly or unpaid work of people in the South, even before being distilled. Theft is therefore not the exception: it is the starting point.

This is not an attack on AI. AI is neither good nor bad: it is a tool, like printing, electricity or the engine. What this note denounces is hypocrisy, a relation of power and property, not the technique. The question is therefore not "for or against AI", but who develops it, in what direction, and according to what practices. And that choice is human, and the responsibility falls to us: to imagine, design and implement ethical practices from creation to use.

It complements [our note on essentialism and AI](/blog/pensee-essentialisante-xenophobie-ia) and [the one on the noisy minority online](/blog/minorite-bruyante-en-ligne-ia).

## What is distillation?

In machine learning, distillation means teaching a small model, the student, from the outputs of a large model, the teacher. The student imitates the teacher: it becomes lighter, faster, cheaper, while approaching its performance. It is a standard technique, taught, used everywhere, to run a model on a phone, a laptop, a modest server.

It takes several forms: imitating the teacher's probabilities, training on synthetic data it produced, or, more crudely, collecting its answers to reuse them. It is this last version that labs call, when it is not authorised, a distillation attack.

## The accusation

On February 12, 2026, OpenAI sent a memo to the US Congress accusing DeepSeek of extracting the outputs of its models, via third-party routers and obfuscated methods, to train its own systems. OpenAI spoke of free-riding on the capabilities developed by US labs.

On September 3, 2026, according to CNBC, Anthropic pushed the accusation further, this time pointing at Alibaba: in a letter to senators Tim Scott and Elizabeth Warren, in June 2026, the lab is said to have called the practice the "largest known distillation attack" against its model Claude.

Three things must be said. One: these allegations are made by competitors, not established by a court. Two: to date, no proof of distillation has succeeded in court, legal precedents are still forming. Three: the target is not China as a bloc, it is a geography of competition, where DeepSeek is accused one day, Alibaba the next.

## The hypocrisy, in three stages

Calling theft what you did yourself on another scale, first: the big labs trained their models on massive amounts of public data, web pages, books, images, without consent, invoking fair use. Then, when others learn from their outputs, they speak of theft. On July 2, 2026, Microsoft CEO Satya Nadella summed up the contradiction: it is "ironic" that model makers impose restrictive conditions on distillation while granting themselves the right to learn from their users' data. His phrase is worth keeping: if learning flows in only one direction, economic value converges toward the owners of the learning infrastructure rather than toward the creators of knowledge itself.

Banning by contract what cannot be banned by law, next: automated extraction of outputs is prohibited by OpenAI's terms of use, and its enterprise contract restricts using outputs to develop a competing model. That is a confirmed point. But a contract is not a law: it binds those who signed it, not humanity. And copyright does not settle it: the BBC sued Anthropic over its articles, Reddit sued over its data, but on distillation itself, nothing has been judged.

And confusing right with monopoly, finally: behind the vocabulary of theft lies an industrial reality, cutting-edge training costs billions, so whoever owns the chips, the data centres and the data owns the capacity to learn. Distillation is the means by which less wealthy actors catch up with that lead. Attacking it means defending a rent, not a property.

> **Go deeper: Ajax, or distillation from below**
>
> The best illustration of the issue is not a laboratory, it is a YouTuber. Felix Kjellberg (PewDiePie) built Ajax, a local model of 9 billion parameters, based on Qwen3.5-9B (Apache 2.0 licence) and fine-tuned for his self-hosted workspace Odysseus, search, browsing, email, calendar, tool calls. Announced method: months of collecting usage traces, then reinforcement training (GRPO) on successful tasks, with synthetic data when real traces were lacking, and an ablation of refusals via the *Heretic* tool, which reduces blocks without removing all safety. He also says OpenAI banned his account twice during development, the first time for "distillation". Essential nuance: this point is not confirmed by OpenAI; what is confirmed is that its terms of use prohibit that type of extraction. As of October 2, 2026, Ajax was still not downloadable, with no announced licence for the fine-tuned weights, no public benchmarks. What it teaches, all the same: distillation is also a tool of sovereignty, it lets individuals and small organisations run an agent at home, without depending on a provider. The same technical gesture is, depending on who does it, an "attack" or a liberation. It depends on who owns the teacher.
>
> - Popular AI, *Ajax local AI: PewDiePie's 9B Odysseus model explained*, 2026; AI Weekly, 2026; Qwen3.5-9B (Apache 2.0); Odysseus (AGPL-3.0-or-later).

> **Go deeper: what the law says (and what it does not)**
>
> Three questions that get confused must be separated. Copyright: is training on works without authorisation lawful? That is the ground of the BBC and Reddit suits against Anthropic, unresolved. Contract: does extracting a service's outputs violate its terms? Yes, for OpenAI, and that is the basis of the bans, but it binds only the user of the service. And competition and national security: should access to cutting-edge models be restricted? That has become a lobbying argument, OpenAI before Congress, Anthropic before the Senate, not a court decision. The blur is not an accident: it allows handling through reputation and geopolitics what cannot be handled through law. And meanwhile, the real question, should data and capabilities be a commons or a private rent, remains open.
>
> - Reuters, *OpenAI says China's DeepSeek trained its AI by distilling US models*, February 12, 2026; CNBC, *Anthropic distillation battle turns to dark web, China concerns swell*, September 3, 2026; AI Trend Explorer, *AI Distillation Hypocrisy: Nadella Calls Out Labs*, 2026.

## Ethics, upstream: where did what we distil come from?

No generative AI is clean. All were trained on data taken or stolen: texts, images, music, code and personal data from all users, artists and participants of the web, without consent, without licence and without payment. And all also depended on underpaid or voluntary human labour to label, sort and "clean" that data. Distillation only adds a layer to that chain.

We debate the theft of outputs without looking at the provenance of what produced them. Before a model is distilled, it had to be trained, on what? Web content scraped without consent, books, images, code, often without payment. Distilling a model therefore means copying a work whose chain of ownership is already uncertain. The analogy: a chef reproaches an apprentice for copying his recipe, when he himself built his repertoire in a library whose authors he never paid.

Three angles the debate skips over.

Provenance, first: training data includes protected works, the BBC and Reddit suits against Anthropic, but also personal data and intimate content, without consent, without traceability and without benefit-sharing. A model is a condensation of all that.

Labour, next: data cleaning is done by workers in the global South, underpaid to sort violence and hatred. *Time*'s 2023 report documented Kenyan workers paid about $2 an hour for OpenAI. The learning chain rests on a chain of exploitation.

And purpose, finally: the same knowledge can be a commons, local model, public service, or a rent, paid access. The technique does not decide: property decides.

And the pattern is colonial: raw material, data, labour, is extracted in the South, transformed in the North, sold back as a finished product, and local copying is called theft. This is exactly the logic Nadella denounced in another form: those who own the learning infrastructure capture the value. The ethics of distillation therefore begins before distillation: with traceability, consent and payment for what, and those, who produced the knowledge.

## Four beliefs to set down

### "Distillation is theft"

Learning from a model's outputs would be stealing. Yet it is a standard technique, and the labs that denounce it use it internally. Theft assumes a clear property; yet the law has not established one.

### "Western labs do not distil"

Only competitors would cheat. Yet distillation is everywhere, to cut costs, speed up inference, deploy on small hardware. What changes is who has the right to do it, and at what price.

### "It is a China against United States affair"

It would be a duel of blocs. Yet the accusations target DeepSeek and Alibaba, but the technique is global, and the data suits, BBC, Reddit, target Western labs. The real cleavage is between owners and learners.

### "Open source means open"

A free model would be a commons. Yet the Qwen3.5-9B base is under Apache 2.0, but the licence of Ajax's fine-tuned weights is not announced. "Open" is verified in the licence, not in the speech.

## What we can draw from it

Demand transparency of data and contracts, first: we cannot discuss theft without knowing what was learned, where, and under what conditions.

Treat data and capabilities as commons, next: public data, public compute, public models. The question is not technical, it is political.

Support local models, again: a 9B running on a consumer graphics card is sovereignty, less dependency, more control, more privacy.

Regulate the rent, not the copy, next: what must be framed is the concentration of learning infrastructure, chips, centres, data, not learning itself.

Refuse double standards, again: apply to the labs the rules they invoke against others, consent, licence, payment of creators.

And name imperialism, finally: when a dominant actor calls a less wealthy competitor's catch-up "free-riding", it is not a question of property, it is a hierarchy it wants to maintain.

## Neither technophobia nor technolatry: what is up to us

Two things must be clearly distinguished: the technique, learning from examples, compressing knowledge, a tool like writing, printing or electricity; and the direction and use, who decides, for what, for whose benefit.

Melvin Kranzberg formulated it in 1986: technology is neither good nor bad, nor is it neutral. Langdon Winner showed that technical objects carry politics: an architecture can favour concentration or deliberation. In other words: AI is not the problem, hypocrisy, rent and concentration are. The same model can serve to heal, translate or document endangered languages, or to surveil, dismiss or manipulate. It is not the model that decides: it is property and rules.

There is therefore a human responsibility, and it is collective: to imagine, design and implement ethical practices from creation to use.

At creation, first: traceability and consent of data, payment of creators and labelling workers, bias evaluation, documentation of limits.

In development, next: transparency about sources and contracts, open licences, sobriety (a small model is often enough), refusal of surveillance and dark patterns.

And at use, finally: shared benefit, data and capabilities conceived as commons, local and sovereign models, a right of scrutiny for the people concerned.

Neither technophobia, AI equals evil, nor technolatry, AI equals salvation: the tool is what we make of it, and what we make of it depends on who controls it and on a few rules. This is the meaning of our own work around [ethical AI](/glossaire#ethical-ai) and [data commons](/glossaire#data-commons).

> **Further reading**
>
> - [NFW glossary: ethical AI](/glossaire#ethical-ai), [data commons](/glossaire#data-commons) and [media literacy](/glossaire#media-literacy).
> - [Nebula Forge: essentialising thought and AI](/blog/pensee-essentialisante-xenophobie-ia), [pro-social anti-extraction design](/blog/design-pro-social-anti-extraction-retention) and [dark patterns](/blog/dark-patterns-democratie-directive-premiere).
> - Melvin Kranzberg, *Technology and History: "Kranzberg's Laws"*, Technology and Culture, 1986; Langdon Winner, *Do Artifacts Have Politics?*, Daedalus, 1980.

## Explore in the simulator

The choice is not technical: it is political. The [federal simulator](/simulateur-federal) models what a society that treats knowledge, data and capabilities as commons rather than rents changes.

> A chef does not reproach his apprentice for copying a recipe he himself built in a library never paid for. It is not the model that decides: it is property and rules. And those, for their part, are up to us.

---

**Sources**: Reuters, *OpenAI says China's DeepSeek trained its AI by distilling US models* (February 12, 2026) ([DOI 10.4324/9781315259697-21](https://doi.org/10.4324/9781315259697-21), chapitre) · CNBC, *Anthropic distillation battle turns to dark web, China concerns swell* (September 3, 2026) · AI Trend Explorer, *AI Distillation Hypocrisy: Nadella Calls Out Labs* (2026) · Popular AI, *Ajax local AI: PewDiePie's 9B Odysseus model explained* (2026) · AI Weekly (2026) · Qwen3.5-9B (Apache 2.0) · Odysseus (AGPL-3.0-or-later) · *Time*, *Exclusive: OpenAI Used Kenyan Workers on Less Than $2 Per Hour* (2023) · BBC and Reddit v. Anthropic (training-data suits) · Kranzberg, *Technology and History* (1986, [DOI 10.2307/3105385](https://doi.org/10.2307/3105385)) · Winner, *Do Artifacts Have Politics?* (1980).
