---
name: post-implementation-qa
version: "2.7.0"
license: Apache-2.0
description: Use after implementation is complete and before finishing the branch — runs two-track QA (Track A fidelity vs. the plan, Track B plan-agnostic quality lenses), drives a fix loop until clean. Also works standalone when a bug is found independently.
---

# Post-Implementation QA

## Compact admission — BLOCKING

Read `../writing-plans/references/compact-admission-v1.md` before any plan execution, role dispatch, resume, or lifecycle transition.
Apply it exactly; only `admitted` for the current plan identity may continue.

## Routed custody

For a routed track-a-qa obligation, read
`../subagent-driven-development/references/model-routing-v1.md`. Keep the
Track A envelope identity distinct, require applied acknowledgement and observed
selection, and block mismatch or unknown custody without weakening Track B.

**Announce at start:** "I'm using the post-implementation-qa skill to review what was built vs. what was planned."

## Overview

The harness prevents future bugs (preventive). This skill closes bugs found now (corrective). Runs between execution and finishing, replacing the informal "full review before closing" prompt.

**Core principle:** No branch is closed without evidence that what was built matches what was planned AND that the code is correct.

## Evidence Capsule v1 Dispatch Contract

Before dispatching Track A or any applicable Track B lens, read the exact shared reference
`../subagent-driven-development/references/evidence-capsule-v1.md`. Build prompts from
`./deep-review-prompt.md`, retain one Track A and each applicable isolated Track B lens, and
append exactly one capsule after its stable role contract. Track A gets all exact requirement
IDs/clauses, branch surfaces, authoritative diff/hunks, tests, and sensors. Each Track B lens
gets only lens-relevant surfaces, source/hunks, tests/sensors, and applicable design artifacts:
normal Track B input never contains the complete plan or unrelated requirement prose.

Apply the shared reference exactly, including validated-index selection, bounded native reads,
visible fallback, provider parity, and ephemeral-record rules. This QA skill MUST NOT restate,
fork, or weaken those normative retrieval rules. Preserve sensor precedence, deterministic
dedup, ledger gate, fix loop, design-fidelity condition, completion marker, docs handoff, and
robustness/security floor; record the reference-required ledger fields separately.

Compact-slice reviews are local gates, never a substitute for global QA. Once all slices are
complete, run Track A ID-driven fidelity and one agent per applicable Track B lens with full applicable verification and the existing fix loop. Track B receives no full plan. Preserve TDD,
traceability, applicable sensors, docs handoff, `harness-retro`, and `finishing-a-development-branch`; a compact context reduction
cannot waive a coverage, correctness, robustness, or security regression.

For Context Kernel v1, read `../project-context-init/references/context-kernel-v1.md`; it is
the sole normative contract for retrieval.

## Modo de ejecución (lectura del campo)

Al arrancar, usa únicamente el plan activo y la identidad confirmados por admission; lee su línea `**Modo de ejecución:**` desde esos mismos bytes validados:

- Ausente o `interactivo` → modo interactivo (default): comportamiento estándar de este skill.
- `desatendido` → aplica la sección **Modo desatendido** de este skill.
- Cualquier otro valor → trátalo como `interactivo` y avisa al usuario: "Valor inválido en `Modo de ejecución`: `<valor>` — usando modo interactivo."

El modo desatendido quita pausas, no controles: los gates (sensor, ledger, reconciliation, anti-bias, drift plan-vs-código) corren idénticos en ambos modos.

### Modo desatendido

WHEN el modo es `desatendido`: en el Step 4 no preguntes "¿procedemos con todos?" — entra directo al fix loop y corrige TODOS los hallazgos (blockers → important → minors), sin descartes. Todo lo demás es idéntico: el ledger gate del Step 4, los gates aplicables una vez por candidato corregido y el completion gate del Step 6 corren igual en ambos modos.

## Review-cycle control (R2-A)

Read `../subagent-driven-development/references/review-cycle-v1.md` before review, ledger repair or fixes. Reconcile frozen reports, fix confirmed coherent groups, repair ledger-only omissions from explicit received entries, and retain Track A, applicable Track B and current independent verdicts.

## Two Entry Points

### Entry Point 1 — From development-process (active development)
Invoked when `subagent-driven-development` or `executing-plans` reports all tasks complete. The plan is available in `docs/plans/`.

### Entry Point 2 — Standalone
The user invokes directly when finding a bug or wanting a QA pass without prior development.
- If an active plan is explicitly assigned → require admission and use its current identity
- If no plan → delegate directly to `systematic-debugging`

## Parallel-track final-head guard

<!-- AWM-INTEGRATION: final-head-only -->

IF `.awm/track.json` exists, refuse invocation: QA global never runs inside a
track. The track controller returns to its local gate instead.

IF the plan journal declares tracks, run only when every track is
`MERGED_UNVERIFIED` and the plan supervisor identifies the current HEAD as the
final integrated candidate. Apply every QA fix, commit the fixes, and require a
clean committed HEAD before reporting QA pass. The supervisor then runs the
canonical integration argv and interlock; no mutation is allowed after that
fingerprint is created.

## Two Tracks

QA runs in two distinct tracks. **Track A** measures *fidelity* against the plan; **Track B** measures *quality* independent of the plan. They answer different questions and must not be collapsed into one "find issues" pass.

### Track A — Fidelity (plan-anchored, ID-driven)

> "The plan promised X — is X actually built and tested?"

Driven by the **requirement IDs** from the spec's `## Requirements` section (produced by `brainstorming`/`writing-plans`). Each `R#` is a completeness-checklist item:
- **Forward gap** — a requirement ID with no implementation or no test → finding.
- **Backward gap** — code with no requirement ID → scope creep → finding.

Missing requirement IDs block compact execution with planning-required; do not silently substitute unstructured plan prose.

**Remediation:** correction subagent pointed at the gap + the plan section/ID. No root-cause analysis — the gap is clear from the plan.

### Track B — Quality (plan-agnostic, multi-lens)

> "Regardless of what the plan said, is the code sound?"

A quality defect (division by zero → `Infinity`, crash on invalid input) is a defect **even if the plan never mentioned it**. Instead of one monolithic "find all bugs" pass, Track B dispatches a **panel of distinct lenses** — each its own subagent in isolated context, each with a plan-agnostic criterion:

| Lens | Looks for |
|------|-----------|
| **Robustness / Security** | The floor that scope never exempts: silent `Infinity`/`NaN`/`undefined`, crash on boundary/invalid input, missing validation at trust boundaries (user input, external APIs). A public function that silently returns `Infinity`/`NaN`/`undefined`, or crashes on edge/invalid input, is a finding **even if the design declared it out of scope**. Scope excludes *features*, never the robustness floor. |
| **Logic correctness** | Wrong result for valid input, broken invariants, state that can become inconsistent, off-by-one and ordering bugs. |
| **Tests** | Does each requirement have a test? Do tests exercise the `IF/THEN` edge cases from the spec? Empty asserts, tests that can't fail, missing failure-path coverage. |
| **Design fidelity** *(conditional: only when the diff touches UI and `.stitch/designs/` exists)* | Divergence between the implemented screens and their committed design artifacts — invoke the `design-fidelity` skill; its per-element findings enter the fix loop like any other Track B finding |

*(Extensible by tier: add perf / concurrency lenses when the domain warrants. Don't dispatch lenses the change can't possibly trip.)*

**Why a panel and not a bigger single pass:** a single critic in the same model that implemented has a single blind spot; redundant copies of it share that blind spot. Distinct lenses are distinct *external criteria* — diversity of criterion catches failure modes a bigger bucket can't. This is perspective-diverse verification, **not** same-model debate.

**Remediation:** `systematic-debugging` → confirmed root cause → subagent fix.

**Dedup:** reconcile reports before correction. Merge only confirmed identical defects with a shared cause, affected surfaces and test boundary; `file:line` alone is never enough.

> **The deterministic gate outranks every lens.** No lens may declare "clean" over a red `awm sensors run`. The panel *adds to* the sensor gate; it never overrides it. On any conflict between a lens's judgment and a sensor/test, the sensor wins — fresh context attenuates self-preference bias but does not neutralize it.

**Full suite (EJE-07):** run it, or accept the CI run of the same commit, once on the candidate being QA'd;
repeat only if that candidate changes. Correction rounds run the declared and affected tests plus
`awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast`,
never the full suite, except when a fix touches code shared between slices (say so). After the last correction, run it once on the final candidate. Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate. Whether that sensor run counts as the suite: `../subagent-driven-development/references/review-cycle-v1.md`, Full suite frequency. See `review-cycle-v1.md`.

**Full gate (RF-5.3 / RF-5.6 / RF-6.1):** QA entry and completion require no-flag `awm sensors run` with `overall: pass` on the current candidate, or registry-content closure under R8, or a committed `opt-out` or `native-gate` declaration limits the close (quote its mode and reason, never a pass: verification-before-completion, Declared limited close). Do **not** accept `--slice`, `--fast`, `--slow` alone, or `--changed` as QA closure evidence. Valid full-scope `cached: true` sensor passes are acceptable evidence; inventing a skip is not. Never disable the result cache for closure. One run on an unchanged candidate serves entry and completion; a transition does not launch it again.


## Registry-content closure exception (R8)

For registry-content QA, consult the [Registry Sensor Closure Policy (R8 v1)](../setup-sensors/references/registry-closure-policy-r8.md). Do not restate the policy here. Preserve the local sensor verdict in the QA evidence; the policy determines the only permitted closure path for that verdict.

## The Process

```dot
digraph qa_process {
    rankdir=TB;

    "Entry" [shape=doublecircle];
    "Active plan?" [shape=diamond];
    "Delegate to systematic-debugging" [shape=box];
    "Read plan + git diff + awm sensors run" [shape=box];
    "Dispatch Track A (fidelity, IDs)\n+ Track B lens panel (tier-scoped)" [shape=box];
    "Collect + dedup findings" [shape=box];
    "Present findings to user" [shape=box];
    "Empty list?" [shape=diamond];
    "Mark QA complete in plan" [shape=box];
    "Return to development-process" [shape=doublecircle];
    "Next finding (blockers first)" [shape=box];
    "Track A: direct subagent fix" [shape=box];
    "Track B: systematic-debugging → fix" [shape=box];
    "Affected tests + round gate sensors" [shape=box];
    "Recurring finding (≥2)?" [shape=diamond];
    "harness-retro" [shape=box];

    "Entry" -> "Active plan?";
    "Active plan?" -> "Delegate to systematic-debugging" [label="no"];
    "Active plan?" -> "Read plan + git diff + awm sensors run" [label="yes"];
    "Read plan + git diff + awm sensors run" -> "Dispatch Track A (fidelity, IDs)\n+ Track B lens panel (tier-scoped)";
    "Dispatch Track A (fidelity, IDs)\n+ Track B lens panel (tier-scoped)" -> "Collect + dedup findings";
    "Collect + dedup findings" -> "Present findings to user";
    "Present findings to user" -> "Empty list?";
    "Empty list?" -> "Mark QA complete in plan" [label="yes"];
    "Mark QA complete in plan" -> "Return to development-process";
    "Empty list?" -> "Next finding (blockers first)" [label="no"];
    "Next finding (blockers first)" -> "Track A: direct subagent fix" [label="Track A"];
    "Next finding (blockers first)" -> "Track B: systematic-debugging → fix" [label="Track B"];
    "Track A: direct subagent fix" -> "Affected tests + round gate sensors";
    "Track B: systematic-debugging → fix" -> "Affected tests + round gate sensors";
    "Affected tests + round gate sensors" -> "Recurring finding (≥2)?";
    "Recurring finding (≥2)?" -> "harness-retro" [label="yes"];
    "harness-retro" -> "Empty list?" [label="rule added"];
    "Recurring finding (≥2)?" -> "Empty list?" [label="no"];
}
```

## Step by Step

### Step 1: Locate the active plan

Use the explicitly assigned active plan path and current CLI-admitted identity. Do not infer the active plan from newest filename or completed checkboxes.

If no plan exists for the current branch → standalone mode → `systematic-debugging`.

### Step 2: Gather evidence

```bash
git diff main...HEAD
awm sensors run
```

Commit first: this one run serves QA entry, QA completion and the seal while the candidate is unchanged.
With a declared `opt-out` or `native-gate` limit there is no sensor run.

Then the full suite for this candidate, unless a run of this same commit (CI included) already covers it.

Also read the spec's `## Requirements` section to collect the requirement IDs — they are Track A's checklist.

### Step 3: Dispatch the review (both tracks)

**Build every prompt FROM the `./deep-review-prompt.md` template** — read it and the shared
capsule reference before injecting evidence. An inline prompt loses the ledger instruction and
anti-bias header. Inject exact Track A clauses or only lens-relevant Track B evidence; do not
inject a complete plan into a normal Track B capsule.

**Track A — one fidelity subagent** using the template's Track A section (IDs as completeness checklist).

**Track B — one subagent per lens**, each in isolated context, using that lens's section of the template. Dispatch them in parallel.

**Tier (which lenses to run):**
- **Trivial single-file diff** → run only the **Robustness/Security** lens (the floor is never skipped) + Track A if requirement IDs exist.
- **Multi-file or critical-correction change** → run the full lens panel.
- Never dispatch a lens the change cannot possibly trip (e.g. no concurrency lens for a pure string-formatting change).
- **Design Fidelity** → dispatch it whenever the diff touches UI AND `.stitch/designs/` artifacts exist for the affected screen(s), regardless of tier (trivial or multi-file) — it is conditional on the UI-diff signal, not on diff size.

Each subagent returns JSON with a list of findings. It also logs each finding and win in the ledger via `awm ledger add` (see deep-review-prompt.md), feeding `harness-retro`.

### Step 4: Collect, dedup, and present to the user

Merge all reports for the frozen candidate. **Dedup** only confirmed identical defects:
same `file:line` alone is insufficient, and distinct defects on one line remain
separate. Reconcile every finding to a cause, related surfaces and shared test
boundary before forming a coherent fix group.

**Ledger gate (before presenting):** run `awm ledger list` and verify each finding.
When a received report contains its complete explicit `ledgerEntries` but its
record is absent, repair only that administrative record and verify the list; do not re-dispatch
code review. Incomplete entries require clarification and remain open.

```
## QA Findings

Track A — Fidelity (N findings)
  [A1] 🔴 BLOCKER: R2.3 not implemented (plan §3.2)
  [A2] 🟡 IMPORTANT: helper added with no requirement ID (backward gap)

Track B — Quality (M findings)
  [B1] 🔴 BLOCKER: splitBill returns Infinity on 0 people (robustness · file.ts:45)
  [B2] 🟡 IMPORTANT: off-by-one on empty range (logic · range.ts:12)
  [B3] ⚪ MINOR: edge case from IF/THEN R4 has no test (tests)

Summary: N Track-A, M Track-B. K blockers.
```

Each Track-B finding is tagged with the lens that raised it.

**Modo interactivo:** Ask: "Shall we proceed with all findings, or is there any you want to discard?" Wait for confirmation before the fix loop.

**Modo desatendido:** no preguntes — entra al fix loop con TODOS los hallazgos (blockers → important → minors), sin descartes.

### Step 5: Fix groups (blockers first, then important, then minors)

**For Track A (fidelity):**
- Dispatch one fix for the coherent group with exact gaps + relevant requirement IDs
- No root-cause analysis — the gap is clear from the plan
- After the group fix: focused RED/GREEN plus applicable current gates once for
  the new candidate, then independent revalidation of each affected obligation

**For Track B (quality):**
- Invoke `systematic-debugging` → confirmed root cause → dispatch subagent fix
- After the group fix: focused RED/GREEN plus applicable current gates once for
  the new candidate, then independent revalidation of each affected obligation

**If the same finding appears ≥2 times:** invoke `harness-retro` before continuing.

**If the user discards a finding:** record the reason and continue.

**General review.** Compatibility, integration across slices and relevant performance belong to the
whole-branch general review (`../requesting-code-review/code-reviewer.md`); run it when the execution path
did not and the branch has more than one slice. A per-element cost repeated by several slices needs a
measured count before it is resolved.

### Step 5.5: Retire design artifacts before freezing

Only with `.stitch/designs/` and a `## UI Screens` row with `Status: completed`; otherwise skip silently.
Do it after design fidelity was evaluated and before the final checks and the seal.

1. Get the integration decision (merge or PR/MR; with keep or discard, keep every artifact) and permission:
   "Retire the .html/.png of these completed screens before integrating? Stitch keeps the project
   (`projects/<id>`) as source of truth. [y/N]". In `desatendido` mode the delivery is a PR/MR and the
   permission is the plan's mode: do not ask.
2. Without permission, keep the pairs. With it, `git rm` only the `<slug>.html` and `<slug>.png` of each
   authorized `completed` screen, set its `Artifacts` cell to `retired post-merge · projects/<id>` and
   commit: `chore: retire Stitch design artifacts post-QA before integrating`. `pending` screens,
   `design-system/` and `.stitch/verification/` stay.
   Never delete a file the plan lists as a manifest source (`sources[].path`): the plan becomes invalid.
   Keep that screen's pair, leave its row unchanged and say so.
3. Check that the cleanup diff touches only that, then renew the affected checks and reviews on the new
   commit before the completion gate.

### Step 6: Completion gate

Proceed only when ALL:
- [ ] Findings list empty (all resolved or discarded with reason)
- [ ] `awm sensors run` clean on the current candidate (the entry run counts while it is unchanged), or registry-content closure is eligible exclusively under the linked R8 policy, or a committed `opt-out` or `native-gate` declaration limits the close (quote its mode and reason, never a pass: verification-before-completion, Declared limited close)
- [ ] Focused RED/GREEN tests and each applicable current gate passed once for every corrected candidate
- [ ] **Deferred ledger empty (RF-4.5 / RF-E.3):** `awm ledger list --deferred-open` reports no open deferred entries. Resolve each with `awm ledger resolve --id <id> --how fixed` (defect fixed) or `awm ledger resolve --id <id> --how accepted` (explicit accept). `--how` is required on CLI ≥ 9.23.0; there is no `--note` — record the accept rationale in the QA report (Step 7 / findings disposition), not in the ledger. IF any deferred-open entry remains, fail closed — do **not** write `awm-qa-complete`.

### Step 7: Mark QA complete

For external plans require a successful seal and `next=docs` instead of a marker.
Never change the external snapshot or source.

For local plans outside a quality run, add at the beginning of the plan (first line after the `#` header):
```markdown
<!-- awm-qa-complete: YYYY-MM-DD -->
```

**Quality run only** (`awm help cycle` exits 0 and `open` returned a protocol, see
`../development-process/references/quality-cycle.md`): the seal writes the local marker, so do not add it by
hand. Follow its "Review, cleanup and seal".

Report: "QA complete. N findings found and closed. Ready for `post-implementation-docs`."

## Native verdict (reserved dispatch only)

Prompts of this phase whose first line is `AWM-DISPATCH/1 <dispatchId>` end with exactly one line:

`AWM-VERDICT/1 {"dispatchId":"4aea672b-b36a-40fc-9c95-9af44685a201","result":"clean","findingIds":[]}`

Reserve, read and reconcile it as `review-cycle-v1.md` (Native verdict contract) says. Without a quality run
nothing changes.

## Iron Law

```
NO "QA COMPLETE" CLAIM WITHOUT:
1. Clean `awm sensors run`, or the linked R8 policy's registry-content closure eligibility, or a committed `opt-out` or `native-gate` declaration limits the close (quote its mode and reason, never a pass: verification-before-completion, Declared limited close) (no lens overrides a red sensor).
2. Focused RED/GREEN tests and each applicable current gate once for every corrected candidate
3. Empty list or justified discards
4. Empty `awm ledger list --deferred-open` (fail closed otherwise — never write awm-qa-complete with deferred-open remaining)
```

## Red Flags

- "Just a quick fix, I don't need to run sensors" → RUN SENSORS
- "The implementation looks fine" → EVIDENCE, not appearances
- "This finding is minor, I'll skip it" → present to user, let them decide
- Collapsing Track A and Track B into one pass, or treating their fixes the same way
- Running Track B as one "find all bugs" agent instead of distinct lenses → the blind spot returns
- Skipping the Robustness/Security lens because the design "declared it out of scope" → the floor is never out of scope
- A lens declaring clean while `awm sensors run` is red → the sensor wins
- Skipping confirmation before the fix loop (modo interactivo — en desatendido la confirmación se omite por diseño)
- Forgetting the local `<!-- awm-qa-complete -->` marker
- Writing `awm-qa-complete` while `awm ledger list --deferred-open` still lists entries → fail closed (RF-E.3)
- Dispatching a review with an inline prompt instead of the template → the `awm ledger add` instruction and the anti-bias header are lost
- Presenting a finding without verifying its received ledger entry, or explicitly recording that its fields are incomplete (Step 4 gate)
- "UI diff with `.stitch/designs/` present, no fidelity report" → QA is incomplete — dispatch the design-fidelity lens before closing

## Connections

| Skill | Role |
|-------|------|
| `development-process` | Invokes this as a new phase |
| `brainstorming` / `writing-plans` | Produce the requirement IDs Track A checks against |
| `systematic-debugging` | For Track B findings |
| `design-fidelity` | Conditional Track B lens for UI diffs with committed design artifacts |
| `subagent-driven-development` | Executes the fixes |
| `verification-before-completion` | Applicable current gate once per corrected candidate |
| `harness-retro` | If a finding is recurring (≥2) |
| `post-implementation-docs` | Next phase when QA is clean |
