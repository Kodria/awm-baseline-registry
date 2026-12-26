---
name: verification-before-completion
version: "1.9.2"
license: Apache-2.0
description: Use when about to claim work is complete, fixed, or passing, before committing or creating PRs - requires running verification commands and confirming output before making any success claims; evidence before assertions always
---

# Verification Before Completion

## Overview

Claiming work is complete without verification is dishonesty, not efficiency.

For a routed final-reviewer obligation, read
`../subagent-driven-development/references/model-routing-v1.md`. Verify the
current full-role envelope, applied acknowledgement, and bounded observation;
missing, mismatched, or unknown custody blocks completion.

**Core principle:** Evidence before claims, always.

**Violating the letter of this rule is violating the spirit of this rule.**

## The Iron Law

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

If you haven't run the verification command in this message, you cannot claim it passes.

## The Gate Function

```
BEFORE claiming any status or expressing satisfaction:

1. IDENTIFY: What command proves this claim?
2. RUN: Execute the FULL command (fresh, complete)
3. READ: Full output, check exit code, count failures
4. VERIFY: Does output confirm the claim?
   - If NO: State actual status with evidence
   - If YES: State claim WITH evidence
5. ONLY THEN: Make the claim

Skip any step = lying, not verifying
```

## After QA closed

Docs, retro and finishing reuse QA's last full run: cite it (commit and verdict) as the evidence for test and
sensor claims and launch neither; the one exception is the receipt run of `finishing-a-development-branch`
Step 4.1. Fresh evidence there is reading what you changed. A technical change voids that run: return to
execution and QA.

## Common Failures

| Claim | Requires | Not Sufficient |
|-------|----------|----------------|
| Tests pass | Test command output: 0 failures | Previous run, "should pass" |
| Linter clean | Linter output: 0 errors | Partial check, extrapolation |
| Build succeeds | Build command: exit 0 | Linter passing, logs look good |
| Bug fixed | Test original symptom: passes | Code changed, assumed fixed |
| Regression test works | Red-green cycle verified | Test passes once |
| Agent completed | VCS diff shows changes | Agent reports "success" |
| Requirements met | Line-by-line checklist | Tests passing |

## Red Flags - STOP

- Using "should", "probably", "seems to"
- Expressing satisfaction before verification ("Great!", "Perfect!", "Done!", etc.)
- About to commit/push/PR without verification
- Trusting agent success reports
- Relying on partial verification
- Thinking "just this once"
- Tired and wanting work over
- **ANY wording implying success without having run verification**

## Rationalization Prevention

| Excuse | Reality |
|--------|---------|
| "Should work now" | RUN the verification |
| "I'm confident" | Confidence ≠ evidence |
| "Just this once" | No exceptions |
| "Linter passed" | Linter ≠ compiler |
| "Agent said success" | Verify independently |
| "I'm tired" | Exhaustion ≠ excuse |
| "Partial check is enough" | Partial proves nothing |
| "Different words so rule doesn't apply" | Spirit over letter |

## Key Patterns

**Tests:**
```
✅ [Run test command] [See: 34/34 pass] "All tests pass"
❌ "Should pass now" / "Looks correct"
```

**Regression tests (TDD Red-Green):**
```
✅ Write → Run (pass) → Revert fix → Run (MUST FAIL) → Restore → Run (pass)
❌ "I've written a regression test" (without red-green verification)
```

**Build:**
```
✅ [Run build] [See: exit 0] "Build passes"
❌ "Linter passed" (linter doesn't check compilation)
```

**Requirements:**
```
✅ Re-read plan → Create checklist → Verify each → Report gaps or completion
❌ "Tests pass, phase complete"
```

**Agent delegation:**
```
✅ Agent reports success → Check VCS diff → Verify changes → Report actual state
❌ Trust agent report
```

## Scoping the test gate

A growing suite eventually costs minutes, and demanding the whole thing at every task — times every
parallel subagent — puts most of a session's wall clock inside the inner loop. Scope it by gate:

| Gate | Command that proves the claim |
|------|-------------------------------|
| A task / a subagent's work is done | The tests **related to the files changed** — whatever the stack calls that (`vitest related`, `jest --findRelatedTests`, `pytest --testmon`, a targeted path) |
| The **branch** candidate is sealed or QA'd | The **full suite**, once; repeated only if the candidate changes. A CI run on the same commit counts |

**Work that no QA run will cover** (a `systematic-debugging` fix, an ad-hoc TDD change, parallel fixes,
`receiving-code-review` fixes). With no plan or QA ahead, the commit being delivered IS the candidate: before claiming it done or opening a PR, run the full suite once (a CI run of the same commit counts) and, when the repo declares sensors, one no-flag `awm sensors run`. Whether that sensor run counts as the suite: `../subagent-driven-development/references/review-cycle-v1.md`, Full suite frequency. The round
gate does not close that delivery: `--fast` selects by flag and cannot establish full coverage.

**This narrows which command proves the claim. It never licenses claiming without running one.**
The Iron Law is unchanged: no completion claim without fresh output from the gate you are at. "Related
tests are enough here" is a statement about scope, never about skipping.

**The limit — state it, do not paper over it.** Related-test selection follows the *static* import
graph. It does not see runtime coupling: shared setup files, global mocks, fixtures, environment
variables, dynamic imports, generated clients. When a change touches something at the root of the
graph or outside it — test setup, build or test config, a schema, a global type, a util imported by
half the repo and shared between slices — related tests are **not** sufficient evidence, and the full
suite is brought forward mid-branch. Say which change caused it.

Outside that case, a correction round never reruns the full suite: the scoping exists to make the common
case cheap, not to let a risky change through on a technicality.

## Why This Matters

From 24 failure memories:
- your human partner said "I don't believe you" - trust broken
- Undefined functions shipped - would crash
- Missing requirements shipped - incomplete features
- Time wasted on false completion → redirect → rework
- Violates: "Honesty is a core value. If you lie, you'll be replaced."

## When To Apply

**ALWAYS before:**
- ANY variation of success/completion claims
- ANY expression of satisfaction
- ANY positive statement about work state
- Committing, PR creation, task completion
- Moving to next task
- Delegating to agents

**Rule applies to:**
- Exact phrases
- Paraphrases and synonyms
- Implications of success
- ANY communication suggesting completion/correctness

## Sensor-based verification (AWM)

<!-- AWM-INTEGRATION: verification-sensors -->

If the repo has `.awm/sensors.json`, "done" requires sensor evidence in addition to test/build evidence.

**Before claiming done:**

```bash
awm sensors run --slice   # every test-running sensor is scoped (`closureOnly: true`), or there is none
awm sensors run --fast    # otherwise; neither when both selectors would launch a full suite (below)
```

**Phase gate (RF-5):** for task/slice DONE and each correction round, run the declared and affected tests plus `awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast`. `--fast` selects every enabled fast sensor, including tests marked fast; `--slice` skips bare `closureOnly` sensors such as `mutation` when they lack `sliceCommand`, and runs an unscoped test sensor whole. Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate. WHEN `--slice` is used and any selected sensor has `sliceCommand`, also pass `--base <slice-start-sha>` using the controller-captured SHA from the start of the slice (`git rev-parse HEAD` before first dispatch/edit; requires `agentic-workflow-manager` ≥ 9.23.0) — never invent `HEAD~1` or `origin/main`. Do **not** use `--slow` (skips lint/typecheck) as the DONE gate. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate. For QA closure and any claim of full-gate evidence before it closes, run **no-flag** `awm sensors run` instead (RF-5.3–5.6 / RF-6.1; `cached: true` allowed) — never present `--slice`, `--fast` or `--no-cache` as closure evidence. With no plan or QA ahead, the commit being delivered IS the candidate: before claiming it done or opening a PR, run the full suite once (a CI run of the same commit counts) and, when the repo declares sensors, one no-flag `awm sensors run`. Whether that sensor run counts as the suite: `../subagent-driven-development/references/review-cycle-v1.md`, Full suite frequency.

**Lee el veredicto, no el exit code.** `awm sensors run` emite JSON con un campo `overall`:
- `overall: "pass"` → sensores corrieron, sin hallazgos nuevos. Verde.
- `overall: "fail"` → hay hallazgos nuevos o un tool faltante. Bloquea hasta resolver.
- `overall: "not_certified"` → nothing was certified: no `.awm/sensors.json` (`mode: missing`), an invalid one (`mode: invalid`), or a declared `opt-out`/`native-gate`. **NOT a pass.** Report the `mode` and `reason`, say the gate is not certified, and never report it as "sensors OK".

A current CLI exits 1 on `not_certified`; older ones exited 0, so `exit 0` does NOT mean "clean" on its own. The authoritative signal is `overall`.

- Exit 0 with `overall: pass` → sensors clean; proceed.
- Exit 1 with sensor failures → autocorrect using the LLM-formatted errors, re-run sensors, then claim done. The ratchet reports only **new** findings (`newCount`); fix those, not the pre-existing baseline.

### Non-pass is a stop, not an advisory

`fail`, `not_certified`, and `skipped` are all non-pass verdicts. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate.
A `--fast` skip with `quality-cycle-closed` or `quality-cycle-legacy-complete` is resolved by the no-flag `awm sensors run`.
`quality-cycle-sealing` and `quality-cycle-sealed` launch nothing with any flag: the sealed results stand, and a
technical change returns to execution and QA. For `quality-cycle-recovery`, follow the printed `remedy`.
Continue only when `overall: pass`. For any non-pass, invoke `systematic-debugging`; do not mark the task or
commit complete and do not advance toward review, QA, retro, or PR. Preserve the distinct JSON
verdict in the report instead of collapsing it into a generic failure.

The one declaration that does not stop is Declared limited close, below.

For a timeout, first diagnose whether the process is hung or a **healthy progressing process**.
Only evidence of healthy progress may justify a **finite timeout override**. Record that
justification in the plan or commit, apply no unbounded override, and require a **conclusive
rerun with `overall: pass`** before continuing.

### Declared limited close (`opt-out` / `native-gate`)

WHEN the committed `.awm/sensors.json` declares `mode: opt-out` or `native-gate` with its `reason`, the repository
declares no AWM sensors. That is a limit, not a failure, and delivery continues on the limited path:

- Order no sensor run there. A run launches nothing and answers `not_certified`, exit 1.
- The declared and affected tests, the full suite once and the reviews still apply.
- Quote the mode and the declared reason in every report: it is never a pass, and there is no certified Change Record.
  A quality run seals it as `limited`.
- Still blocking: an invalid or uncommitted declaration, a missing mandatory receipt, or an applicable sensor that fails.
  A missing manifest is not a declaration.
- The declaration is the owner's decision: never add or change it to get past a gate, and report one that this branch introduced.
- Registry content closes only under R8 (below), with its release evidence.

## Review-cycle control

Read `../subagent-driven-development/references/review-cycle-v1.md` when verifying a reviewed fix. Candidate or fingerprint changes require current affected verdicts; environment-only failures repair their own gate.

## Registry-content closure exception (R8)

Apply [Registry Sensor Closure Policy (R8 v1)](../setup-sensors/references/registry-closure-policy-r8.md)
exactly. It is the single normative owner; do not restate the policy here.

**Recurrence trigger:**

If the SAME sensor (same `name` + same `rule`) has failed in a prior session for this repo, do not just fix it — invoke the `harness-retro` skill. Recurring sensor failures mean the harness has a gap; `harness-retro` turns the recurrence into a structural rule.

When a sensor failure recurs (same `name` + `rule` as a prior fix in this session), log it before fixing so the recurrence is counted:

Append `--defect-class <exact-catalog-id>` only when the recurring finding maps to an exact class in the active sensor-pack coverage catalog. Omit the flag when the class is not known; do not infer it from the sensor name or rule.

```
awm ledger add --phase sensors --source-skill verification-before-completion --polarity finding --class structural --signature <sensor>:<rule> --severity important --desc "<sensor> recurred on <rule>"
```

(Best-effort — skip if `awm` is unavailable.)

## The Bottom Line

**No shortcuts for verification.**

Run the command. Read the output. THEN claim the result.

This is non-negotiable.
