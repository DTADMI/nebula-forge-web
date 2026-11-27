---
id: sondages-synthetiques-ia-opinion
order: 255
title: "Synthetic polls: when you ask a model for opinion"
titleEn: "Synthetic polls: when you ask a model for opinion"
excerpt: "Language models conditioned on a demographic profile produce answers that look like survey responses. The promise is immense, and so is the risk: manufacturing opinion without voters, and confusing a model's fidelity with the validity of a measurement."
excerptEn: "Language models conditioned on a demographic profile produce answers that look like survey responses. The promise is immense, and so is the risk: manufacturing opinion without voters, and confusing a model's fidelity with the validity of a measurement."
category: Démocratie & Société
date: 2026-11-26
status: published
slug: sondages-synthetiques-ia-opinion
---

It is possible to produce a poll without interviewing anyone. You give a language model a profile ("woman, 45, employee, suburb, votes left"), you ask it a voting-intention question, and it answers. By repeating the operation on thousands of profiles, you obtain a distribution that looks like that of a classic poll.

The technique has a name: **silicon sampling**, proposed in 2023 by Lisa Argyle and her colleagues in *Political Analysis*. It promises to reduce cost, duration and non-response. It also raises a question that the profession is only beginning to address: **what is a poll that interviews no one?**

This text describes the technique, what it shows, what it does not show, and what it risks manufacturing. It complements [The polling problem](/blog/probleme-sondages-elections) and the [catalogue of vices](/blog/catalogue-vices-sondages), which deal with the classic poll.

## 1. The promise: asking a model instead of a voter

The idea is simple. A language model has been trained on billions of texts, including political debates, articles and forums. It has therefore learned associations between profiles and opinions. If you ask it to answer "as a 45-year-old employed woman", it will produce a plausible answer for that profile.

By repeating the question on thousands of profiles, you obtain a **synthetic distribution**. It can be produced in a few hours, without fieldwork, without follow-up, without refusals. For an institute, that is a considerable saving. For a researcher, it is a way to test hypotheses at scale.

The promise is therefore double: **cheaper** and **faster**. It is also political: a synthetic poll can be produced by an actor who does not have the means of an institute, and published as if they did.

## 2. How it works: conditioning

Silicon sampling does not ask the model to "think" in place of a voter. It gives it a **profile** and a **question**, and asks for an answer.

The profile may contain age, sex, education, occupation, region, political orientation, religion, income. The model then produces an answer, and the aggregation of answers gives a distribution.

Quality depends on three things: **algorithmic fidelity** (does the model reproduce the associations observed in human data?), **coverage** of profiles (do the profiles used resemble the population?), and **stability** (does the model give the same answer to the same question?).

## 3. What Argyle's study shows

The 2023 study compares the answers of a language model conditioned on demographic profiles with the answers of real respondents. It shows that the model reproduces **some** distributions, notably on political and social questions, and that it can be "biased" in one direction or the other depending on conditioning.

The authors speak of **algorithmic fidelity**: the model reproduces the associations between profiles and opinions present in its training data. That is not the same as validity: a model can reproduce a false association, or a true association in a context that is no longer its own.

The study matters because it opens a method, and because it is honest about its limits. It does not say that the model replaces the poll; it says that it can **simulate** certain aspects, provided one verifies.

## 4. What it does not show

Three limits are decisive.

**Representativeness.** A language model is trained on texts, and available texts do not represent the population. They overrepresent educated, connected people who write. A "60-year-old worker" profile is therefore a **construction** of the model, not an observation.

**Causality.** A model reproduces correlations, not behaviours. It can say that a profile votes left, but it does not say why, or what would make it change. Yet a poll often serves to understand a **movement**, not only a snapshot.

**Stability.** Models change, versions change, prompts change. A synthetic distribution is not reproducible in the same way as a poll, because the model is not a fixed instrument.

## 5. The risks: manufacturing opinion

The main risk is not technical, it is political. A synthetic poll can be presented as a real poll, and produce an **opinion that does not exist**.

Three scenarios are possible.

**The mock poll.** An actor produces a synthetic poll, publishes it with a margin of error, and uses it to weigh on a debate. The public does not know that no one was interviewed.

**Circularity.** A media outlet picks up a synthetic poll, another cites it, and the figure becomes a media reality. It is the same mechanism as for a classic poll, but without the costs that limit production.

**The disappearance of the respondent.** If institutes replace part of their surveys with models, the voice of real people disappears from the measurement, and with it the possibility of discovering an unexpected opinion.

## 6. What the profession says

Institutes are cautious. Some test models for internal uses (pre-testing questionnaires, generating hypotheses), and refuse to present them as polls. Others sell "AI polls" to clients, without always saying what they measure.

Professional associations do not yet have a specific standard. AAPOR has a transparency initiative, and ESOMAR a code, but they were written for surveys of people. A synthetic poll does not fall into either category.

**The normative vacuum is the real problem.** A technique can be useful and dangerous; what decides is the rule that frames it. Today, there is no rule.

## 7. Comparative table

| Aspect | Classic poll | Synthetic poll |
| --- | --- | --- |
| Respondents | Real people | Simulated profiles |
| Cost | High | Low |
| Delay | Days or weeks | Hours |
| Refusals | Many | None |
| Representativeness | Constructed and verifiable | Constructed and unverifiable |
| Traceability | Sample, method, notice | Model, version, prompt |
| Regulation | Law, Commission, AAPOR | No specific standard |

## 8. What this text does not settle

This text does not say that synthetic polls are useless. They can serve to test questionnaires, generate hypotheses, simulate scenarios that no one can fund. Nor does it say that they are always false: on some questions, they reproduce known distributions.

It leaves a question open, and it is more interesting than the answer. Why would a society that distrusts classic polls accept polls that interview no one? The answer is not in the technique. It is in cost: a figure produced without fieldwork is a figure that anyone can produce, and that is precisely what makes it seductive.

## Explore in the simulator

A model that simulates opinion is not a model that simulates a policy. The [federal simulator](/simulateur-federal) allows you to test what a tax or a spending would change in incomes, and the [municipal simulator](/simulateur-municipal) takes the question to the scale of a city. The note on [the polling problem](/blog/probleme-sondages-elections) describes the classic poll, and the [catalogue of vices](/blog/catalogue-vices-sondages) gives the checklist.

> **Go deeper**: [The polling problem](/blog/probleme-sondages-elections) for the classic method, and [The polling industry](/blog/industrie-sondage-propriete-clients-conflits) for the production chain.

> **Further reading**:
>
> - [The polling problem](/blog/probleme-sondages-elections)
> - [The catalogue of polling vices](/blog/catalogue-vices-sondages)
> - [The polling industry](/blog/industrie-sondage-propriete-clients-conflits)
> - [The glossary: media literacy](/glossaire#media-literacy)
> - [The federal simulator](/simulateur-federal)

**Sources**: Lisa P. Argyle et al., "[Out of One, Many: Using Language Models to Simulate Human Samples](https://www.cambridge.org/core/journals/political-analysis/article/out-of-one-many-using-language-models-to-simulate-human-samples/035D7C8A55B237942FB6DBAD7CAA4E49)", *Political Analysis*, 2023 ([arXiv](https://arxiv.org/abs/2209.06899)) · AAPOR, "Transparency Initiative" · ESOMAR/ICC, international code · Law no. 77-808 of 19 July 1977 ([Legifrance](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000522846)) · Asher, *Polling and the Public*, 2016 · Bon Pote, "[La vérité derrière les sondages](https://www.youtube.com/watch?v=RXmOVYeoGz4)", 2026.
