---
title: Verifying the Integrity of 30 FRA Challenge Files
category: Articles
excerpt: Project Spider Web, entry 001: why research material is preserved and checked against published SHA-256 values before analysis, and what a matching checksum does and does not prove.
published: 2026-12-08
published_time: 19:05
read_time: 8 min
image: project-spider-web-evidence-integrity.webp
---

*Project Spider Web — Research Journal · 001 — Digital Evidence Integrity*

## Introduction

Project Spider Web is my AI-assisted security research project. Its material is the set of 30 challenge files from the public [FRA challenge](https://challenge.fra.se/). The project is independent: it is not affiliated with, endorsed by or certified by FRA, and it has not been peer-reviewed.

This first entry covers the step that comes before any analysis: establishing that the material being studied is the material that was published. It describes the method and aggregate results. It contains no challenge solutions, answers or challenge-specific details.

## The problem

Any conclusion drawn from a file is only as reliable as the file itself. If a download is corrupted, altered later or replaced by a modified copy, every finding built on it inherits that error, and nothing in the later analysis will reveal it.

Research material also tends to drift. Files are copied, unpacked and opened by different tools over weeks of work. Without a fixed reference point, it becomes impossible to say afterwards whether a result came from the original material or from something derived from it.

In this project the question was concrete. The publisher's index, retrieved on 29 November 2026, listed 30 challenge files. The project already held 21 of them from earlier work and acquired the remaining nine from the publisher's host. Old and new material had to be shown to match the same reference before any of it was processed.

## My thought process

I approach complex problems as a spider web rather than a single straight line. Each thread represents a possible approach, and each connection represents an opportunity to discover something new. I call this Spider Web Thinking.

It is a methodology I have proposed, not a proven or superior one. The project's own comparison of methods could not distinguish differences in correctness or completeness: every group reached the ceiling, and the manipulation check failed under the protocol. The test results described here should therefore not be attributed to the method. What it does is shape how the research is organised:

- **Exploring alternative approaches** instead of committing early to one path.
- **Separating hypotheses from evidence**, so an idea is never recorded as a fact.
- **Recording unsuccessful investigations**, because a dead end is also a result.
- **Connecting related observations** across different parts of the material.
- **Preserving reproducibility**, so each thread can be followed again later.
- **Questioning earlier conclusions** when new evidence appears.
- **Using independent verification** rather than trusting a single source.
- **Recognising uncertainty and limitations** openly.

A web only holds if its anchor points hold. Here the anchor point is the original material, which is why integrity verification comes first.

## Research objectives

The objectives for this part of the project were:

1. Check every challenge file against the publisher's listed size and SHA-256 value before processing it.
2. Show that the check detects a change, rather than assuming it does.
3. Preserve earlier research material and be able to show that it has not changed.
4. Keep the check deterministic and repeatable.

## My hypothesis

The working hypothesis was that all 30 challenge files held by the project were identical to the versions listed by the publisher, and that a deterministic SHA-256 comparison would both confirm this and expose any deviation.

## Security considerations

Integrity, authenticity and correctness are three different properties, and the project treats them separately:

- **Integrity** means a file has not changed relative to a reference value. A matching SHA-256 digest supports this.
- **Authenticity** means a file comes from the source it claims to come from. A hash alone cannot show this. It is only as trustworthy as the channel the reference value came from.
- **Correctness** concerns research findings. A verified file says nothing about whether an analysis of it is right.

A matching checksum also says nothing about safety. A malicious file has a perfectly valid hash. Integrity verification does not replace treating the material as untrusted input, which is the subject of the second entry in this journal.

## Research methodology

The workflow builds on basic evidence-handling principles from digital forensics:

- **Use a fixed reference.** The final integrity test compares against the sizes and SHA-256 values in a stored copy of the publisher's page.
- **Verify before processing.** The nine newly acquired files were checked against their published sizes and digests before the new material was processed.
- **Compare deterministically.** No sampling and no thresholds: each file either matches exactly or it does not.
- **Include a negative control.** A check that cannot fail proves nothing, so the test also hashes a deliberately modified input.
- **Preserve earlier work.** Earlier research files are compared against a recorded baseline to show that they have not changed.

SHA-256 is a widely standardised cryptographic hash function. Changing even a single bit of the input produces a completely different digest, and no practical way is publicly known to construct a different file with the same SHA-256 value.

Not all 30 challenge files are archives. Most are ZIP or tar.gz archives, and one is a standalone file. The integrity check treats them all the same way: as bytes compared against a published digest.

## AI-assisted implementation

The project is a collaboration between me and an AI model, Claude Mythos, and the division of work matters for how the results should be read.

My contributions were the Spider Web Thinking concept, the research objectives and questions, the scope and authorisation, the safety rules, the verification requirements, the instruction to preserve unsuccessful findings, and the decisions about continuing and publishing.

Claude Mythos carried out the inventory and the acquisition of the new files, the technical investigation, the implementation and execution of the tests, the analysis, the statistics and the documentation. The hashing and comparisons described here were performed by the AI within the requirements I set.

## Testing and verification

The integrity test in the project's final examination works as follows:

1. Hash each of the 30 challenge files with SHA-256.
2. Compare each digest with the value from the stored publisher page.
3. Modify one byte of one input in memory, hash it again and confirm that the digest no longer matches.

The modification happens in memory only. No original file is changed on disk.

A separate preservation test compares the project's earlier research material against a recorded baseline of 4,658 files by path, size and digest.

## Results

The research records report the following:

- In the first-stage integrity record, dated 29 November 2026, all 30 challenge files matched their published sizes and SHA-256 digests, and no file had to be quarantined.
- In the final examination, all 30 files were hashed and none differed from the published values. The one-byte change in memory was detected. The test passed.
- All 30 challenge files were investigated at least once during the research.
- The preservation test found no additions, removals or changes among the 4,658 baseline files. It also passed.

Within the limits described below, this supports the hypothesis: the files analysed are identical to the files the publisher listed, and the check detects a change.

## Limitations

- **The reference has no signature.** The published values come from the publisher's page as fetched once, and that page is not signed. A match shows agreement with that page, not a proven chain of trust back to the publisher.
- **A match is not safety or correctness.** A matching digest does not show that a file is harmless, who authored it, or that any challenge solution or research finding is correct.
- **One negative control is not a proof.** The modified input shows that this check detects this change. It is not a demonstration of SHA-256's security properties.
- **Coverage is not exhaustiveness.** "Investigated at least once" describes coverage of the captured index, not an exhaustive examination of every file.
- **The preservation test has gaps.** File timestamps were not compared, and a change that was reverted between two checks would not be detected. It is not a full forensic chain of custody.
- **The same AI wrote and ran the tests.** The final examination reports 34 of 34 tests passed across 46 completed executions and one incomplete execution, with earlier failures retained. The tests were written and revised by the coordinating AI. Some revisions widened what counted as a pass and were later narrowed again, and not all revised tests have had a fresh independent comparison. No external reproduction of these tests has been established.
- **Not peer-reviewed.** The project has not been reviewed by independent researchers.

## Lessons from the Research

The verification is only meaningful because its scope is narrow. "30 of 30 matched" covers integrity relative to one unsigned reference page, and nothing more. Keeping integrity, authenticity and correctness apart makes the claim smaller, but also easier to defend.

The negative control carries as much weight as the positive result. Showing that a check can fail is what gives its successes meaning.

The limitations are part of the result. An unsigned reference, missing timestamp comparison and tests written by the same AI that did the research all define how far the conclusion can be trusted.

## Conclusion

Before Project Spider Web analyses a file, it establishes that the file is the one the publisher listed. All 30 challenge files matched their published SHA-256 values, the deliberately modified input was detected, and earlier research material was shown to be unchanged against its baseline.

That is a foundation, not a conclusion. The next entry looks at the question that follows: how to handle material that is verified but still untrusted, without putting the analysis environment at risk.

Preserve → Hash → Compare → Analyse.
