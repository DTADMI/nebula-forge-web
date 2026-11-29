---
id: vote-electronique-confiance
order: 266
title: "Vote électronique : ce que la machine promet, ce que la confiance exige"
titleEn: "Electronic voting: what the machine promises, what trust requires"
excerpt: "Le vote électronique promet rapidité, accessibilité et participation. Il déplace surtout la confiance : du dépouillement public vers un logiciel privé. Ce que les expériences brésilienne, indienne, estonienne et états-unienne montrent, et ce qu'un audit vérifiable exige."
excerptEn: "Electronic voting promises speed, accessibility and participation. Above all it moves trust: from a public count to private software. What the Brazilian, Indian, Estonian and US experiences show, and what a verifiable audit requires."
category: Démocratie & Société
date: 2026-11-29
status: published
slug: vote-electronique-confiance
---

Voting is a process of **trust**. We do not believe a result because a number is announced; we believe it because we can verify it. Electronic voting does not remove that requirement: it moves it, from a public count to private software.

This text describes what machines promise, what they actually do, and what a verifiable system requires. It does not claim that paper voting is perfect; it shows that replacing paper with software changes the nature of proof.

## Voting is not just a ballot

An election is a chain: registration, identification, ballot issuance, counting, proclamation, litigation. Trust rests on **cross-checks**: electoral lists, ballots, minutes, observers, appeals.

Paper is not magic. It can be stuffed, lost, miscounted. But it has a decisive property: it leaves a **physical trace** that people can count, recount and contest. Electronic voting replaces that trace with a digital record, whose verification depends on those who designed the system.

## What electronic voting promises

The arguments are real. Counting is faster, results arrive sooner, queues shrink, spoiled ballots are reduced, accessibility improves for people with disabilities, and participation may rise.

Machines can also reduce certain frauds: ballot stuffing, multiple ballots, transcription errors. In a huge country, manual counting is slow and costly; electronics can seem obvious.

The problem is not the promise. It is the **burden of proof**. An electronic system must demonstrate that it is correct, not merely assert it.

## What machines do, and what they do not

A voting machine records a choice, then counts it. It does not **verify** that the recorded choice matches the expressed choice, unless it produces a verifiable trace.

Three models exist.

**Direct-recording electronic (DRE)**: the voter presses a screen, the machine records the vote, and there is no paper ballot. Verification depends on the software.

**Paper trail (VVPAT)**: the machine prints a receipt that the voter can check before depositing it. The trace allows a recount, but only if it is actually kept and recounted.

**Paper ballot counted by machine**: the voter fills a paper ballot, and a scanner counts it. Paper remains the source of truth, and the machine speeds up counting. This is the model recommended by several reports, including *Securing the Vote* (National Academies, 2018).

The difference is political, not technical. In the first model, the proof is in the code; in the third, it is in the paper.

## Risks: audit, chain of trust, reproducibility

An electronic system concentrates risks.

**Software is invisible.** A voter cannot read the code, and a judge cannot verify a machine's behaviour without expertise. Proprietary software adds a layer of secrecy that makes contestation difficult.

**The chain of trust is long.** Manufacturer, assembler, installer, election official, technician: each step can introduce a flaw. A single compromised machine can alter a result without leaving a trace.

**Audit is difficult.** Without a paper trace, an audit cannot recount. With a paper trace, one must draw a random sample, compare it with the announced result, and repeat if the discrepancy exceeds a threshold. This is a **risk-limiting audit** (RLA).

**Reproducibility is weak.** Two machines of the same model can behave differently depending on software version, configuration or calibration. A test that passes once does not prove the machine is reliable.

**Attacks are documented.** In 2006, a Princeton team showed that a Diebold AccuVote-TS machine could be compromised by malicious software. The report did not prove that an election had been stolen; it proved that the machine could not rule it out.

## Experiences: Brazil, India, Estonia, the United States

**Brazil** has used electronic ballots since 1996, and voting has been fully electronic since 2000. The system is fast, and it has reduced certain frauds. It is also criticised for the absence of a paper trace verifiable by the voter, and for the concentration of control in the hands of the Superior Electoral Court.

**India** has used electronic voting machines (EVMs) since the 1980s, nationwide since 2004. The machines are simple, robust and suited to a huge country. Criticism concerns verifiability, traceability and the confidence of losing parties.

**Estonia** introduced internet voting in 2005. The country built a digital identity infrastructure, and online voting became common. The system is audited, but it depends on a centralised chain of trust, and it does not allow the voter to verify that their vote was counted as expressed.

The **United States** has seen both extremes: machines without a paper trace, and counties that adopted scanned paper ballots. The Help America Vote Act (2002) funded machine replacement, and successive reports recommended paper, audits and verification.

**Switzerland** experimented with e-voting in several cantons, then suspended some systems after audits. **New South Wales** used iVote for local elections, and the system experienced documented failures.

## Internet voting: even harder

Internet voting adds risks: the voter's software, the network, the server, authentication, coercion.

A personal computer can be infected by software that changes the vote before it is sent. The server can be attacked. Authentication can be spoofed. And remote voting can take place under pressure, in a context where the polling booth no longer exists.

Estonia responded with a strong identity infrastructure and audits. Other countries stepped back. The technical consensus is cautious: online voting may suit specific populations (expatriates, people with disabilities), but it does not replace in-person voting without very strong guarantees.

## What studies measure

Studies of electronic voting measure four things: **reliability** (error rates, failures), **security** (vulnerabilities, attacks), **verifiability** (paper trace, audit, proof) and **trust** (voter perception, acceptance of results).

Work on risk-limiting audits shows that a random sample of ballots can detect fraud with a known probability. Work on end-to-end verifiability shows that a system can produce a cryptographic proof that the voter can check. Work on "software independence" (Rivest and Wack, 2006) shows that a system must remain auditable even if its software is wrong.

The literature on trust shows that perception matters as much as technique: a perfectly secure but incomprehensible system can be rejected, and a fallible but transparent system can be accepted.

## Paths that exist

Documented cases show that electronic voting can be safer.

**Scanned paper ballots** preserve a physical trace, and allow a recount. **Risk-limiting audits** verify the result without recounting every ballot. **End-to-end verifiable** systems produce cryptographic proofs that observers can check. **Penetration tests** and **disclosure programmes** force manufacturers to fix flaws. **Citizen audits** and **observatories** make verification public.

These paths are not miracle solutions. They require resources, skills and political will. They nonetheless show that an electronic system can be **auditable**, and that trust can be built on proof rather than promise.

## What this text does not resolve

This text does not rank systems: contexts differ, and a system suited to one country is not suited to another. It does not prove that a particular machine was compromised: it shows whether verification is possible. It does not cover all voting methods: postal voting, proxy voting and advance voting have their own risks. It does not say which reform to adopt: the answer depends on the electoral system, resources and trust.

> **Go deeper: why paper remains the reference**
>
> A paper ballot is not safe because it is paper. It is safe because it can be **recounted** by people who do not trust each other. That is the property missing from machines without a trace: they can be correct, but no one can verify it without trusting the manufacturer. A verifiable system does not replace that property; it reproduces it by other means, and it must prove it.
>
> - On this mechanism: [the rules of the game](/blog/regles-du-jeu-ordre-social-naturalise-mondes-possibles).

> **Further reading**
>
> - [Left, right, centre](/blog/gauche-droite-centre-histoire-usages) - the words of political conflict.
> - [The 7 December by-elections](/blog/partielles-decembre-2026-centre-cout-gauche-scenarios) - what a vote changes.
> - [The voting guide](/blog/guide-vote-partielles-federales-decembre-2026) - reading an election.
> - [Glossary: imperialism](/glossaire#imperialism) and [colonialism](/glossaire#colonialism).

## Explore the simulator

Electronic voting does not only change counting: it changes **participation**. An accessible machine can reduce obstacles, and an opaque system can discourage. The [electoral simulator](/simulateur-electoral) lets you compare what a voting system produces on representation, and what a drop in participation produces on the same seats.

The cost of a system is also a choice: machines, audits, training, maintenance. The [federal simulator](/simulateur-federal) shows what investment in voting accessibility produces on participation, and what a cut produces on the same indicators.

**Sources**: National Academies of Sciences, Engineering, and Medicine, *Securing the Vote: Protecting American Democracy*, 2018, [report](https://nap.nationalacademies.org/catalog/25120/securing-the-vote-protecting-american-democracy) · Ariel Feldman, J. Alex Halderman and Edward Felten, "Security Analysis of the Diebold AccuVote-TS Voting Machine", 2006 · Ronald Rivest and John Wack, "On the Notion of Software Independence in Voting Systems", 2006 · Josh Benaloh, "Verifiable Secret-Ballot Elections", 1987 · Ben Adida, "Helios: Web-based Open-Audit Voting", 2008 · David Chaum et al., "Scantegrity II: End-to-End Verifiability for Optical Scan Election Systems", 2008 · Mark Lindeman and Philip Stark, "A Gentle Introduction to Risk-Limiting Audits", *IEEE Security & Privacy*, 2012 · Brazilian Superior Electoral Court, [electronic system](https://www.tse.jus.br/) · Election Commission of India, [electronic voting machines](https://www.eci.gov.in/) · Estonia, [i-Voting](https://www.valimised.ee/) · Help America Vote Act, 2002 · Verified Voting, [equipment database](https://verifiedvoting.org/) · Brennan Center for Justice, [reports on election administration](https://www.brennancenter.org/).
