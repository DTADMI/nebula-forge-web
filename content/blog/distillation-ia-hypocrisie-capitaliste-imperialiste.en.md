The scene has become a ritual. A Western lab accuses a Chinese competitor of having "stolen" its models. The word used is not "espionage" or "hacking": it is **distillation**. And behind the word lies a perfectly ordinary technique, a legal vacuum, and above all a question of power: **who owns the learning infrastructure?**

You have probably seen the accusation in your feeds. Here is what it hides.

This note explains distillation, the accusation, and the hypocrisy it reveals. It relies on dated facts and separates what is **confirmed** from what is **alleged**. And one thing must be said at the outset: **all** generative AI is trained on data taken - often **stolen** - from all users, artists and participants of the web, and on the **underpaid or unpaid** labour of people in the global South, **before** being distilled at all. "Theft" is therefore not the exception: it is the starting point.

**This is not an attack on AI.** AI is neither good nor bad: it is a **tool**, like the printing press, electricity or the engine. What this note denounces is the **hypocrisy** - a relation of power and ownership -, not the technique. The question is therefore not "for or against AI", but **who develops it, in which direction, and under what practices**. That choice is **human**, and the responsibility falls to us: to imagine, design and implement ethical practices **from creation to use**.

It complements [our piece on essentialism and AI](/blog/pensee-essentialisante-xenophobie-ia) and [the one on the online loud minority](/blog/minorite-bruyante-en-ligne-ia).

## What is distillation?

In machine learning, **distillation** means making a small model (the "student") learn from the outputs of a large model (the "teacher"). The student imitates the teacher: it becomes lighter, faster, cheaper, while approaching its performance. It is a **standard** technique, taught and used everywhere - to run a model on a phone, a laptop, a modest server.

It takes several forms: imitating the teacher's **probabilities**, training on **synthetic data** it produced, or - more crudely - collecting its **answers** to reuse them. It is this last version that labs call, when unauthorized, a "**distillation attack**."

## The accusation

On February 12, 2026, **OpenAI sent a memo to the US Congress** accusing **DeepSeek** of extracting its models' outputs (via third-party routers and obfuscated methods) to train its own systems. OpenAI spoke of "free-riding" on capabilities developed by US labs.

On September 3, 2026, according to CNBC, **Anthropic** pushed the accusation further, this time targeting **Alibaba**: in a letter to Senators Tim Scott and Elizabeth Warren (June 2026), the lab reportedly called the practice "the largest known distillation attack" on its Claude model.

Three things must be said. **One**: these allegations are **made by competitors**, not established by a court. **Two**: to date, **no distillation evidence has reached court** (legal precedents are "still forming"). **Three**: the target is not "China" as a bloc - it is a **geography of competition**, where DeepSeek is accused one day and Alibaba the next.

## The hypocrisy, in three moves

**1. Calling "theft" what one has done oneself on another scale.** The big labs trained their models on **massive amounts of public data** - web pages, books, images - without consent, invoking *fair use*. Then, when others learn from **their outputs**, they speak of theft. On July 2, 2026, Microsoft CEO **Satya Nadella** summarized the contradiction: it is "ironic" that model makers impose restrictive terms on distillation while granting themselves the right to learn from their users' data. His sentence is worth keeping: *"If learning flows in only one direction, economic value converges toward the owners of the learning infrastructure rather than the creators of the knowledge itself."*

**2. Banning - by contract - what cannot be banned by law.** Automated extraction of outputs is **prohibited by OpenAI's terms of service**, and its business agreement restricts using outputs to develop a competing model. That is a **confirmed** point. But a contract is not a law: it binds those who signed it, not humanity. And copyright itself does not settle it: the **BBC** sued Anthropic over its articles, **Reddit** sued over its data - but on **distillation** itself, nothing has been judged.

**3. Confusing law with monopoly.** Behind the vocabulary of theft lies an industrial reality: frontier training costs billions, so whoever owns the chips, the data centres and the data **owns the capacity to learn**. Distillation is how less wealthy actors **catch up**. Attacking it means defending a **rent**, not a property.

> **Go deeper: Ajax, or distillation from below**
>
> The best illustration of the stakes is not a laboratory, it is a YouTuber. **Felix Kjellberg (PewDiePie)** built **Ajax**, a local **9-billion-parameter** model based on **Qwen3.5-9B** (Apache 2.0 licence) and fine-tuned for his self-hosted workspace **Odysseus** (search, browsing, email, calendar, tool calls). Announced method: months of collecting usage traces, then **reinforcement training (GRPO)** on successful tasks, with synthetic data when real traces ran short; and **refusal ablation** via the *Heretic* tool - reducing blocks without removing all safety. He also says OpenAI **banned his account twice** during development, the first time for "distillation." **Essential nuance**: this point is **not confirmed** by OpenAI; what is confirmed is that its terms prohibit that kind of extraction. As of October 2, 2026, Ajax was still not downloadable, with no announced licence for the fine-tuned weights, no public benchmarks. What it teaches, nonetheless: **distillation is also a tool of sovereignty** - it lets individuals and small structures run an agent at home, without depending on a vendor. The same technical gesture is, depending on who does it, an "attack" or a liberation. It depends on **who owns the teacher**.
>
> - Popular AI, *Ajax local AI: PewDiePie's 9B Odysseus model explained*, 2026; AI Weekly, 2026; Qwen3.5-9B (Apache 2.0); Odysseus (AGPL-3.0-or-later).

> **Go deeper: what the law says (and what it does not)**
>
> Three questions must be separated. (1) **Copyright**: is training on works without authorization lawful? That is the ground of the BBC and Reddit suits against Anthropic - undecided. (2) **Contract**: does extracting a service's outputs violate its terms? Yes, for OpenAI, and that is the basis of the bans - but it binds only the user of the service. (3) **Competition and national security**: should access to frontier models be restricted? This has become a **lobbying argument** (OpenAI before Congress, Anthropic before the Senate), not a court decision. The blur is no accident: it lets **reputation and geopolitics** settle what law cannot. Meanwhile, the real question - **should data and capabilities be a commons or a private rent?** - remains open.
>
> - Reuters, *OpenAI says China's DeepSeek trained its AI by distilling US models*, February 12, 2026; CNBC, *Anthropic distillation battle turns to dark web, China concerns swell*, September 3, 2026; AI Trend Explorer, *AI Distillation Hypocrisy: Nadella Calls Out Labs*, 2026.

## The ethics, upstream: where did what we distil come from?

**No generative AI is clean.** All were trained on data **taken or stolen**: texts, images, music, code and personal data from all users, artists and participants of the web - without consent, licence or payment. And all also depended on human labour that was **underpaid or unpaid** to label, sort and "clean" that data. Distillation merely adds one more layer to that chain.

We debate the theft of **outputs** without looking at the **provenance** of what produced them. Before a model is distilled, it had to be trained - on what? Web content scraped without consent, books, images, code, often unpaid. **Distilling a model therefore means copying a work whose chain of ownership is already uncertain.** The analogy: a chef blames an apprentice for copying his recipe, when he himself built his repertoire in a library whose authors he never paid.

Three angles the debate skips:

1. **Provenance.** Training data includes copyrighted works (the **BBC** and **Reddit** suits against Anthropic), but also personal data and intimate content, without consent, traceability or benefit-sharing. A model is a **condensate** of all that.
2. **Labour.** Data "cleaning" is done by workers in the global South, underpaid to sift through violence and hate. A *Time* report (2023) documented **Kenyan workers paid about $2/hour** for OpenAI. The learning chain rests on a chain of **exploitation**.
3. **Purpose.** The same knowledge can be a **common** (local model, public service) or a **rent** (paid access). The technique does not decide: **ownership** decides.

And the pattern is **colonial**: raw material (data, labour) is extracted in the South, transformed in the North, and the finished product is sold back - while the local copy is called "theft." That is exactly the logic Nadella denounced in another form: *those who own the learning infrastructure* capture the value. The ethics of distillation therefore begins **before** distillation: with traceability, consent and payment for what - and those - who produced the knowledge.

## What we are told / The reality

### Myth 1: "Distillation is theft"

**What we are told**: learning from a model's outputs is stealing.

**The reality**: it is a **standard technique**, and the labs denouncing it use it internally. "Theft" assumes clear property; the law has not established it.

### Myth 2: "Western labs do not distill"

**What we are told**: only competitors cheat.

**The reality**: distillation is everywhere - to cut costs, speed up inference, deploy on small hardware. What changes is **who has the right** to do it, and at what price.

### Myth 3: "It is China versus the United States"

**What we are told**: it is a duel of blocs.

**The reality**: the accusations target DeepSeek **and** Alibaba, but the technique is global, and the data lawsuits (BBC, Reddit) target **Western** labs. The real split is between **owners** and **learners**.

### Myth 4: "Open source means open"

**What we are told**: a free model is a commons.

**The reality**: the **base** Qwen3.5-9B is Apache 2.0, but the **licence of Ajax's fine-tuned weights is not announced**. "Open" is verified in the licence, not in the speech.

## What we can draw from it

1. **Demand transparency of data and contracts.** One cannot discuss "theft" without knowing what was learned, where, and under what conditions.
2. **Treat data and capabilities as commons.** Public data, public compute, public models: the question is not technical, it is **political**.
3. **Support local models.** A 9B running on a consumer GPU is **sovereignty**: less dependence, more control, more privacy.
4. **Regulate the rent, not the copy.** What must be framed is the concentration of the learning infrastructure (chips, data centres, data), not learning itself.
5. **Refuse double standards.** Apply to labs the rules they invoke against others: consent, licence, payment to creators.
6. **Name imperialism.** When a dominant actor calls a poorer competitor's catch-up "free-riding," it is not about property: it is a **hierarchy** to be maintained.

## Neither technophobia nor technolatry: what is up to us

Two things must be sharply distinguished:

- the **technique** (learning from examples, compressing knowledge) - a **tool**, like writing, the printing press or electricity;
- the **direction** and the **use** - who decides, for what, and in whose interest.

Melvin Kranzberg put it in 1986: *"Technology is neither good nor bad; nor is it neutral."* Langdon Winner showed that technical objects **carry politics**: an architecture can favour concentration or deliberation. In other words: **AI is not the problem** - hypocrisy, rent and concentration are. The same model can serve to heal, translate or document endangered languages - or to surveil, lay off or manipulate. It is not the model that decides: it is **ownership** and **rules**.

There is therefore a **human responsibility**, and it is collective: to imagine, design and implement ethical practices **from creation to use**.

- **At creation**: traceability and consent for data, payment for creators and data-labelling workers, bias evaluation, documentation of limits.
- **In development**: transparency on sources and contracts, open licences, sobriety (a small model is often enough), refusal of surveillance and dark patterns.
- **At use**: shared benefit, data and capabilities treated as **commons**, **local and sovereign** models, a say for the people concerned.

Neither technophobia (AI = bad) nor technolatry (AI = salvation): the tool is what we make of it, and what we make of it depends on **who controls it** and on **a few rules**. This is the meaning of our own work around [ethical AI](/glossaire#ethical-ai) and [data commons](/glossaire#data-commons).

> **Simulator**: measure the effect of these choices (taxes, services, housing) with the [federal simulator](/simulateur-federal).

> **Further reading**
>
> - [NFW glossary: ethical AI](/glossaire#ethical-ai), [data commons](/glossaire#data-commons) and [media literacy](/glossaire#media-literacy).
> - [Nebula Forge: essentialist thinking and AI](/blog/pensee-essentialisante-xenophobie-ia), [pro-social, anti-extraction design](/blog/design-pro-social-anti-extraction-retention) and [dark patterns](/blog/dark-patterns-democratie-directive-premiere).
>
> - Melvin Kranzberg, *Technology and History: "Kranzberg's Laws"*, Technology and Culture, 1986; Langdon Winner, *Do Artifacts Have Politics?*, Daedalus, 1980.

## Explore in the simulator

Models, data and infrastructure can be designed as commons or as rents. In our [simulator](/simulator), activate the **digital commons** and **sovereignty** modules and see what a policy treating learning as a shared good changes.

The notions of commons, rent and technological dependence are defined in our [glossary](/glossaire).

> We do not call "theft" the act of learning. We call "rent" the act of owning what allows learning - and it is that rent, not the copy, that must be named.

---

**Sources**: Reuters, *OpenAI says China's DeepSeek trained its AI by distilling US models*, February 12, 2026 · FDD, *OpenAI Alleges China's DeepSeek Stole its Intellectual Property*, February 13, 2026 · CNBC, *Anthropic distillation battle turns to dark web, China concerns swell*, September 3, 2026 · AI Trend Explorer, *AI Distillation Hypocrisy: Nadella Calls Out Labs*, 2026 (quoting Satya Nadella, July 2, 2026) · law.asia and Winston Taylor, analyses of the OpenAI-DeepSeek case · Popular AI, *Ajax local AI: PewDiePie's 9B Odysseus model explained*, 2026 · AI Weekly, *PewDiePie Debuts Ajax...*, 2026 · Qwen3.5-9B (Apache 2.0), Odysseus (AGPL-3.0-or-later) · BBC and Reddit v. Anthropic (training-data suits).
