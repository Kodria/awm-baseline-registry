# Code Quality Reviewer Prompt Template

Use only after specification review passes and together with
`references/evidence-capsule-v1.md`. Dynamic diff/source, tests, sensors, and constraints
arrive only in the capsule; never receive a full plan or implementer chain-of-thought.

Use the standard reviewer contract at `requesting-code-review/code-reviewer.md` plus these
checks: sensor evidence, one responsibility per file, independently understandable units,
declared file structure, newly introduced file growth, and **Systemic patterns** across two or
more changed files. A systemic pattern names one example and recommends `harness-retro`.

When `.awm/sensors.json` exists and you are reviewing a task/slice implementer, run
`awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast` (add `--base <slice-start-sha>` with the **controller-injected**
SHA when `--slice` runs a `sliceCommand`; CLI ≥ 9.23.0 — never invent a base) and require
`overall: pass`; new findings block approval.
Exception: when an unscoped test sensor is itself `fast`, do not run either command, since each would run the whole suite; run the declared and affected tests and the commands of the other `fast` sensors directly, and those passing are the gate.
A committed `opt-out` or `native-gate` declaration is not a stop: quote its mode and reason and never call it a pass (verification-before-completion, Declared limited close).
Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate.
 For QA closure surfaces, require a
no-flag full `awm sensors run` instead; after QA nothing runs except the single receipt run finishing may need. Deterministic sensors/tests outrank judgment.

**Code reviewer returns (Report Contract):**

    verdict: approved | issues
    - file:line — <critical|important|minor> — <problem ≤12 words>. <fix ≤8 words>.
    totals: <N critical / N important / N minor>
    sensors: overall: pass | fail — <new findings, if any>
    ledger: <N findings, M wins emitted> | skipped (awm not on PATH)
    ledger-entries: [] | [<identity|verdict|polarity|class|signature|severity|description|reference>, ...]

One `-` line per issue, sorted file → line ascending; omit the list when approved. No process
narration. If evidence is insufficient, return the exact shared three-line `NEEDS_CONTEXT`.

Append `--defect-class <exact-catalog-id>` only when the finding maps to an exact class in the active sensor-pack coverage catalog. Omit the flag when the class is not known; do not infer it from the code, prose, signature, or severity.

```
awm ledger add --phase code-quality-review --source-skill subagent-driven-development --polarity finding --class <structural|logica|seguridad> --signature <short-slug> --severity <blocker|important|minor> --desc "<one line>" --ref <file:line>
awm ledger add --phase code-quality-review --source-skill subagent-driven-development --polarity win --class <appropriate-class> --signature <short-slug> --severity info --desc "<one line>"
```

## Review-cycle control

Read `references/review-cycle-v1.md`. Verify proven current mechanical evidence instead of duplicating it; absent equivalence requires execution. Emit ledger-entries for every finding or win, or [] when clean, and a new verdict after candidate change.

## Integration and repeated cost

Check compatibility and integration with the declared consumers. WHEN more than one slice or caller
triggers the same per-element query, call or scan, require a measured count (operations for N elements)
before accepting it. Do not run the full suite by default; if you do, say why.

## Native verdict (reserved dispatch only)

WHEN the first line of your prompt is `AWM-DISPATCH/1 <dispatchId>`, end your final message, also through
Handback, with exactly one line after the format above, carrying that dispatch id:

`AWM-VERDICT/1 {"dispatchId":"4aea672b-b36a-40fc-9c95-9af44685a201","result":"clean","findingIds":[]}`

`result` is `clean` with no findings, `changes-requested` with the finding IDs (`F1`, `F2` by report order
when a finding has none) or `interrupted`. `NEEDS_CONTEXT` stays three lines without it. Without that
header, keep the format above alone.

## Evidence Capsule v1

role: code-quality reviewer
scope: <cohesive task ID/slice>
requirements: <public and robustness constraints, or n/a>
surfaces: <changed files/components>
sources: <initial CTX-ID | path | anchor references; retrieved authoritative sources>
evidence: <task diff/source, tests, sensors>
retrieval history: <none or ordered ID | source | reason | result>
fallback: <selective or full-context: exact-trigger>

For a compact slice, remain a fresh code-quality reviewer. Review only the supplied diff, source,
tests, sensors, and public/robustness constraints; never receive a full plan or implementer
chain-of-thought. A risk requires full relevant context and verification from the controller, not
a downgraded review. Findings stay open until the same implementer fixes them and this fresh role
returns `approved`.

## Routed custody

For a routed code-quality-reviewer obligation, read
`references/model-routing-v1.md`. Use the reviewer envelope identity supplied
by the controller; do not select native model/effort, and block a mismatched or
unknown observation before approving quality.
