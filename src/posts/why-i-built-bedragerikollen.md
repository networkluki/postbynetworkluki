---
title: Why I built Bedrägerikollen
category: Articles
excerpt: A prototype for spotting the warning signs of social engineering in calls, texts, emails and links.
published: 2026-11-29
published_time: 21:12
read_time: 4 min
image: why-i-built-bedragerikollen.webp
---

[Bedrägerikollen](https://theinfo.nu/products/bedragerikollen/) is a prototype fraud risk check. You choose what you received (a text or email, a phone call, a link or an advert), paste or describe it, and the tool explains which warning signs it found and what it cannot determine.

## Where the idea came from

The idea came to me on a walk. I was thinking about a person who had called me and said I needed to open BankID. I knew immediately that something was wrong. BankID is a personal electronic identity: a signature in BankID is a legally binding act performed by me, for me. A legitimate bank, authority or support desk never needs you to approve a BankID request because they called you.

That call followed a well-known pattern. The attacker does not break into a device or crack a password. They manipulate a person into performing the authentication on their behalf, which defeats strong authentication by design. I wanted a tool that makes this pattern visible at the moment it matters.

## The threat model

Most attempts follow the same three steps, regardless of channel:

- **Build trust.** The attacker claims to represent a bank, the police, support or someone close to you.
- **Create pressure.** Urgency, fear or secrecy makes it harder to pause and check with someone else.
- **Push for an action.** Money, one-time codes, BankID approval or remote access to your device.

The channels differ: vishing over the phone, phishing and smishing by email and text, impersonation of friends, and fake technical support. Caller ID and sender names can be spoofed, so a familiar number or name proves nothing about who is on the other end. The check is therefore built around the situation and the requested action, not around the identity the sender claims.

## How the check works

- **Rule-based signals.** The core assessment uses simple, documented rules that look for recurring warning signs in the content and in what you were asked to do.
- **Risk scores, not probabilities.** A score reflects the warning signs found. It is not a percentage or a calibrated probability, and too little information is reported as insufficient evidence rather than as safe.
- **Optional link reputation.** Up to three complete URLs can be checked against Google Web Risk. Only the addresses are sent, never the rest of the message, and the tool never opens a submitted link.
- **Optional AI explanation.** An external AI model can help interpret the content. It is opt-in, clearly labelled as sending data to a third party, and shown separately from the rule-based result.

## Privacy by design

The prototype keeps no search history. Users are asked to remove personal identity numbers, passwords and one-time codes before submitting anything. A quick note feature for keeping track of a call or message stays in the browser and is never sent to the AI service. Every external lookup is a deliberate choice by the user, not a default.

## Honest about its limits

A tool like this can create false confidence if it overstates what it knows. Bedrägerikollen assesses the situation, not the person: a result never identifies a phone-number holder as a criminal, and an unknown number or a link with no match is not automatically safe. It is an extra check, not a guarantee.

Whatever the result, the safest response stays the same. Hang up, do not approve BankID or share codes at someone else's request, and contact the organisation yourself through a number you have verified independently.

Unexpected call → Pause → Verify independently.

For me, Bedrägerikollen brings together security, systems thinking and a practical goal: helping people take a moment and check first.
