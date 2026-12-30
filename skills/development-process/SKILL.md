---
name: development-process
version: "2.6.0"
license: Apache-2.0
description: Use when starting, resuming, or routing a development task
---

# Development Process

## Compact admission — BLOCKING

Read `../writing-plans/references/compact-admission-v1.md` before any plan execution, role dispatch, resume, or lifecycle transition.
Apply it exactly; only `admitted` for the current plan identity may continue.

## Routed custody

For a routed controller obligation, read
`../subagent-driven-development/references/model-routing-v1.md`. Route only a
current CLI envelope through supervisor reservation and applied ack; missing
native attestation, mismatch, or unknown custody blocks the affected obligation.

Invoke the `development-process` skill. You do NOT write code directly: read state, decide the phase, and invoke the next skill.

## Harness Preflight (advisory at entry)

Before reading state, run `awm preflight --require-current`. Report one bounded line and
continue: this entry check is advisory, not blocking, performs no writes; do not repeatedly recheck during one phase. If the command or strict flag is unavailable, say so
once and continue. At unattended handoff, `writing-plans` reruns strict currentness as the
authoritative blocking gate.

WHEN `awm help cycle` exits 0, read `references/quality-cycle.md` and apply it before routing; otherwise nothing changes.

WHEN an active plan exists, require compact admission, then read `references/execution-mode.md` before routing. If unavailable, report the limitation and stop; never bypass or route without it. Filename/checkbox/marker state never authorizes dispatch.
WHEN UI is pending or a plan declares `**Design artifacts:**`, read `references/frontend-handoff.md` and apply its blocking bundle gate.
IF a business-level unknown appears during development, read
`references/business-gap.md`; do not improvise the answer.

Each conditional reference above is required when triggered. If unavailable, report
the limitation and stop; never bypass its contract or route as though it was read.

WHEN research or documentation changes no executable behavior, require only
proportional structural verification. Do not require full tests, sensors, CI
monitoring, or a PR solely because the artifact was written.

Changes to skill behavior are executable process changes and retain normal quality gates.

## Lifecycle State

Never create an ad-hoc plan while classifying.
For `planKind=external`, follow `next` from the bound status-only query before this table, ignoring checkboxes and markers.
Use the shared External plan procedure even after compaction. Stop on missing support or inconsistent identity.
Route by Step (`close` means finishing, `done` means already closed), preserving admission and review gates.
The evidence column below applies to local work.

| Evidence | State | Route | Step | After |
|---|---|---|---|---|
| Ready brief handed from product | Brief ready | `brainstorming` with its path | `brainstorming` | |
| No design/plan | New | `brainstorming` | `brainstorming` | |
| Design has UI rows with Status: `pending` | UI Design pending | `ui-design` | `ui-design` | `brainstorming` |
| Design has no pending UI and no plan | Designed | `writing-plans` | `writing-plans` | `brainstorming`, `ui-design` |
| Plan has incomplete tasks | Executing | `executing-plans` or `subagent-driven-development` | `execution` | `writing-plans` |
| Completed plan, no `awm-qa-complete` | QA Pending | `post-implementation-qa` | `qa` | `execution` |
| `awm-qa-complete`, no `awm-docs-complete` | Docs pending | `post-implementation-docs` | `docs` | `qa` |
| `awm-docs-complete`, no `awm-retro-complete` | Retro pending | Invoke `harness-retro` | `retro` | `docs` |
| `awm-retro-complete` | Finishing | `finishing-a-development-branch` | `finishing` | `retro` |

QA → docs → retro → finish is mandatory. For local plans never bypass a missing marker.
Lifecycle transitions: "post-implementation-qa" -> "post-implementation-docs" -> "harness-retro".

## Flow Index

The `Step` and `After` columns above are this data; change both together. `design.available` means a design existed at entry.

<!-- AWM:FLOW v1 -->
```json
{"flowId":"development-process","revision":1,"steps":[
  {"id":"brainstorming","phase":"design","after":[],"alternatives":["ui-design","writing-plans"],"repeat":"once","when":{"not":"design.available"},"kind":"conditional"},
  {"id":"ui-design","phase":"design","after":["brainstorming"],"alternatives":["writing-plans"],"repeat":"once","when":"ui.changed","kind":"conditional"},
  {"id":"writing-plans","phase":"planning","after":["brainstorming","ui-design"],"alternatives":[],"repeat":"once","when":"always","kind":"required"},
  {"id":"execution","phase":"execution","after":["writing-plans"],"alternatives":[],"repeat":"slice","when":"always","kind":"required"},
  {"id":"qa","phase":"qa","after":["execution"],"alternatives":[],"repeat":"round","when":"always","kind":"required"},
  {"id":"docs","phase":"docs","after":["qa"],"alternatives":[],"repeat":"once","when":"always","kind":"required"},
  {"id":"retro","phase":"retro","after":["docs"],"alternatives":[],"repeat":"once","when":"always","kind":"required"},
  {"id":"finishing","phase":"close","after":["retro"],"alternatives":[],"repeat":"once","when":"always","kind":"required"}
]}
```
<!-- /AWM:FLOW -->

## Request Routing

- New/build request: inspect design/plan state, then route from the table.
- Bug: invoke `systematic-debugging`; use `brainstorming` for non-trivial fixes and `test-driven-development` for straightforward fixes.
- Resume: scan current artifacts and route from the table.
- Review/readiness: invoke `requesting-code-review`.

Cross-cutting gates: use `test-driven-development` for implementation, `systematic-debugging` on failures, review as appropriate, `post-implementation-qa` before docs, and `verification-before-completion` before a completion claim.

## Interactive Handoff

Report the detected state, next skill, and reason. Never invoke the next skill without user confirmation. The next skill takes control after approval.
