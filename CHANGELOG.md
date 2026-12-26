# Changelog

Newest entry on top; append new releases directly below this line.

## fix(process): declared limit inside every QA requirement — 2026-12-26

- QA's full gate, completion gate and Iron Law name the declared limit as a third alternative.
- Direct round-gate commands are compared with `slice-start-sha` to tell new findings apart.
- The sensor declaration is the owner's; the agent never adds or changes it to pass a gate.

Versions: post-implementation-qa 2.6.3, subagent-driven-development 2.8.4,
verification-before-completion 1.9.2. Bundle `dev` stays 4.17.0.

## fix(process): audit of the quality flow — 2026-12-26

- Quality run: each QA panel name maps to a CLI role and lens (Reservation names in
  `deep-review-prompt.md`); the dispatch argv is typed in `review-cycle-v1.md`, with the same `--lens`
  on reservation and capsule, `--round` on each review and no `--implementer` on the implementation.
  Parallel lenses no longer replace each other's verdict.
- The quality plan's Stitch source points at QA, its R3 map lists EJE-07, and CI validates the real file.
- Round gate chosen by what each command selects: with an unscoped test sensor marked `fast`, neither
  `--fast` nor `--slice` runs. QA's full run of an unchanged commit also serves the seal.
- A committed `opt-out` / `native-gate` declaration is a limited close, never a pass, not a stop.

Versions: development-process 2.5.1, executing-plans 2.4.2, post-implementation-qa 2.6.2,
setup-sensors 1.5.2, subagent-driven-development 2.8.3, verification-before-completion 1.9.1.
Bundle `dev` stays 4.17.0.

## fix(process): one full verification for delivered work, sensors at admission once — 2026-12-26

- Work with no plan or QA ahead (debugging fix, ad-hoc TDD change, parallel or review fixes): the
  delivered commit is the candidate and takes one full-suite run (CI on that commit counts) and one
  no-flag `awm sensors run` (only where the repo declares sensors) before it is claimed done or a PR
  opens. A planned fix keeps its mandatory QA, docs, retro and finishing. A passing no-flag run whose
  test sensor runs the whole suite counts as that suite (`review-cycle-v1.md`, Full suite frequency),
  so it is not run twice.
- `plan admit --verify-sensors` stays on every admission until one with it has returned `admitted`
  for the execution; only then is it omitted, and that admission launches nothing. Checked on published
  9.24.3 with an unattended `proveedor-nativo` plan and no journal: admitted at dispatch and resume
  without the flag, zero test processes (one per admission with it).
- After QA only finishing's receipt run is allowed, and it is named where a full run was still called
  the docs/finish gate. A failed local-base check merges the base into the feature branch and returns
  to QA; `git reset --keep ORIG_HEAD` only undoes a merge actually made.
- Design retirement keeps any file the plan lists as a manifest source.

Versions: dispatching-parallel-agents 1.2.0, finishing-a-development-branch 2.6.1,
post-implementation-qa 2.6.1, receiving-code-review 1.2.0, requesting-code-review 1.4.0,
setup-sensors 1.5.1, subagent-driven-development 2.8.2, systematic-debugging 1.4.0,
test-driven-development 1.2.0, verification-before-completion 1.9.0, writing-plans 2.8.0.
Bundle `dev` stays 4.17.0.

## feat(process): no verification after QA in docs, retro and finishing (R4) — 2026-12-26

- After QA, `post-implementation-docs`, `harness-retro` and `finishing-a-development-branch` run no
  sensor and no test: they cite QA's last full run; admission in those transitions drops
  `--verify-sensors` (typed argv per transition in `compact-admission-v1.md`).
- Retro writes prose rules only; a sensor-catchable finding is a proposal for a next cycle, not code.
- Exception, without a negotiated protocol: `awm change new` needs a receipt of HEAD, so finishing runs
  `awm sensors run` once when a later commit left HEAD without one (published 9.24.3 and the prerelease
  CLI both answer `receipt-missing`).
- With a negotiated protocol: after the seal, documents are written only through `cycle apply` to
  destinations the approved write policy grants, then `cycle finish`; no sensor run is needed.
- `protocol: null` now abandons the opened run: left open it freezes the sensors after the QA mark.
- The `--fast` `skipped` exception also requires a `reason` not starting with `quality-cycle-`.
- A certified quality run has no trivial Change Record opt-out; a local merge first checks that the
  verified commit holds the base.

Versions: development-process 2.5.0, executing-plans 2.4.1, finishing-a-development-branch 2.6.0,
harness-retro 3.3.0, post-implementation-docs 2.4.0, subagent-driven-development 2.8.1,
verification-before-completion 1.8.0, writing-plans 2.7.0. Bundle `dev` stays 4.17.0.

## feat(process): proportionate execution, verifiable review and seal (R3) — 2026-12-26

- With any CLI: the full suite runs once, on the candidate that is sealed or QA'd (a CI run of
  the same commit counts). Each implementation or correction round, and slice DONE, run declared
  and affected tests plus `awm sensors run --slice` only when every sensor running the test suite
  is scoped (`closureOnly`) or none exists, otherwise `--fast` (where `skipped` with no `fast`
  sensor is expected); a change to shared code brings the suite forward.
- Trade-off: security, depcheck and the whole suite run only in the full no-flag gate on the
  candidate, which stays mandatory before anything closes.
- General review owns integration and performance, with a measured count for repeated
  per-element cost. An install or launch failure is not a behavioural RED.
- Authorized `.stitch/designs/` retirement moved from `finishing-a-development-branch` to
  `post-implementation-qa`, before the candidate is frozen.
- With a negotiated protocol only: reserved dispatches, `AWM-DISPATCH/1` header, one
  `AWM-VERDICT/1` line per reviewer and `cycle seal` after QA.
- A proof now fails when its requirement is not met or regresses (R2 wording fix).
- CI runs `npm run test:compact-cli` once in `portability`, plus installed review and seal cases
  against a CLI compiled from a pinned public commit. That is prerelease source evidence, not a
  published or certified pair; `cli-certification.json` is unchanged.
- Versions: `subagent-driven-development` 2.8.0, `executing-plans` 2.4.0,
  `post-implementation-qa` 2.6.0, `finishing-a-development-branch` 2.5.0,
  `requesting-code-review` 1.3.0, `test-driven-development` 1.1.0,
  `verification-before-completion` 1.7.0, `development-process` 2.4.0,
  `writing-plans` 2.6.3, `dispatching-parallel-agents` 1.1.0, `using-git-worktrees` 1.2.0
  (a green CI run of the base commit is the baseline), `setup-sensors` 1.5.0,
  `receiving-code-review` 1.1.2. Ships in bundle
  `dev` 4.17.0.

## feat(process): verifiable design and proportionate proofs (R2) — 2026-12-26

- New `writing-plans/references/compact-authoring-v1.md`: authoring mark, per-slice
  `Impacto` line and per-requirement `Prueba` line, written with any CLI version.
- Design contract asks for verifiable requirements and the impact of a changed
  contract; the plan Self-Review contrasts each proof with the result it claims.
- With a negotiated protocol only, a new plan declares it (`quality-cycle.md`).
  A planless correction now means no plan for that correction.
- `writing-plans` 2.6.2, `brainstorming` 1.6.0, `development-process` 2.3.0,
  `systematic-debugging` 1.3.1. Ships in bundle `dev` 4.17.0.

## feat(process): quality cycle entry routes and flow indexes (R1, inactive) — 2026-12-26

- `development-process` 2.2.0 and `systematic-debugging` 1.3.0 carry an
  `AWM:FLOW v1` index tied to their routing tables; the direct TDD route stays
  distinct from the planned one.
- New `development-process/references/quality-cycle.md`: the only condition for
  `awm cycle`. Without that command the flow is unchanged.
- `brainstorming` 1.5.0, `writing-plans` 2.5.0, `using-git-worktrees` 1.1.0:
  reach that reference at entry and workspace hand-off.
- Bundle `dev` 4.16.0→4.17.0. The protocol is not activated; see
  `docs/quality-evidence-activation.md`.

## feat(process): QA worktree mutations, severity rubric, verify-cmd-source — 2026-10-20

- `post-implementation-qa` 2.3.0: `deep-review-prompt.md` adds a severity rubric
  (`important` only for real-author / trust-boundary failures; esoteric cases ≤
  `minor`) and requires the tests lens to run mutation probes in an isolated
  `git worktree`, never the shared checkout.
- `writing-plans` 2.4.0 and `writing-skills` 1.1.0: extend
  `verify-cmd-source-before-documenting` to plan/skill prose that asserts CLI
  flags, exits, or command semantics.
- New mutation-pinned gate `tests/r77-process-hardening-contract.test.mjs`
  (`npm run test:r77`), wired into `validate.yml` and `auto-tag.yml`.
- Bundles: `dev` 4.11.0→4.12.0, `authoring` 1.2.0→1.3.0. Closes
  Kodria/awm-baseline-registry#77.

## feat(skills): Change Record in writing-plans and finishing — 2026-10-17

- `writing-plans` 2.3.0: the plan header declares the planned Change Record
  slug and the acceptance criteria that feed `manual_validation`, or the
  opt-out `**Change Record:** ninguno — <razón>`; `type`, `scope` and
  `semver` are derived by the CLI, never declared.
- `finishing-a-development-branch` 2.2.0: new Step 4.1 for Options 1 and 2 —
  version gate, commit, `awm sensors run`, `awm change new` (or `--refresh`),
  narrative, record commit and `awm change validate --strict`; it stops like
  failing tests on any failure except the stated limitations below and an
  existing record this branch added (`--refresh`). The `Change-Record: none`
  trailer is used only when the plan declares the opt-out or, interactively,
  the human decides; never by the agent's own judgment nor after a failing
  step. The Option 2 PR/MR body is built from the record and links it.
- Both declare `agentic-workflow-manager` ≥ 9.20.0. With a missing or older
  CLI, or sensors declared `opt-out`/`native-gate`, finishing states the
  limitation and continues without a record, never inventing one. The
  registry floor `minCliVersion` stays 9.14.0.
- New mutation-verified gate `tests/r17-change-record-skills-contract.test.mjs`,
  wired into `validate.yml` and `auto-tag.yml`. Kodria/agentic-workflow#217 R7.

## fix(ci): gate previously orphan registry tests — 2026-10-07

- Wire `r5-track-contract`, `sensor-pack-js-ts-variants`,
  `sensor-pack-schema-equivalence`, and `sensor-pack-eslint-semantics` into
  `validate.yml` and `auto-tag.yml`. Measured: all four are pure Node (no
  eslint/semgrep/python toolchain); validate is the right surface.
- Add `tests/workflow-test-coverage.test.mjs` so a future ungated
  `tests/*.test.mjs` fails CI instead of staying silently green. Closes #61.

## fix(ci/sensors): slim gates + npm 11 test variant — 2026-10-07

- **CI gates:** blocking portability/auto-tag install the declared certified CLI
  pair, not npm latest. `cli-latest-smoke` probes latest with
  `continue-on-error`. R15 no longer hard-pins exact spine skill versions
  (bumps stay gated by `check-skill-version-bumps.sh`). RF-1.5 accepts
  suspended watch or classic `missing` JSON.
- **js-ts test sensor:** add `npm-11-script` (`>=11.0.0 <12.0.0`, certified
  `=11.16.0`) so Node 24 / npm 11 without pnpm still resolves a test sensor.
  Pin + certification workflow exercise. Closes issue #62.

## fix(hooks): Claude/Codex ledger JSON + CLI 9.16.0 watch suspension — 2026-10-07

- `hooks/session-start` (Claude) and `hooks/codex-session-start` now parse
  `awm ledger list` as the pretty-printed JSON array the CLI prints, matching
  `hooks/cursor-session-start`. Open ledger items are only `polarity ===
  "finding"` entries, rendered as `- [<severity>] <signature>: <desc>`, newest
  8 first. Wins and `compaction-reanchor` audit entries are omitted. Non-JSON
  or non-array output omits the section (fail-open).
- Tests stub `awm` with real JSON-shaped output so a line-split regression
  fails CI. Closes issue #70.
- **dev 4.9.1:** RF-1.5 and `harness-retro` catch up to CLI 9.16.0 durable-custody
  suspension (`awm watch` actions refuse; help remains). Suspended
  `journal-status` is treated as a missing journal, not a hard failure.

## Cursor native hooks — 2026-09-28

- Three native Cursor hooks, installed by the CLI under
  `<AWM_HOME>/hooks/cursor/`: `hooks/cursor-session-start` as `session-start`
  (`sessionStart`: using-awm, `CONSTITUTION.md` and the re-anchor block as
  `additional_context`, plus a `heartbeat.json` next to the installed script),
  `hooks/cursor-pre-compact` as `pre-compact` (`preCompact`: marks the
  conversation for re-anchoring in `<AWM_HOME>/hooks/cursor/state/`) and
  `hooks/cursor-post-tool-use` as `post-tool-use` (`postToolUse`: claims that
  marker once and injects the re-anchor block after a compaction).
- `using-awm.md` location contract: the Cursor hook reads the composed payload
  from `<AWM_HOME>/hooks/cursor/using-awm.md`, which the Cursor CLI adapter
  writes. It never reads `<AWM_HOME>/hooks/using-awm.md`, the Claude adapter's
  file, so Cursor works without Claude installed.
- The Cursor hook renders only the `finding` entries of the `awm ledger list`
  JSON output as open ledger items; wins are not open items. (Claude/Codex
  parity for this contract landed in the 2026-10-07 entry above; issue #70.)
- Claude guard: Cursor also runs `~/.claude/settings.json` hooks, so
  `hooks/session-start` now exits silently when `CURSOR_VERSION` is set and
  either `${AWM_HOME:-${HOME:-}/.awm}/hooks/cursor/session-start` or its own
  sibling `$(dirname "$0")/cursor/session-start` exists (the latter covers a
  custom `AWM_HOME` that Cursor does not export). A dangling symlink counts as
  not installed. Outside Cursor its output is byte-identical, apart from the
  plan tie-break below.
- Plan tie-break: all three session hooks (`hooks/cursor-session-start`,
  `hooks/codex-session-start` and `hooks/session-start`) now break equal-mtime
  plan ties in UTF-8 byte order on every locale (the Node hooks with
  `Buffer.compare`, the Claude hook with `LC_ALL=C ls -Lt`), so a tie no longer
  makes them name different active plans. Under a non-C locale the Claude hook
  previously followed locale collation (`a-plan.md` before `B-plan.md`); it now
  picks `B-plan.md`, as the Node hooks do.
- Plan scan (A10/A11): all three session hooks skip dot-prefixed names, follow
  symlinks to regular files, skip devices/FIFOs/non-files, refuse plans over
  1 MiB, and order candidates by followed `mtimeNs` (nanoseconds) so they name
  the same active plan. The Claude hook lists with `ls -Lt` (not plain `-t`) so
  Linux orders by the target's mtime, matching Node `statSync`.
- Goal extraction: `**Goal:**` and the H1 fallback are line-bounded (`[ \t]`,
  not `\s`) in Cursor and Codex, so an empty Goal line never captures the next
  body line.
- Cursor stdin: each Cursor hook caps stdin at 1 MiB, resets the EAGAIN retry
  budget on every successful read, recovers `conversation_id` from a truncated
  payload when needed, and `post-tool-use` forwards only `conversation_id` /
  `workspace_roots` to `session-start --reanchor`.
- CI: `validate-portability.mjs` gates each Cursor hook (present, executable,
  required concepts) and `validate.yml` / `auto-tag.yml` run
  `npm run test:cursor-hooks`.
- CLI Plan B (the Cursor adapter) requires this registry tag as its minimum.

## Registry floor 9.14.0 — 2026-09-26

- `minCliVersion` 9.13.0 -> 9.14.0, the first CLI that admits a journal-less
  `proveedor-nativo` unattended plan, which dev 4.9.0 describes. Certified tag
  `v9.14.0` at `b3f791fd6bab2d6e4f5a44b0c7eeadc9edeba916`; routing protocol
  digest unchanged. Dev 4.9.0 shipped in v4.8.0 with the 9.13.0 floor; with an
  older CLI that admission blocks with ADMISSION_JOURNAL_BINDING_REQUIRED
  instead of admitting.

## dev 4.9.0 — 2026-09-26 (durable custody is opt-in again)

- Unattended execution works again as it did before CLI 9.8.0: a
  `proveedor-nativo` (compact v1) plan with no journal on its branch is admitted
  with `journal: not-required` and runs as one native provider session that
  dispatches its own subagents and runs its own verification, with every
  process gate (admission, sensors, TDD, reviews, QA) intact.
- The journal, `awm watch` supervisor and verification jobs become the explicit
  opt-in to durable custody (`awm watch --init --plan`). Once a journal exists it
  must be current; `awm-routed` (compact v2) always requires it.
- `subagent-driven-development` 2.5.0, `harness-retro` 3.2.0, and the
  `writing-plans` admission reference and plan reviewer prompt state the opt-in.
- Requires the CLI release that admits journal-less native v1 unattended plans;
  the floor moves with it.

## dev 4.8.0 — 2026-09-26 (close the cycle in the same generation)

- `subagent-driven-development` 2.4.0: after the last task the unattended
  controller does not end its turn. In the same generation it requests every
  pending CycleVerificationPlan item with `awm job request --generation <token>
  --satisfies <itemId>`, waits with the step-3 heartbeats and runs
  `awm job gate`. A replacement generation that finds every task done goes
  straight to closure and never redispatches a task.
- Why: in the second real unattended v1 smoke (Kodria/agentic-workflow#196), S1
  finished with one attempt and both reviews passed, but the Codex controller
  ended its turn before requesting the cycle-level verifications it had
  planned, so the cycle could not close. The CLI side (relaunching the
  controller for a pending closure instead of custody) ships separately.

## dev 4.7.0 — 2026-09-26 (controller heartbeat during subagent waits)

- `subagent-driven-development` 2.3.0: the unattended controller emits
  `awm job controller-heartbeat` right before every wait on a subagent and never
  waits without a bound — it waits in slices of at most 2 minutes with a
  heartbeat between them. An expired slice is not a subagent failure and never
  authorizes a redispatch. A platform with only an unbounded blocking wait must
  say so and have `awm watch` launched with timeouts that cover the longest
  expected subagent run.
- Why: in the first real unattended v1 smoke (Kodria/agentic-workflow#196), a
  Codex controller blocked in a native wait for the specification reviewer sent
  no heartbeat for more than 5 minutes, its own process looked idle, and the
  supervisor entered a false R4.2b custody. Nothing was killed, but the cycle
  stopped. The CLI side (descendant-tree activity) ships separately.

## dev 4.6.0 — 2026-09-25 (explicit dispatch mode)

- `writing-plans` 2.2.0: every new plan declares `**Modo de despacho:**`
  `proveedor-nativo` (compact-slices/v1, the default when the owner has not
  explicitly chosen AWM routing) or `awm-routed` (compact-slices/v2), and is
  validated with `awm plan validate --require-dispatch-mode`. An `awm-routed`
  plan whose routing readiness is unavailable stops and reports the blocker; it
  is never silently rewritten as v1. A blocked v2 journal is never converted or
  resumed under another mode: native continuation goes through a separate,
  accepted v1 continuation plan (`compact-migration-v1.md`).
- The routing consumer reference states the CLI's real behaviour: a
  `proveedor-nativo` plan dispatches natively and `--opt-in-v1` on it is blocked
  with `ROUTING_DISPATCH_MODE`.
- The registry now requires published AWM 9.13.0, the first release with
  `--require-dispatch-mode`. The certified CLI is tag `v9.13.0` at
  `d39807b1044731a19f056905bea7e940fa8d325e`; its routing protocol digest is
  unchanged. Native acceptance (level 5) remains UNTESTED.
- The dev bundle skips to 4.6.0 because this changelog already used the 4.4.0
  and 4.5.0 headings for releases whose bundle metadata never carried them.

## Model-routing lifecycle compatibility — 2026-09-24

- The dev bundle adds one-time Codex and Claude machine enrollment guidance,
  native child-event custody, explicit full-capability fallback, and durable
  unattended routing diagnostics. A receipt remains current while the relevant
  runtime, account, configuration, and approved selection remain unchanged;
  ordinary work does not renew it on a 24-hour timer.
- The registry now requires published AWM 9.12.0. The certified CLI is tag
  `v9.12.0` at `b3e940f823a6167eab710034c1189e51acaba371`; its routing
  protocol digest is unchanged. Machine-specific native acceptance remains
  UNTESTED until a real local child dispatch produces the required receipt.
- Historical release tests retain their original minimum boundaries without
  freezing the registry's current floor or dev bundle version forever.

## dev 4.5.0 / product 1.4.0 — 2026-09-20 (CLI floor decoupled from currentness)

### Changed
- `minCliVersion` is now a **compatibility floor and nothing else**. It stopped
  doubling as "the exact CLI version CI must install", which is what turned this
  repository's CI red on every CLI patch release —
  Kodria/agentic-workflow#164. Reproduced before the change in the
  CI-equivalent environment (`AWM_R16_INSTALLED_ACCEPTANCE=1`, the 9.7.1
  control, npm 10.8.3) with 9.11.2 published and the floor at 9.10.2: the CLI
  installed at the floor reported *itself* stale and admission blocked on
  `ADMISSION_CURRENTNESS_BLOCKED` (3 pass / 1 fail), while a CLI above the floor
  was rejected outright by the runtime guard (0 pass / 4 fail). After the change
  the same environment is 4 pass / 0 fail with the CLI at 9.11.2 and the floor
  left at 9.10.2.
- New `cli-certification.json` holds the declared immutable pair the routing
  evidence rests on — certified version, its public commit SHA, its protocol
  digest, and the two negative-control versions. Provenance stays **declared,
  never derived at run time**; it simply no longer lives inline in two
  workflows, and it moves on re-certification rather than on every CLI release.
  `scripts/cli-certification.mjs` validates it, proves the certified CLI clears
  the floor and each negative control sits below it, and emits the pins as
  `KEY=value` lines for `$GITHUB_ENV`.
- Both CI surfaces now install the version resolved from npm at run time — what
  a user installing today actually gets — after proving it satisfies the floor
  with `--assert-floor`. The acceptance's "prerelease is not a PASS" claim is
  kept by making CI declare the exact version it installed
  (`AWM_INSTALLED_CLI_VERSION`) instead of demanding the CLI equal the floor.
- `scripts/r2b-release-gate.mjs --mode published` requires the observed CLI to
  **clear** the floor rather than equal it; `floorUpdateRequired` is replaced by
  `floorSatisfied`. The declared tag must still resolve to the declared commit.
- `tests/r2b-release-prepublication.test.mjs` and the new
  `tests/cli-floor-decoupling.test.mjs` are wired into both CI surfaces. The
  release-gate test had never been run by any workflow.
- The r15 validate-workflow ordering gate asserted `indexOf(command) > install`
  without first proving the install step existed, so a missing step yielded
  `-1` and made every comparison trivially true. It now fails closed.

### Unchanged
- The floor value itself stays **9.10.2**, and level 5 native runtime stays
  **UNTESTED**.

## dev 4.4.0 / product 1.4.0 — 2026-09-19 (public-tag level closed)

### Changed
- `docs/acceptance/r2b-native-routing.md` level 4 closes as **PASS**, bound to
  tag `v4.3.0` at `e17f5e303d2ea5ef060e830ca61abae1f0f867b3`. Its guard changes
  rather than disappears: the condition it named ("BLOCKED until a registry tag
  exists") has been met, so it is replaced by the invariant that outlives it —
  a PASS must rest on an exact tag plus a 40-character commit, and must keep
  refusing to carry native-runtime evidence.
- `minCliVersion` raised to **9.10.2**, and the pinned candidate SHA in both
  workflows with it. The floor tracks the published CLI because consumed
  contract currentness compares the installed CLI against what is actually
  published: a floor left behind makes CI install a CLI that then reports
  itself stale, and admission blocks on `ADMISSION_CURRENTNESS_BLOCKED` before
  the diagnostic the acceptance is asserting can appear.

### Unchanged
- Level 5 native runtime stays **UNTESTED**. Public-tag evidence never moves it,
  and the section now says so explicitly so the two cannot be read together.

## dev 4.3.0 / product 1.4.0 — 2026-09-19 (R2-B approval paths reachable)

### Changed
- `minCliVersion` raised to **9.10.0**. On 9.9.0 neither approval path could be
  completed from outside the CLI's own test suite: `--expected-digest` was
  mandatory and no command disclosed the canonical digest, and
  `model-policy capabilities approve` was mis-registered so `--file` was
  undefined on every invocation and it could never approve anything. 9.10.0 adds
  the read-only `model-policy digest` and repairs that wiring.
- `docs/acceptance/r2b-native-routing.md`, "Operating the acceptance": the
  procedure now reads the digest before approving, for the policy and for the
  capability receipt, and records that attestation is renewable rather than
  one-off.

### Added
- `CMD-INSTALLED` covers the **positive** approval path, previously unreachable
  from this repository. The digest comes from the candidate binary, so the
  registry still never computes one and the forbidden second parser stays
  unwritten. It proves, against the real published binary: digest → approve for
  both schemas → `status` reporting approved/current → `plan resolve` returning
  a routed envelope per semantic profile → approved effort degradation that
  keeps its routed model → withdrawal through `--replace-digest`. The case is
  falsifiable: against published 9.9.0 it fails with `unknown command 'digest'`.

### Unchanged
- Native runtime acceptance stays **UNTESTED**. The receipts the new case
  approves are authored by the test, so their capability claims are fixture
  input, not attestation. A routed run still requires the supervisor's applied
  acknowledgement, which no hand-issued command sequence can stand in for.

## dev 4.2.0 / product 1.4.0 — 2026-09-18 (R2-B provider-neutral routing)

### Added
- Compact v2 authoring with semantic `implementerProfile` values (`mechanical`,
  `integration`, `judgment`). Plans never name a concrete model or vendor; the CLI owns
  resolution, policy and custody. Compact v1 keeps working, with routing visibly
  unavailable rather than silently skipped.
- One shared consumer reference, `subagent-driven-development/references/model-routing-v1.md`:
  resolution, frozen envelope, generation reservation, applied ack, native invocation,
  observation and recovery. Mismatch blocks; an unknown dispatch outcome requires custody
  reconciliation; an emission receipt is not an applied ack.
- Routed custody sections in the architecture consumers (`architecture-advisor`,
  `architecture-assessment`, `architecture-extraction`).
- `docs/acceptance/r2b-native-routing.md`, which keeps five evidence levels separate:
  structural, compiled, installed, public tag and native runtime.

### Changed
- `minCliVersion` is now `9.9.0`, the first published release advertising
  `compact-slices/v2`, taken from actual publisher output.
- Validation CI and the tag-producing job both run the routing contract, the paired
  installed acceptance against the real published binary plus an unmodified older negative
  control, and the release gate that ties the floor to the observed published CLI — all
  before a tag is pushed.

### Rollout boundary
Requires `agentic-workflow-manager` 9.9.0. Installed acceptance passed against the real
published 9.9.0 with a 9.8.0 negative control. Real native routing on Codex and on Claude
remains UNTESTED: fixture evidence is never native certification, and an unverified
capability never satisfies routing. Local registry sensors are all deliberately disabled,
so the local verdict stays `not_certified` under R8 and is never relabelled `pass`.

## dev 4.0.0 — 2026-09-16 (R1 source; publication pending)

### Changed
- Compact v1 is the only executable implementation-plan family. Incomplete ownership,
  requirements or safe serial boundaries return `planning-required`; historical plans are
  preserved byte-for-byte and migrated only to separately accepted continuations.
- The corrected example uses the validator's canonical five subsections and real test
  commands. Every lifecycle consumer requires CLI admission/current identity; unattended
  dispatch additionally requires bound healthy journal and observable supervisor custody.
- Independent spec/quality identities, TDD, final review, Track A/B QA, docs, retro, sensors,
  verification and finishing remain mandatory. Evidence Capsule v1 is unchanged.
- Retro checks current-branch journal status rather than a global directory, and does not
  fabricate registry metadata in CLI projects or completed cycles for unused bootstrap state.

### Rollout boundary
Requires compatible `agentic-workflow-manager` 9.8.0 after its actual CLI-first publication.
Source/prerelease gates do not establish published or installed acceptance; R1 remains
unavailable until isolated installed pair acceptance and #148 migration dry run pass.
No R2 model policy, semantic profiles or compact parallel schema is included.

## dev 3.9.3 — 2026-09-05

### Fixed
- `using-awm` no longer hardcodes the opt-in documentation registry's orchestrator; the
  owning registry supplies it through AWM's declared-orchestrator contract.
- R9 now rejects bare built-in routing references that do not resolve to local baseline
  skills, including an explicit mutation proof for external hardcodes.

### Nota de versión
Bundle `dev` 3.9.2 → 3.9.3 (patch): restores the registry ownership boundary for
documentation routing without changing the built-in product/development pair.

## process 1.0.1 — 2026-09-04

### Fixed
- `process-lifecycle` now publishes an HTA structure example in the literal syntax accepted by
  `awm process list`: unadorned `SG-N` lines and nested `OP-N.x` lines whose numeric prefix
  identifies their parent.
- The R11 contract now rejects parser-incompatible examples, and validation plus the release
  job execute the published example against the compatible CLI before a registry tag can ship.

### Nota de versión
Bundle `process` 1.0.0 → 1.0.1 (patch): corrige la desincronización entre el ejemplo de
autoría, su contrato ejecutable y el parser publicado del CLI.

## dev 3.9.2 — 2026-08-27

### Fixed
- The R8 registry-closure policy now has one versioned owner under `setup-sensors`; execution
  and completion skills link it instead of maintaining divergent copies. R8 mutation coverage
  rejects a missing owner/link and any local policy restatement.

### Nota de versión
Bundle `dev` 3.9.1 → 3.9.2 (patch): process-policy deduplication with executable ownership
and release-metadata verification.

## dev 3.9.1 — 2026-08-27

### Fixed
- R8 preserves `overall: pass` as absolute whenever any sensor is applicable. The registry-only
  closure exception now requires every declared sensor to be explicitly disabled, preserves local
  `not_certified`/`skipped` verdicts as non-pass, and requires versioned R8 evidence for the
  candidate SHA in both validation and the release-producing auto-tag job.

### Nota de versión
Bundle `dev` 3.9.0 → 3.9.1 (patch): QA correction to the sensor-gate process contract and its
mutation-tested release evidence.

## dev 3.9.0 — 2026-08-27

### Added
- Compact `compact-slices/v1` planning and complete-slice execution are certified against the
  observed published CLI `agentic-workflow-manager` 9.4.1, with portable CLI acceptance and
  release-job gates before tagging.

### Changed
- Unattended compact handoff now requires strict currentness while legacy and parallel plans
  retain their existing full-quality execution, final QA, documentation, retro, and finish gates.

### Nota de versión
Bundle `dev` 3.8.0 → 3.9.0 (minor): additive compact-plan compatibility and release evidence;
no generalized cost or quality claim is made from this single cycle.

## dev 3.8.0 — 2026-08-25

### Added
- Context Kernel v1 migration contract, protected kernel regions, and native role-selective
  Evidence Capsule retrieval. Initial role capsules carry compact context references; a single
  named native read batch is permitted before visible full-context fallback.
- Release workflows now run the Context Kernel contract and published-CLI acceptance gates
  before a registry delivery tag is created.

### Changed
- The registry requires `agentic-workflow-manager` `9.3.0`, the first published CLI that
  validates Context Kernel v1 metadata. Legacy projects retain visible full context and partial
  metadata fails closed.

### Nota de versión
Bundle `dev` 3.7.0 → 3.8.0 (minor): additive Context Kernel v1 and bounded role retrieval.

## dev 3.5.4 — 2026-08-24

### Changed
- `tests/cycle-evidence-capture-contract.test.mjs`: updated its `assertCanonicalActivePlanResolver`
  to match the corrected resolver from the `dev 3.5.2` fix — this contract test
  had locked in the OLD (buggy) resolver's shape as "canonical", so fixing
  `harness-retro/SKILL.md` alone left 4 of its assertions red. Also widened
  the capture-failure-exit-before-archive check to tolerate the block's new
  indentation (now legitimately nested inside a journal-existence check), and
  added a RED mutation test for the new `awm-retro-complete` exclusion guard.

### Nota de versión
Bundle `dev` 3.5.3 → 3.5.4 (patch): el contrato ejecutable de `harness-retro`
quedó desalineado con su propio fix anterior en este mismo ciclo; se corrige
para que ambos describan el mismo comportamiento correcto.

## dev 3.5.3 — 2026-08-24

### Changed
- `harness-retro`: `awm evidence capture` (Step 11) is now gated on `.awm/journal/`
  actually existing on the project before requiring it. The command's own
  implementation (`cli/src/commands/evidence/index.ts`) treats a missing
  journal file identically to a corrupt one and cannot succeed without
  journal-first mode — which is explicitly opt-in elsewhere in this same
  skill ecosystem. Treating capture as unconditionally mandatory made Step 11
  permanently unsatisfiable on any non-journal project; this is very likely
  the root cause of the prior cycle's silently-skipped archive (see the
  3.5.1 entry below).

### Nota de versión
Bundle `dev` 3.5.2 → 3.5.3 (patch): tercer fix de proceso en `harness-retro`
dentro del mismo ciclo — la causa raíz probable de los dos anteriores.

## dev 3.5.2 — 2026-08-24

### Changed
- `harness-retro`: fixed the plan resolver used by its own cycle-evidence-capture
  step (Step 11). It reused `development-process`'s SessionStart re-anchor
  resolver, which looks for a plan with OPEN checkboxes and no `awm-qa-complete`
  marker — the opposite of the plan a retro is actually closing (checkboxes
  done, `awm-qa-complete` present). With more than one plan in `docs/plans/`,
  this silently captured evidence against the wrong plan. Now resolves on
  `awm-qa-complete` present / `awm-retro-complete` absent instead.

### Nota de versión
Bundle `dev` 3.5.1 → 3.5.2 (patch): segundo fix de proceso en `harness-retro`
dentro del mismo ciclo, encontrado al ejecutar el propio Step 11 contra el
plan real de R1b.

## dev 3.5.1 — 2026-08-24

### Changed
- `harness-retro`: added a post-archive verification step (`awm ledger list`
  must return empty after `awm ledger archive`, or the retro stops instead of
  adding `awm-retro-complete`). An R1a→R1b handoff carried ~180 unarchived,
  already-resolved ledger entries into R1b's retro because a prior archive
  step's success was never independently confirmed.
- `AGENTS.md`: extended the `reusar-guarda-de-symlink-en-lectores-de-contenido-de-registry`
  lesson to cover sanitization/normalization guards generally (not just
  symlink checks), with a second confirmed occurrence from this cycle
  (control-char stripping and `--verify` comparison normalization mismatch).

### Nota de versión
Bundle `dev` 3.5.0 → 3.5.1 (patch): fix de proceso dentro de `harness-retro`
(contenido de skill existente, sin cambio de contrato del bundle) más una
lección curada en `AGENTS.md`.

## process 1.0.0 / authoring 1.2.0 — 2026-08-24

### Added
- `bundles/process/bundle.json`: new bundle `process` at `1.0.0`, `baseline`
  scope, `dependsOn: ["authoring"]`. Ships the `process-lifecycle` skill,
  which elicits, generates, verifies, and modifies AWM process models and
  their orchestrators.

### Changed
- `bundles/authoring/bundle.json` promoted from `project` to `baseline` scope
  (`1.1.1` → `1.2.0`). `process`'s `REQUIRED SUB-SKILL: writing-skills`
  dependency needs `authoring` installed for every baseline user, not just
  contributors working on AWM itself. Its description also drops the stale
  "(enable only in the agentic-workflow repo)" framing — registry authoring
  became an end-user activity once R1+R2 of declared orchestrators shipped.
- `catalog.json` synced to the `process` and `authoring` versions/scopes above.
- `scripts/validate-portability.mjs`'s skill-count gate bumped `38` → `39` to
  account for the new `skills/process-lifecycle/` directory.
- `README.md`'s bundle table gains a `process` row and reflects `authoring`'s
  new `baseline` scope.

### Nota de versión
`process` bundle new at `1.0.0`. `authoring` bumps `1.1.1` → `1.2.0` (minor):
promoting to `baseline` scope is additive — existing `project`-scope
consumers keep working, the change only widens who gets it. Part of the
process-lifecycle R1b delivery.

## dev 3.4.0 — 2026-08-22

### Changed
- `harness-retro` now captures cycle evidence for the canonical active plan
  before it archives the ledger. Capture failure stops the close flow, including
  in unattended mode, so archival cannot discard the evidence needed for audit.
- The registry requires `agentic-workflow-manager` `8.5.0`, the first published
  CLI with `awm evidence capture`. Older CLIs fail loudly with a shell-safe
  upgrade command instead of silently skipping this compatibility boundary.
- Validation and release gates execute the cycle-evidence contract, including
  mutations for stale plans, capture ordering, failure propagation, and safe
  upgrade instructions.

### Nota de versión
Bundle `dev` 3.3.0 → 3.4.0 (minor): additive retrospective evidence capture
with an explicit CLI compatibility boundary.

## dev 3.2.0 — 2026-08-21

### Changed
- Published the conclusive execution gates for sensor packs. The registry now
  requires `agentic-workflow-manager` `8.1.5`, the released CLI that enforces
  finite timeout evidence, literal changed-file argv, non-success exits for
  every non-pass verdict, static readiness, and empirical unattended preflight.
- `js-ts` ships bounded timeout and changed-command recommendations plus the
  ESLint 8 TypeScript/JavaScript overlay certified against real source,
  JavaScript findings, and ignored generated output. The development workflow
  skills now stop unattended progression for every inconclusive outcome and
  require a justified finite timeout override followed by a conclusive rerun.
- Registry release certification executes the sensor-pack and workflow-contract
  gates before creating the delivery tag. This is a coordinated breaking
  release boundary: registries carrying these packs must not be consumed by a
  CLI older than `8.1.5`.

### Nota de versión
Bundle `dev` 3.1.0 → 3.2.0 (minor): additive pack and workflow capabilities.
The registry PR uses a conventional breaking title so `auto-tag.yml` advances
the independently delivered registry tag at the compatibility boundary.

## dev 3.0.1 / product 1.3.1 / frontend 2.1.1 / authoring 1.1.1 — 2026-08-18

### Added
- `LICENSE` (Apache-2.0) y `NOTICE` en la raíz. Hasta ahora el registry se distribuía **sin licencia alguna** — ni archivo ni mención en ningún documento — lo que equivale a "todos los derechos reservados" sobre el artefacto que `awm update` entrega a cada máquina consumidora.
- `license: Apache-2.0` en el frontmatter de las 37 skills. El campo pertenece a la especificación Agent Skills y hace que la procedencia viaje con la skill, también cuando `awm export` la lleva fuera del registry.
- `SECURITY.md`: canal de reporte privado y modelo de amenaza propio de un registry de contenido — inyección de prompt en el cuerpo de una skill, hooks y scripts que corren en la máquina del desarrollador, packs que invocan toolchains reales.
- `CONTRIBUTING.md`: la §5 de Apache-2.0 ya hace inbound = outbound, así que no se exige firma DCO por commit — en un flujo delegado a agentes el autor del commit es una herramienta y una firma suya no certifica nada; el PR es la certificación. Incluye la regla con disparador sobre relicenciamiento y las dos reglas de proceso que más se olvidan.
- `README.md`: el registry no tenía ninguno. Explica cómo se consume (por tag, nunca por clone), el layout, los cuatro bundles y las dos invariantes que gobiernan cualquier edición.
- **Gate ejecutable de licencia:** `scripts/validate-portability.mjs` ahora exige `license: Apache-2.0` en el frontmatter de cada `SKILL.md`, con dos mutaciones nuevas en `tests/validate-portability.test.mjs` (campo ausente y licencia divergente). El validador pasó de 15 a 17 mutaciones cazadas. Sin este gate, la declaración de licencia dependía de acordarse en cada skill nueva.

### Changed
- `tests/r3-release-metadata.test.mjs` fijaba `bundles/dev` en la versión literal `3.0.0`, de modo que **cualquier release lo rompía** — y la coherencia `catalog.json` ↔ `bundle.json` que decía cuidar ya la verifica `validateBundleVersions` para los cuatro bundles. Se retiran esas dos aserciones y se conserva lo único que protegía algo real, ahora expresado como piso: `minCliVersion` nunca puede quedar por debajo del contrato R3. Verificado por mutación (bajar el piso falla; subirlo pasa). La aserción exacta sobre el CHANGELOG se mantiene: guarda un registro histórico, que sí debe ser inmutable.

### Nota de versión
Bump patch en los cuatro bundles: el cambio es metadata de licencia, sin alteración de comportamiento de ninguna skill. Las 37 skills suben patch porque su frontmatter cambió y `skill-version-check` lo exige. Decisión de licencia: [agentic-workflow#84](https://github.com/Kodria/agentic-workflow/issues/84) y [#31](https://github.com/Kodria/awm-baseline-registry/issues/31).

## dev 3.0.0 — 2026-08-15

### Changed
- Published the breaking R3 compatible sensor-pack contract: first-party `pack.json` files use v2 variant and compatibility metadata while the nested coverage catalog remains schema v1. The registry now requires the released `agentic-workflow-manager` `8.1.0`, the first published CLI able to consume, probe, and report that contract.
- Existing projects with legacy packs or manifests remain explicitly degraded/unverified until `awm sensors init` performs the supported migration; unknown schema versions fail loudly instead of being reinterpreted.
- `harness-retro` runs the read-only empirical coverage analysis once after QA and before ledger archival. Compatibility outcomes remain distinct from certification so unsupported or future tool versions cannot become false greens.

### Fixed
- ESLint 8 variants now declare the native project configuration that selects them: eslintrc and flat-config projects are distinguishable by the version-aware CLI instead of resolving only by priority.

### Nota de versión
Bundle `dev` 2.10.0 → 3.0.0 (major): the public R3 sensor-pack contract is breaking. The release PR must use a conventional breaking title so auto-tag advances registry `v1.16.1` to `v2.0.0`.

## dev 2.10.0 — 2026-08-11

### Added
- Contrato `coverage.schemaVersion: 1` para los cuatro sensor packs (`generic`, `js-ts`, `python`, `shell`): clases genéricas, detectores literales y remedios read-only consumidos por `awm sensors coverage`. Los gates ejecutables de coverage y mutaciones validan la forma del catálogo, referencias a sensores, comandos, paths y markers de evidencia, además del desacoplamiento de proyectos concretos.

### Nota de versión
Bundle `dev` 2.9.0 → 2.10.0 (minor): contrato aditivo de metadata de coverage y gates de release. No se modifica ninguna skill ni su frontmatter.

## dev 2.8.0 — 2026-08-07

### Added
- `sensor-packs/python/pack.json` (+ `.semgrep.awm.yml`): nuevo pack para proyectos Python — `typecheck` (mypy, whole-program, sin `changedCmd`), `lint` (ruff `--output-format json`, acotable por `--changed`), `security` (semgrep, reglas genéricas: eval/exec dinámico, `subprocess(..., shell=True)` con comando no-literal, construcción de SQL por interpolación de string, deserialización insegura con `pickle`/`yaml.load`, secretos hardcodeados), `test` (pytest, sensor por exit-code), `mutation` deshabilitado (placeholder `mutmut run`).
- `sensor-packs/shell/pack.json` (+ `.semgrep.awm.yml`): nuevo pack para scripts bash/sh — `lint` (shellcheck `--format json`), `security` (semgrep: `eval` sobre variable, `curl|sh`/`wget|sh`, sustitución de comando sin comillas en posición peligrosa, secretos hardcodeados).
- `tests/sensor-pack-shape.test.mjs`: primera validación estructural de `pack.json` en todo el repo (JSON válido, campos requeridos, `{files}` presente en `changedCmd`, `configFile`/`configFileFallback` apuntan a un archivo existente) — corre sobre los 4 packs (`generic`, `js-ts`, `python`, `shell`). Añadido a `validate.yml` y al gate previo al tag en `auto-tag.yml`.

### Nota sobre `formatter`
El campo `sensors.<name>.formatter` de estos dos packs describe la herramienta real (`mypy`, `ruff`, `shellcheck`) — pero el CLI (`agentic-workflow`, `cli/src/commands/sensors/run.ts`) todavía despacha el parser de salida por **nombre de sensor** (`typecheck`→parser de tsc, `lint`→parser de eslint), no por este campo. Hasta que el CLI consuma `formatter` (tracked como Task 3.3 del plan de team-rollout-hardening), la salida JSON de ruff/shellcheck se parseará con el formatter de ESLint — incorrecto, pero no peor que el estado anterior (sin pack Python en absoluto). El campo ya dice la verdad; el consumidor todavía no la lee.

### Fixed
- `.gitignore`: la regla `*.awm.*` (agregada sin comentario en el commit inicial del repo) coincide con el propio nombre de archivo que todo sensor-pack usa para sus configs (`<tool>.awm.<ext>` — `.semgrep.awm.yml`, `eslint.config.awm.mjs`, `.dep-cruiser.awm.js`, `tsconfig.awm.json`). Los packs `js-ts`/`generic` ya estaban trackeados desde antes de esa regla (o vía `git add -f`), así que nunca se notó — pero un archivo *nuevo* de ese patrón queda invisible para `git status`/`git add` sin ningún aviso: exactamente lo que pasó al escribir `sensor-packs/python/.semgrep.awm.yml` y `sensor-packs/shell/.semgrep.awm.yml` en esta sesión (silenciosamente no trackeados hasta revisar `git diff --cached --stat` contra lo esperado). `.awm` (el directorio de estado en runtime, primera línea) ya cubre lo que esa regla parece haber querido ignorar; se elimina la línea `*.awm.*`.
- `scripts/check-skill-version-bumps.sh`: usaba diff de 3 puntos (`origin/main...HEAD`, contra el merge-base) para detectar `SKILL.md` cambiados sin bump de versión. En una rama de larga vida que se mergea a `main` más de una vez sin nunca rebasear (el patrón multi-release de este repo: R1, R2, R3... todos desde la misma rama), el merge-base queda fijo en el fork original, mucho antes de que merges posteriores avanzaran `main` — así que el chequeo re-reportaba como "cambiado sin bump" archivos `SKILL.md` ya mergeados y ya idénticos a `main`. Cambiado a diff de 2 puntos (`origin/main HEAD`, tip-a-tip), que responde la pregunta real ("¿este archivo difiere de `main` ahora mismo?") y coincide con el comportamiento de 3 puntos en el caso normal de una rama recién bifurcada.

### Nota de versión
Bundle `dev` 2.7.0 → 2.8.0 (minor): capacidad aditiva (packs Python y Shell), sin ruptura de contrato. `sensor-packs/` no vive dentro de ningún `source` de bundle en `catalog.json` — es contenido de registry top-level, entregado por el tag del repo (`auto-tag.yml`) independientemente de versión de bundle — el bump aquí sigue la convención de este CHANGELOG de versionar `dev` ante cualquier cambio de contenido notable (ver `dev 2.2.1`, fix de `sensor-packs/js-ts` sin cambios de skills).

## dev 2.7.0 — 2026-08-07

### Added
- `skills/finishing-a-development-branch/SKILL.md` (1.2.0→1.3.0) y `skills/receiving-code-review/SKILL.md` (1.0.0→1.1.0): creación de PR/MR y respuesta a comentarios de revisión inline ahora son host-agnósticas. Ambos skills detectan el host desde el remote `origin` (Step 3.5 en `finishing-a-development-branch`; el mismo check en `receiving-code-review`) y usan `gh pr create` / `gh api .../replies` en GitHub, `glab mr create` / `glab` en GitLab (con la guía hedged en vez de un flag no verificado, porque las superficies de CLI cambian con el tiempo), o degradan honestamente cuando el host no se reconoce o su CLI no está instalada: el push (o la respuesta) igual se completa y el operador recibe instrucciones concretas para terminar a mano, sin que el skill lo trate como un fallo. Antes, ambos skills asumían GitHub/`gh` sin condición — un proyecto en GitLab, o sin `gh`/`glab` instalado, no tenía un camino documentado.

### Fixed
- `skills/finishing-a-development-branch/SKILL.md`: la rama `HOST=github` de la Opción 2 asumía que `gh` siempre estaba presente y no tenía el mismo resguardo que la rama `HOST=gitlab` (que sí contemplaba `glab` ausente). Ahora, si `gh` no está instalado o no está en el PATH, reusa el mismo camino degradado que ya cubre host desconocido/CLI ausente — en vez de fallar en silencio o asumir `gh` sin verificarlo.

### Nota de versión
Bundle `dev` 2.6.0 → 2.7.0 (minor): capacidad aditiva (host-agnóstico en PR/MR), sin ruptura de contrato.

## dev 2.3.0 — 2026-08-02

### Added
- `skills/subagent-driven-development/SKILL.md`: nueva sección opt-in "Modo journal-first (continuidad durable)" — cuando el proyecto tiene el journal AWM R1 inicializado (`awm watch --init`), el controlador opera anclado al journal (`awm job reconcile`/`register`/`controller-heartbeat`/`request`/`gate`) en vez de a la memoria conversacional. Sin journal inicializado, el skill se comporta exactamente igual que antes — no rompe ningún flujo existente.

## dev 2.2.1 — 2026-07-27

### Fixed
- `sensor-packs/js-ts/eslint.config.awm.mjs` no heredaba la configuración de ESLint del proyecto salvo que se llamara exactamente `eslint.config.mjs`, y se tragaba el fallo en un `catch {}` vacío. El efecto no era un sensor apagado sino uno que mentía: sin los `ignores` del proyecto, el sensor `lint` recorría `dist/`, `build/` y `coverage/` y devolvía cientos de hallazgos sobre código generado mientras el código fuente pasaba limpio (observado en `agent-vps-mobile`: 136 hallazgos, todos en `dist/`, cero en `src/`). Ahora se importan los tres nombres que Node puede cargar (`.js`, `.mjs`, `.cjs`), en el orden de resolución de ESLint. Cuando no hay ninguno — o cuando la configuración está en TypeScript, que ESLint carga con jiti y un `import()` de Node no puede — el sensor degrada con `ignores` conservadores en vez de recorrer lo generado. Solo se lanza ante una configuración que el propio `eslint` del proyecto tampoco podría cargar.

- `sensor-packs/js-ts/eslint.config.awm.mjs` aplicaba `no-unused-vars` y `no-undef` sin acotar `files`, así que iban al final del flat config y pisaban en TypeScript lo que el proyecto había desactivado a propósito: `no-undef` no ve los tipos ambientales (`NodeJS.Timeout`, el namespace `React`) y `no-unused-vars` marca los nombres de parámetro de una firma dentro de una interfaz. Eran los 47 hallazgos que quedaban en `agent-vps-mobile` tras arreglar la herencia, todos falsos. Esas dos pasan a `**/*.{js,jsx,mjs,cjs}`; `no-unreachable` se mantiene en todos los lenguajes, porque ahí no tiene falsos positivos.

- `sensor-packs/js-ts/eslint.config.awm.mjs` se ignora a sí mismo. Lo genera AWM, no el proyecto: un hallazgo sobre él es ruido que su autor no puede accionar desde su repo.

### Added
- `tests/sensor-pack-eslint.test.mjs`: primera cobertura ejecutable del template del pack `js-ts` — trece casos sobre fixtures reales (repo estándar ESM, repo estándar CommonJS, configuración en TypeScript, sin configuración, configuración rota), incluido uno que corre el template viejo y exige que falle. Añadido a `validate.yml` y al gate previo al tag en `auto-tag.yml`.

### Nota para quien toque este template
Su consumidor no es una persona sino `cli/src/commands/sensors/run.js`, y eso restringe cómo puede fallar. **No escribas en stderr:** cuando ESLint sale con código != 0 —el caso normal cuando hay hallazgos— el runner concatena `stdout + stderr` y hace `JSON.parse` del resultado; un aviso de una línea rompe el parseo, el formateador devuelve `[]`, y un repo con errores reales se reporta con cero. **Un `throw` no pone el sensor en rojo:** produce `status: "skipped"`, que no rompe el `overall` mientras otro sensor pase. Ambas invariantes están fijadas en los casos 6 a 9 del test.

## dev 2.2.0 / product 1.3.0 / frontend 2.1.0 / authoring 1.1.0 — 2026-07-25

### Added — portabilidad de providers y recuperación de sesión en Codex
- `hooks/codex-session-start`: adapter SessionStart para Codex. Entrega la constitución del proyecto y re-ancla el plan activo y el ledger abierto en `startup`, `resume`, `clear` y `compact`, y escribe el `heartbeat.json` (`{hash, ts}`) del que `awm hooks status --agent codex` deriva su confianza. Es el artefacto que faltaba para que `awm init --agent codex` deje de revertirse.
- `scripts/validate-portability.mjs` + `tests/portability-allowlist.json` + `.github/workflows/validate.yml`: gate de portabilidad. Bloquea vocabulario acoplado a un provider en todo el markdown runtime (`skills/`, `agents/`, `references/`), forks por provider, symlinks usados como bypass, pérdida de fases del lifecycle y divergencias entre `catalog.json` y los `bundle.json`.
- `tests/validate-portability.test.mjs`: self-test del gate por mutación (15 casos) — un gate sin test puede dejar de fallar en silencio.
- `tests/session-start.test.mjs`: primera cobertura ejecutable del hook de Claude Code, incluyendo la invariante de paridad entre ambos hooks.

### Changed — contenido neutral al provider (un solo cuerpo por skill)
- Spine de ejecución (`development-process`, `executing-plans`, `subagent-driven-development` y sus prompts, `dispatching-parallel-agents`, `writing-plans`) y el resto del runtime: las instrucciones ahora nombran **capacidades** (`create or update the task plan`, `dispatch a subagent`, `native skill-loading mechanism`), no herramientas de un provider (`TodoWrite`, `Task tool`, `Skill tool`, `Write tool`, prefijos `superpowers:`).
- Descubrimiento de skills: `development-process`, `product-process`, `ui-design` y `ui-ux-pro-max` buscan en `$HOME/.agents/skills` → `.agents/skills` → `$HOME/.claude/skills` → `.claude/skills`, sumando el root global compartido de OpenCode/Codex sin perder los de Claude.
- `project-constitution`: documenta los tres canales de entrega de `CONSTITUTION.md` (hook `SessionStart` en Claude Code, `opencode.json` `instructions[]` en OpenCode, bloque gestionado por AWM en `AGENTS.md` en Codex).
- `references/gemini-tools.md` y `references/copilot-tools.md`: la columna izquierda pasa de nombres de herramientas de Claude a capacidades AWM, igual que `codex-tools.md`.

### Fixed
- `hooks/session-start` (Claude Code) descartaba **todos** los planes en cualquier repo cuya ruta absoluta contuviera `design`, porque filtraba `*design*` sobre la ruta completa en vez del sufijo `-design.md` del basename; también trataba como terminado cualquier plan cuyos propios pasos mencionaran el marcador `awm-*-complete`. Ambos hooks ahora aplican la misma regla y re-anclan en el mismo plan.
- `.github/workflows/auto-tag.yml` verifica el registry antes de cortar el tag: como workflow separado, `validate.yml` no podía bloquearlo, así que un gate rojo igual publicaba una versión entregable por `awm update`.

## dev 2.1.0 / product 1.2.0 — 2026-07-23

### Added — exportabilidad a claude.ai (`awm export --target claude-ai`)
- `product-discovery` 1.1.0, `product-brief` 1.1.0 (bundle `product`) y `mermaid-diagrams` 1.1.0 (bundle `dev`) marcadas `portable: true`: ahora se exportan como custom skills subibles a claude.ai vía el comando `awm export` (agentic-workflow#9/#11).
- `skills/product-brief/port.claude-ai.md`: override self-contained para `product-brief` — el SKILL.md canónico defiere el contrato del brief a `skills/readiness-gate/references/brief-contract.md`, un archivo que no viaja en el export; el override reproduce el contrato inline para que el port funcione standalone en claude.ai. `product-discovery` y `mermaid-diagrams` no necesitan override (son self-contained por transform mecánico).

### Removed
- `docs/ports/` (ports manuales `brief-spec.claude-ai.md` y `mermaid-diagrams.claude-ai.md`): reemplazados por el flujo automatizado de `awm export`. `docs/environment-ports.md` reescrito para documentar el comando en vez del pegado manual. El contenido de `brief-spec.claude-ai.md` se migró a `skills/product-brief/port.claude-ai.md`.

Diseño: docs/plans/2026-07-23-portable-product-skills-design.md (relacionado agentic-workflow#9).

## dev 2.0.0 / product 1.1.0 — 2026-07-23

### Added — bundle `dev`
- `mermaid-diagrams` 1.0.0 (on-signal): Mermaid diagram guide, native in the registry (adapted from a personal skill; claude.ai port in `docs/ports/`).

### Changed — bundle `dev`
- `brainstorming` 1.3.0: passive "Specialist Skills Awareness" replaced by a mandatory Specialist Gate — evaluate each domain explicitly, invoke or state "not applicable"; silence is not a valid outcome. The gate's three verdicts must now be stated visibly in the message that presents approaches — an evaluation that only happens in the agent's head is indistinguishable from the gate never running.
- `architecture-advisor`, `technology-evaluator`, `nfr-checklist-generator` (1.0.0→1.0.1, fix): dead Phase 5/6 delegation to `docs-assistant`/`docs-brainstorming`/`docs-system-orchestrator`/`c4-architecture` removed — artifacts are now delivered directly; advisor's diagram path points to `mermaid-diagrams`.
- `using-awm` (1.2.0→1.2.1, fix): dropped "CI" from the Specialized-tier advisory list and removed "configuring a pipeline" as a trigger example — both promised a capability that no longer exists after `cicd-proposal-builder`'s retirement.

### Removed — bundle `dev` (BREAKING)
- `cicd-proposal-builder`: retired. No real consumer (its only wiring was the passive specialist table that never fired) and no natural trigger in feature design. If pipeline design becomes a real need, a new skill will be designed with a real trigger (likely project setup, not brainstorming). Bundle bump is major (1.6.0→2.0.0) per this repo's semver convention (ruptura de contrato → major) — a capability leaving the bundle is a contract change regardless of whether any project was actually consuming it.

### Changed — bundle `product` 1.1.0
- `architecture-assessment` 1.1.0: advisor invocation hardened into an explicit gate (invoke or state "not applicable" in the report); the gate also declares "not applicable" when `architecture-advisor` isn't installed (product-only installs lack the `dev` bundle).
- `architecture-extraction` (1.0.0→1.0.1, fix): diagram layer 1 now points to the registry `mermaid-diagrams` skill (inline fallbacks preserved).

Design: docs/plans/2026-07-23-architecture-flow-cleanup-design.md (issue #6, Parte 1 reformulada).

## product 1.0.0 / dev 1.6.0 — 2026-07-22

### Added — bundle `product` (new)
- `product-process`: business-layer orchestrator (5 routes: discovery, brief, assessment, extraction, re-ingestion).
- `product-discovery`: problem framing + JTBD, problem-space only.
- `product-brief`: brief-spec methodology adopted into AWM; portable brief with frontmatter contract.
- `architecture-assessment`: scenario-based lightweight ATAM.
- `architecture-extraction`: arc42-lite + C4, optional Graphify layer with silent manual fallback.
- `readiness-gate`: G1–G9 Definition-of-Ready; seal is informative, gate is the authority.

### Changed — bundle `dev` 1.6.0
- `brainstorming` 1.2.0: Brief Preload Mode + solution-space precedence.
- `development-process` 1.3.0: brief-ready entry state + business-gap return rule.
- `using-awm` 1.2.0: two-orchestrator boundary, precedence and anti-loss rules.

Design: docs/plans/2026-07-22-product-layer-design.md (issue #6, Partes 2+3).
