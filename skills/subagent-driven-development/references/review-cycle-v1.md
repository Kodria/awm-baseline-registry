# Review cycle v1

This is the sole normative controller contract for review, fix and revalidation
cycles. It complements compact admission and Evidence Capsule v1; it does not
parse plans, create jobs, change fingerprints or replace either authority.

## Candidate and obligations

The controller establishes the candidate, plan identity, scope, declared roles
and current verification obligations before any dispatch. It freezes that
candidate while collecting an initial review round. Missing required evidence
must block; it does not authorize an exploratory review.

Preserve both independent slice reviews and global QA regardless of cost. Reuse evidence
only under the rules below. Apply the bounded reporting rules even when the task has no
performance criterion.

## Mechanical evidence

For **arbitrary commands**, consume a MechanicalRunEvidence receipt without
re-execution only when `awm evidence verify <receipt> -- <expected-argv…>`
reports `match` (expected argv after `--` is mandatory; omit → mismatch
fail-closed). Do **not** conflate MechanicalRunEvidence with `CycleEvidenceV1`
capsules from `awm evidence capture`.

For **sensors**, consume current `awm sensors run` provenance (`cached: true` /
fingerprint / digests / status) as the evidence substrate — sensors do not write
MechanicalRunEvidence. Equivalence that is absent, stale or not demonstrably
identical requires a real execution. Focused tests are not equivalent to a
complete gate merely because they pass. A `match` proves identity only: the receipt also has to report
success, so a matching receipt of a failed run proves nothing. Identify the producer that holds a current
result before repeating a run.

## Full suite frequency

Applies with every CLI version, unconditionally; the CLI does not enforce it.

- Round gate, for each implementation or correction round and for slice DONE: the slice's declared tests, the affected tests and the applicable checks below. Do not run the full suite.
- Use `awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast` only if it selects no full suite. A `sliceCommand` without `closureOnly` does not scope it: `--slice` still runs all of it.
- Choose by what each command would really select: the effective `fast` and `closureOnly` of every test-running sensor (its `.awm/sensors.json` entry, else the pack's default). `--fast` runs every `fast` sensor, including a test with `closureOnly: true`. Check the entire selection: one slow unscoped suite and another fast closure-only suite make both selectors unsuitable. Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate. Direct commands have no ratchet baseline: a finding is new only when the same command at `slice-start-sha` (in a scratch worktree) does not report it. To get a single sensor command back, the project may declare `closureOnly: true` on that test sensor in `.awm/sensors.json` (committed before the slice starts): `--slice` then skips it and keeps every other selected sensor, and the full no-flag run still executes it.
- With `--slice`, add `--base <slice-start-sha>` when a selected sensor runs `sliceCommand`. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate.
- Checks omitted in a round remain mandatory in the full no-flag `awm sensors run` on the candidate when sensors apply. Neither `--slice` nor `--fast` is closure evidence.
- Run the full suite once, on the candidate that will be sealed or QA'd. Repeat it only if that candidate changes.
- With no plan or QA ahead, the commit being delivered IS the candidate: before claiming it done or opening a PR, run the full suite once (a CI run of the same commit counts) and, when the repo declares sensors, one no-flag `awm sensors run`.
- A passing no-flag `awm sensors run` on the candidate commit counts as the full suite when its test sensor runs the whole suite (unscoped, no slice scoping applied), so the suite is not run twice; if there is no such sensor, run the suite.
- A repo whose `.awm/sensors.json` is absent, `opt-out` or `native-gate` declares no sensors: order no sensor run there; the full suite still applies.
- A change to code shared between slices brings the full suite forward; the report names that cause.
- A full-suite run by CI on the same commit counts: do not require a local repeat.
- Reviewers do not run the full suite by default; one that does says why.

## Review cut and deferred findings

- **RF-4.1 — First round:** WHEN a role's first review verdict for the frozen
  candidate contains accepted findings, require correction of all of them before
  that role can be clean for the slice.
- **RF-4.2 — Re-review:** WHEN a role is in a re-review (second or later round
  on the same slice obligation), open another fix/re-review loop only for
  **blocking** findings (RF-4.6). Record all other findings as **deferred**
  ledger entries (`awm ledger add --deferred` with a reason), not discarded.
- **RF-4.3 — Round ceiling:** AFTER three total rounds for a role on the same
  slice (first review + up to two further cycles), defer remaining
  **non-blocking** findings with durable reason `round-ceiling`, allow the
  slice to advance, and do not BLOCK an unattended plan waiting for a live
  owner decision.
- **RF-4.4 — Blocking never defer:** IF any blocking finding remains open for
  the slice, do **not** advance that slice until it is fixed and revalidated,
  regardless of round ceiling.
- **RF-4.6 — Blocking mapping:** use existing ledger fields only — an entry is
  blocking when `class=seguridad` **or** `severity=blocker` (covers security,
  externally false result, and red mechanical gate via those fields). Do not
  invent a parallel taxonomy. Ambiguous or missing `class`/`severity` on a
  finding that would otherwise defer SHALL be treated as blocking until
  clarified (fail closed — never silent drop).

## Finding reconciliation

Collect received reports for the frozen candidate before correcting. Deduplicate
only confirmed identical defects, not file:line alone: two defects at one line
remain separate. Group a correction only when cause, related surfaces and shared
test boundary are confirmed. Retain a finding → fix → test → new verdict mapping
for every finding; unconfirmed common cause means separate groups.

## Administrative repair

When a valid received report contains a ledger-entries collection with complete
received fields for an entry (identity, verdict, finding or win polarity, class, signature,
severity, description and reference when applicable) but lacks its ledger
record, the controller repairs only that administrative record and verifies it
with ledger list. It must not re-review code or invent a reviewer verdict.
Without explicit ledger-entries, incomplete report fields require clarification
and remain open; the controller must not infer them from a template.

## Coherent fix groups

A coherent group receives focused RED/GREEN tests and all applicable current
gates once for its new candidate, not once per finding or line. The full suite is not one of those gates
(see Full suite frequency). Do not mix an
unrelated refactor with a confirmed defect group. Every accepted finding remains
open until its mapped correction and verification are current.

## Independent revalidation

A fresh independent specification reviewer and a fresh independent code-quality
reviewer cover the delta, prior findings, dependencies and introduced defects.
Public, security-or-robustness, root-configuration or uncertain-cross-cutting
impact requires the full relevant applicable scope. Each affected role obligation
needs a current verdict; focal revalidation never transfers another role's
verdict automatically.

## Invalidation

A changed candidate or changed fingerprint invalidates an old PASS as current
evidence. Commit, staged-index or code changes are not exempt. Reconciliation
requires a new current verdict for each affected obligation; an unchanged
environment, network or persistence failure does not itself alter a code verdict.

## Acceptance order

The implementer report is never acceptance. Specification review comes first and code-quality review
after it, from two reviewers that are different from each other and from the implementer.

## Native verdict contract

Applies only to a run that negotiated a protocol
(`../../development-process/references/quality-cycle.md`). Otherwise keep the previous formats: no
reservation, header or verdict line.

Before each dispatch reserve it, with the argv of its kind below, run as `awm <argv>` (add `--provider` and
`--session` outside Claude Code). The implementer takes no `--implementer`; a review names who implemented.

<!-- AWM:DISPATCH-ARGV v1 -->
```json
{
  "implementation": ["cycle","reserve","--run","RUN_ID","--kind","implementation","--scope","SCOPE"],
  "review": ["cycle","reserve","--run","RUN_ID","--scope","SCOPE","--phase","PHASE","--role","ROLE","--lens","LENS","--round","ROUND","--implementer","IMPLEMENTER","--plan","PLAN_PATH"],
  "capsule": ["cycle","capsule","--run","RUN_ID","--role","ROLE","--lens","LENS","--dispatch","DISPATCH","--plan","PLAN_PATH"]
}
```

A slice review uses the slice ID as `SCOPE` with `PHASE` `build`. A QA track over the whole branch needs
`--phase qa --scope branch`; no other scope covers it at the seal. The capsule adds `--slice <id>` or
`--branch`, and for `design-fidelity` one `--design <path>` per artifact. `IMPLEMENTER` is `parent` or the implementation `dispatchId`. Slice reviews and fidelity take no
lens: drop `--lens LENS`. Every other QA panel name has its `ROLE` and `LENS` in
`../../post-implementation-qa/deep-review-prompt.md`, Reservation names. Reservation and capsule take the same `--lens`.
`ROUND` is 1 for the first review of an obligation (phase, role, lens and scope) and one more for each new review of that same obligation.
Only a later review of the same obligation replaces its verdict, so two reviewers dispatched in parallel never share all four, and each is a different identity.
The printed header `AWM-DISPATCH/1 <dispatchId>` is the first line of the delegated prompt, the implementer's included.
When Codex returns `taskName`, pass that exact value as `task_name` as well. Never substitute it for the child ID.

Every reviewer, also through Handback and also with no findings, ends with exactly one line. The
implementer never emits it.

```text
AWM-VERDICT/1 {"dispatchId":"4aea672b-b36a-40fc-9c95-9af44685a201","result":"clean","findingIds":[]}
```

`dispatchId` is the reserved UUID v4, not this example. At most 4096 UTF-8 bytes and exactly those three
keys. `result` is `clean` (no findings), `changes-requested` (with references) or `interrupted` (no
approval). `findingIds` holds up to 32 distinct IDs of 1-96 characters `[A-Za-z0-9._:-]`: the report ID,
or `F1`, `F2` by order in that dispatch; reference only required corrections and keep admissible minor
observations in the report and ledger. `NEEDS_CONTEXT` keeps its three lines, carries no verdict line and
leaves the obligation pending.

Separate that line in memory before reading the compact or QA JSON format. A body with issues and a
`clean` block is rejected. Prompts never write receipts or declare identities or assurance: only the CLI
writes `.awm/evidence/cycles/<runId>/verdicts/<dispatchId>.json`, from the return the host captured for
that child (Claude Code subagent hooks, `awm hooks cursor-subagent-stop`, or
`awm cycle verdict --parent-thread` on Codex). Read it with `awm cycle verdict --run <id> --dispatch <id>`.
A delayed transcript is not a reason to redispatch. Wait for the original return. A missing verdict always blocks: presence or a declaration without a verdict satisfies no required review.
When the CLI supports `cycle verdict --declare`, a completed native task with no capture channel
(`capture: missing` or `native-capture-unavailable`) can use the original result once:
`awm cycle verdict --declare <actual-child-id> --run <id> --dispatch <dispatchId>` (add `--session <id>` for Cursor).
Use the same host session. Supply the original review including its terminal line via stdin, without saving it.
For an implementation only, supply the completed child ID and no verdict. Never invent a child ID or an outcome.
A declared result is never natively accredited. Report its limitation and keep the same independent reviewers,
order and candidate. Only a current accepted clean verdict clears a review. Rejection, pending capture,
stale results or a conflict still block. Never use declaration to replace a failed review, journal or managed dispatch.
On a CLI without this option keep the previous native requirement and report the limitation once.
Do not launch another model, request credentials or retry the review to obtain a stronger attestation.

## Failure classification

Classify failures as product, plan, missing context, environment, currentness,
publication, persistence or administrative metadata. For unchanged code, repair
and repeat only the affected gate. A failure must not cause an extra
implementer/reviewer dispatch without a new diagnostic or changed obligation.

## Bounded measurement

At complete or blocked, report dispatches, reviews, fix rounds, mechanical runs,
administrative repairs, context fallbacks and reopening causes separately.
Durations come only from durable timestamps (ledger `ts`, MechanicalRunEvidence
`durationMs`) — never from an LLM clock (RF-5.1). IF any single gate's duration
is ≥ 30% of that slice's total measured time OR ≥ 20 minutes, include an
explicit warning naming the gate and durations (RF-5.2). Unavailable counts or
durations remain unavailable. Persist only bounded IDs, verdicts and
provenance; never persist prompt, source or unrestricted response bodies.
