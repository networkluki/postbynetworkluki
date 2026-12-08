---
title: Designing a Secure Archive Analysis Workflow
category: Articles
excerpt: Project Spider Web, entry 002: why unknown research archives are treated as untrusted input, inspected before extraction, and what the tests do and do not show.
published: 2026-12-08
published_time: 19:05
read_time: 8 min
image: project-spider-web-secure-archive-analysis.webp
---

*Project Spider Web — Research Journal · 002 — Secure Archive Analysis*

## Introduction

Project Spider Web is my AI-assisted security research project, built around the 30 challenge files from the public [FRA challenge](https://challenge.fra.se/). The project is independent: it is not affiliated with, endorsed by or certified by FRA, and it has not been peer-reviewed.

The [first entry](/blog/project-spider-web-evidence-integrity) showed that all 30 files match their published SHA-256 values. This entry covers the next question: how to open archives whose integrity is confirmed but whose contents are still unknown. It describes general defensive techniques and aggregate results, not challenge solutions or challenge-specific details.

## The problem

A verified archive is not a safe archive. A checksum shows that a file has not changed, not that its contents are harmless. A security challenge is built to contain things that are unusual, hidden or deliberately tricky, so its archives have to be handled as untrusted input.

Archives are a classic attack surface, because extraction writes files to disk based on names and metadata chosen by whoever built the archive. Well-known problems include:

- **Path traversal.** An entry named with ../ sequences can be written outside the intended directory and overwrite files elsewhere. This class of bug is often called Zip Slip.
- **Absolute paths.** An entry that names a full path from the filesystem root can target a location the analyst never intended.
- **Windows drive paths.** An entry that starts with a drive letter can escape the target directory on Windows, even if it looks harmless on Linux.
- **Conflicting filenames.** Two entries that resolve to the same output path can silently overwrite each other, so what lands on disk is not what was inspected.
- **Symbolic links.** A link inside an archive can point anywhere, and a later entry written through it can end up outside the target directory.
- **Device and special files.** Files that represent hardware or kernel interfaces have no place in research material and can cause unexpected behaviour when created or read.

## My thought process

I approach complex problems as a spider web rather than a single straight line. Each thread represents a possible approach, and each connection represents an opportunity to discover something new. I call this Spider Web Thinking.

It is a methodology I have proposed, not a proven or superior one. The project's own comparison of methods could not distinguish differences in correctness or completeness, so the results below should not be attributed to it. For this part of the project, the most relevant threads are:

- **Exploring alternative approaches**: considering each way an archive entry can misbehave, not only the most familiar one.
- **Separating hypotheses from evidence**: a defence counts as working only once a test has shown it.
- **Connecting related observations**: integrity verification and safe extraction are two connected threads, not one.
- **Recognising uncertainty and limitations**: stating clearly what has not been tested.

## Research objectives

The objectives for this part of the project were:

1. Treat every research archive as untrusted input.
2. Keep the scope to the public challenge material.
3. Do not execute programs or scripts supplied with the material.
4. Examine an archive's contents before anything is written to disk.
5. Back the extraction safeguards with automated tests, including cases that must be rejected.

## My hypothesis

The working hypothesis was that an extraction tool that lists and checks an archive before extracting it would accept a normal archive and reject each of the tested attack patterns.

## Security considerations

**Inspection before extraction.** Once a malicious entry has been written, the damage may already be done: a file outside the target directory has been overwritten, or a link has redirected later writes. Checking afterwards can only report the problem. Checking beforehand can prevent it.

**No execution of supplied programs.** Running an unknown binary or script hands control to whoever wrote it, and no amount of archive validation protects against that. Supplied programs and scripts in the material were not executed.

Beyond these documented decisions, there are general principles that a workflow like this should aim for. They are design goals here, not properties that have been independently audited in the project's source code:

- **Allowlisting**: accept only what is expected, a regular file or directory with a relative path inside the target directory, rather than trying to list everything that is forbidden.
- **Fail-closed behaviour**: when an archive does not pass inspection, nothing is extracted.
- **Least privilege**: analysis should run with no more access than it needs.

## Research methodology

The security review describes the following controls in the project's extraction tool:

- The archive's contents are listed before anything is extracted.
- Paths, links, special files, duplicate or conflicting names and size limits are checked.
- Extraction goes to a new destination directory.

The nine newly acquired challenge files were processed in separate working directories. Not all of them are archives: one is a standalone file that needs no extraction.

A separate working directory is not a sandbox. The project's own analysis scripts ran under the user account on the host machine, and no disposable virtual machine was used.

## AI-assisted implementation

The project is a collaboration between me and an AI model, Claude Mythos, and the division of work matters for how the results should be read.

My contributions were the Spider Web Thinking concept, the research objectives and questions, the scope and authorisation, the safety rules, the verification requirements, the instruction to preserve unsuccessful findings, and the decisions about continuing and publishing.

Claude Mythos carried out the inventory and acquisition, implemented the extraction tool, did the technical investigation, wrote and ran the tests, analysed the results, and produced the statistics and documentation.

## Testing and verification

The extraction safety test in the project's final examination works as follows:

1. Construct seven synthetic test archives in a temporary directory: one benign archive and six that each contain one attack pattern.
2. Ask the project's extraction tool for its verdict on each.
3. Inspect the extracted working trees of the new challenge material for containment, links, and member counts that match the inventory.

The seven test archives are synthetic fixtures built for the test.

## Results

The research records report the following verdicts:

- **Benign archive:** accepted.
- **Path traversal:** rejected.
- **Absolute path:** rejected.
- **Windows drive path:** rejected.
- **Duplicate or conflicting filename:** rejected.
- **Symbolic link:** rejected.
- **Device or special file:** rejected.

The inspection of the extracted working trees found no problems, and the test passed. One fixture was accepted and six were rejected, as required. The benign case matters as much as the rejections: a tool that rejects everything would pass every hostile case and still be useless.

## Limitations

These results show that the extraction tool handled seven specific fixtures as required. They do not show that the workflow is completely secure, and they do not show that every variation of each attack was tested.

The test record itself states that rejection of unknown formats and the size limits were not exercised in this test. Beyond that, the following are not established by this test, which means neither that the controls are missing nor that they are present:

- **Resource exhaustion**, such as decompression bombs.
- **Hard links**, which are a separate entry type from symbolic links.
- **Name collisions that depend on the filesystem**, such as names that differ only in letter case or Unicode normalisation.
- **Nested archives**, where a safe outer archive contains an unsafe inner one.
- **Vulnerabilities in the archive parser itself**, which the tool relies on to report entries accurately.
- **Time-of-check to time-of-use races**, where a file changes between inspection and extraction.
- **Execution isolation**: analysis scripts ran under the user account on the host, without a virtual machine.

There are also limitations in how the results were produced:

- **The same AI wrote and ran the tests.** The final examination reports 34 of 34 tests passed across 46 completed executions and one incomplete execution, with earlier failures retained. The tests were written and revised by the coordinating AI. Some revisions widened what counted as a pass and were later narrowed again, and not all revised tests have had a fresh independent comparison. No external reproduction of this test has been established.
- **Not peer-reviewed.** The project has not been reviewed by independent researchers.

## Lessons from the Research

Defensive work becomes measurable when each safeguard has a test that is designed to be rejected. Six rejected fixtures and one accepted fixture are concrete evidence. A general claim that something is secure is not.

The boundary between documented controls and general principles needs to be explicit. Inspection before extraction and the rule against executing supplied programs are documented. Allowlisting, fail-closed behaviour and least privilege are goals that have not been independently audited.

What remains untested is part of the result. Size limits, unknown formats, resource exhaustion, parser flaws and execution isolation mark where further work would start.

## Conclusion

Project Spider Web treats challenge archives as untrusted input, even after their integrity has been verified. Archives are listed and checked before extraction, extraction goes to a new directory, and supplied programs are not executed. In the final examination the extraction tool accepted a benign archive and rejected all six attack fixtures.

That is a tested baseline, not a guarantee. The untested properties listed above are the next threads in the web.

Verify → Inspect → Extract or reject.
