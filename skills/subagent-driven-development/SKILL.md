---
name: subagent-driven-development
version: "2.9.0"
license: Apache-2.0
description: Use when executing implementation plans with independent tasks in the current session
---

# Subagent-Driven Development

## Compact admission — BLOCKING

Read `../writing-plans/references/compact-admission-v1.md` before any plan execution, role dispatch, resume, or lifecycle transition.
Apply it exactly; only `admitted` for the current plan identity may continue.

Execute plan by dispatching fresh subagent per task, with two-stage review after each: spec compliance review first, then code quality review.

**Why subagents:** You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

**Core principle:** Fresh subagent per task + two-stage review (spec then quality) = high quality, fast iteration

**Continuous execution:** Do not pause to check in with your human partner between tasks. Execute all tasks from the plan without stopping. The only reasons to stop are: BLOCKED status you cannot resolve, ambiguity that genuinely prevents progress, or all tasks complete. "Should I continue?" prompts and progress summaries waste their time — they asked you to execute the plan, so execute it.

## Evidence Capsule v1 Dispatch Contract

Before constructing every implementer, specification-reviewer, or code-quality-reviewer
dispatch, read `references/evidence-capsule-v1.md`. It is the sole normative contract.
Keep each reusable role instruction byte-stable before `## Evidence Capsule v1`; append one
dynamic capsule after it. Build an implementer capsule from one cohesive task/slice, exact
applicable clauses, declared dependencies, skills/design artifacts, surfaces, sources, and
verification evidence. The specification reviewer receives those clauses, implementer report,
and task evidence. The code-quality reviewer receives task diff/source, tests, sensors, and
public/robustness constraints, never the full plan or implementer chain-of-thought.

Before every slice dispatch, filter the entire active cycle ledger as controller.
Reuse the current Ledger Gate read or run `awm ledger list` from the active branch root
and filter locally. Apply [Preventive actions](references/evidence-capsule-v1.md#preventive-actions)
without extra investigation or model calls. Send only selected actions to the implementer
as optional advice. Never pass one reviewer’s verdict to another.

Apply the shared reference exactly, including validated-index selection, bounded native reads,
visible fallback, provider parity, and ephemeral-record rules. This skill owns only
orchestration; it MUST NOT restate, fork, or weaken those normative retrieval rules. Record
the reference-required ledger fields at each plan checkpoint, separately from provider usage,
and never silently drop a role.

For Context Kernel v1, read `../project-context-init/references/context-kernel-v1.md`; it is
the sole normative contract for retrieval.

## Quality run (negotiated protocol only)

WHEN `awm help cycle` exits 0 and the run's `open` returned a protocol, read
`../development-process/references/quality-cycle.md` and `references/review-cycle-v1.md` (Native verdict
contract): reserve each dispatch, keep `AWM-DISPATCH/1 <dispatchId>` as the first line of the delegated
prompt, and read each verdict with the CLI. Otherwise nothing changes.

## Full suite frequency

Follow `references/review-cycle-v1.md` (Full suite frequency): per slice and per
correction round only declared tests, affected tests and the round gate sensor command (`--slice` when
every test sensor is scoped, otherwise `--fast`, and neither when both selectors would launch a full suite); the full suite once, on the candidate that is sealed or QA'd.

## Compact sliced execution (R4-CS)

Use this protocol only for a plan validated as `compact-slices/v1` or `compact-slices/v2`. Read `references/model-routing-v1.md` before any routed v2 obligation; it is the sole consumer contract and the CLI remains the routing authority. Select exactly one complete dependency-ready slice: every declared dependency is complete, its requirement owner is unique,
and its declared sources, requirements, and commands are sufficient and inert. Dispatch only
that slice and only declared sources, requirements, and commands. Do not ask an implementer to
inspect or discover the plan, branch history, or unrelated files. Invalid or unsupported compact
input stops execution; unmarked input returns migration-required and dispatches zero agents.

The compact state machine is `pending → implementing → spec-review → quality-review → complete`.
The same implementer fixes findings. Use three distinct identities: implementer, fresh specification reviewer, and different fresh code-quality reviewer. No slice advances until both reviewers
are clean of **blocking** findings (non-blocking may be deferred per `review-cycle-v1` round-ceiling / re-review rules) and every declared gate is green. Before `complete`, reconcile the report with
file-derived truth, the slice clauses, tests, sensors, ledger, skills/design declarations, and
the current diff. Validate every report against that durable evidence; files win over reports.

If an omission, new requirement, or incorrect boundary is discovered, exit to
`amendment-required` (or `blocked` when it cannot be resolved). Create a durable amendment in
the plan, revalidate the plan, and write a deviation record before selecting a slice again. Code
never closes a plan defect by itself. For a security, robustness, root-configuration, public-contract, or uncertain
cross-cutting risk, provide full relevant context and required verification, while preserving all
roles and gates; risk fallback never downgrades review or replaces a reviewer.

Compact completion is local only. After all slices, retain the existing full-quality final route:
TDD, traceability, per-slice reviews, applicable sensors, global Track A/Track B QA, docs,
retro, and finish remain mandatory.

<!-- awm-context-kernel-dispatch-v1
provider: codex
mechanism: native-read-dispatch
canonical: ../project-context-init/references/context-kernel-v1.md
-->
<!-- awm-context-kernel-dispatch-v1
provider: claude-code
mechanism: native-read-dispatch
canonical: ../project-context-init/references/context-kernel-v1.md
-->

## Modo de ejecución (lectura del campo)

Al arrancar, usa únicamente el plan activo y la identidad confirmados por admission; lee su línea `**Modo de ejecución:**` desde esos mismos bytes validados:

- Ausente o `interactivo` → modo interactivo (default): comportamiento estándar de este skill.
- `desatendido` → aplica la sección **Modo desatendido** de este skill.
- Cualquier otro valor → trátalo como `interactivo` y avisa al usuario: "Valor inválido en `Modo de ejecución`: `<valor>` — usando modo interactivo."

El modo desatendido quita pausas, no controles: los gates (sensor, ledger, reconciliation, anti-bias, drift plan-vs-código) corren idénticos en ambos modos.

### Modo desatendido

La ejecución continua entre tareas es el comportamiento default en AMBOS modos (no cambia). WHEN el modo es `desatendido`, lo único que cambia es la TERMINATION_PHASE: no preguntes al usuario si continuar con el cierre — devuelve el control al orquestador, que rutea la fase siguiente automáticamente. IF un subagente reporta BLOCKED irresoluble o hay ambigüedad que impide el progreso, THEN detente y escala al usuario igual que en modo interactivo — BLOCKED nunca se salta.

## Modo journal-first (opcional; custodia durable)

<!-- AWM-INTEGRATION: subagent-journal-gate -->

Desatendido `proveedor-nativo` sin journal en la rama: la admisión devuelve `journal: not-required` y el ciclo corre en una sola sesión nativa del proveedor, como antes de CLI 9.8.0. El controlador despacha sus subagentes nativos, corre él mismo tests y sensores y cumple TDD, revisiones, QA y cierre; no usa supervisor, `awm job` ni `awm job gate`, y no presenta ese ciclo como evidencia de journal.
El journal es el opt-in explícito a la custodia durable: si existe, debe estar vigente; corrupto o stale bloquea y nunca cae al flujo sin journal.
`awm-routed` (compact v2) siempre exige journal.

Journal initialization binds the plan only; an empty bootstrap journal is not an execution bridge or permission to dispatch.
Before unattended dispatch under durable custody require the actual supervisor-issued generation token, observable session custody, registered cycle-plan/tasks/ReviewObligations, and durable verification requests using the existing public job commands.
If that native session bridge or generation/custody evidence is unavailable, return BLOCKED before dispatch; provider capability declarations alone never establish session custody.

Use the existing `awm watch` supervisor/controller launch flow; do not invent a native adapter,
generation token, registration payload, evidence event, or status. The controller receives
the supervisor-issued token and records each declared task/review/command obligation through
`awm job register` before executing, then requests the actual tests/sensors through
`awm job request`, and submits received independent reviewer evidence through `awm job verdict`.
`awm watch --init --plan PLAN_PATH` alone imports no task/review/verification bridge.
When that bridge cannot be established, show the missing custody/registration boundary and
require a supported supervisor-controlled launch before unattended work; never execute native
agents directly and later portray the empty journal as evidence of their work.

WHEN hay custodia durable (journal en la rama, o `awm-routed`), admission exige un journal
schema-2 sano enlazado al plan actual antes de cualquier despacho. La inicialización
`awm watch --init --plan PLAN_PATH` es explícita y no sobrescribe uno existente. Sin
journal (interactivo, o desatendido `proveedor-nativo`), se conserva
el flujo compacto admitido con todas sus revisiones y gates, nunca ejecución histórica.
En cada apertura/reanudación reconciliá plan, journal, Git, jobs, tests, sensors y verdicts.

Con journal inicializado:

1. **Apertura de turno:** correr `awm job reconcile` y leer `next_action` del
   journal ANTES de cualquier otra cosa. El journal es la autoridad del punto
   de continuación — nunca la memoria conversacional.
2. **Registro antes de acción:** cada tarea/despacho/ReviewObligation se
   registra vía `awm job register --generation <token> --entity <kind> --json
   <payload>` ANTES de ejecutarse (el token de generación lo entrega el
   supervisor en el prompt de lanzamiento). El plan de ciclo se registra con
   `--entity cycle-plan`. El Verdict se registra con `awm job verdict` al
   RECIBIRSE el reporte del revisor — nunca antes.
3. **Heartbeat:** emitir `awm job controller-heartbeat --generation <token>` al
   completar cada paso del protocolo (despacho enviado, reporte recibido, task
   marcada) y justo antes de cada espera por un subagente. Nunca esperar a un
   subagente con una espera sin límite: usar el timeout de la espera nativa en
   tramos de como máximo 2 minutos y emitir un heartbeat entre tramos hasta
   recibir el reporte. Un tramo vencido sin reporte no es un fallo del subagente
   ni autoriza redespacharlo: solo se vuelve a esperar. Si la plataforma solo
   ofrece una espera bloqueante sin límite, emitir el heartbeat antes de entrar,
   declarar la limitación y pedir que `awm watch` se lance con
   `--heartbeat-timeout` y `--activity-window` que cubran la corrida más larga
   esperada de un subagente. Importante: el silencio de heartbeat + inactividad de proceso
   NUNCA autorizan el relevo por si solos — el supervisor solo releva cuando
   además su adapter emite la señal POSITIVA `safeToReplace`; sin esa señal el
   ciclo queda BLOCKED en custodia, sin matar nada.
4. **Verificaciones mecánicas:** pedirlas con
   `awm job request --generation <token> --satisfies <itemId> -- <comando>` —
   NUNCA ejecutarlas inline en providers donde el proceso muere con el turno.
   El supervisor las corre vía exec-wrapper (claim durable) y el resultado
   aparece en el journal (`awm job ps`).
5. **Cierre:** Después de la última task, no terminar el turno: en la misma
   generación solicitar cada item pendiente del CycleVerificationPlan con
   `awm job request --generation <token> --satisfies <itemId>`, esperar sus
   resultados con los heartbeats del paso 3 y correr `awm job gate`. Si una
   generación de reemplazo encuentra todas las tasks terminadas, ir directo al
   cierre: no redespachar ninguna task. `awm job gate` es el interlock — exit != 0 significa que hay
   trabajo pendiente, obligaciones sin verdict `pass`, evidencia con
   fingerprint no vigente, fixes abiertos o corrupción: NO se cierra el ciclo.
   Solo con gate verde se declara COMPLETE.

## Historical track state (not executable in v1)

<!-- AWM-INTEGRATION: track-mode -->

R1 v1 cannot execute parallel tracks. Existing track state is readable historical evidence;
return planning-required for an owner-approved serial continuation before work. The historical
custody constraints below remain evidence, never an alternative dispatch path.

WHEN `<repo>/.awm/track.json` exists, first authenticate it through
`awm track status`. If authentication fails, stop; never infer track mode from
the directory name. Read assignment only from the local journal's
`trackContext.taskIds`; do not derive it again from the plan and do not read
dynamic state from sibling tracks.

Before acting on a task, verify its id belongs to `trackContext.taskIds` and
the current plan digest equals `trackContext.planDigest`. A mismatch is
BLOCKED. In track mode use `computeTrackGate` through `awm job gate`; it covers
local tasks, reviews, fixes, and declared local verification only.

In track mode:

- DO NOT modify the plan: no checkboxes, reconciliation edits, QA markers, or
  retro markers.
- DO NOT invoke `post-implementation-qa`; global QA belongs to the plan
  supervisor after every track is `MERGED_UNVERIFIED`.
- Commit all owned changes and leave worktree/index clean before requesting
  `awm track join <trackId>`.
- A join request freezes the track. After requesting it, do not dispatch or
  mutate until the plan supervisor reports the result.

## When to Use

```dot
digraph when_to_use {
    "Have implementation plan?" [shape=diamond];
    "Tasks mostly independent?" [shape=diamond];
    "Stay in this session?" [shape=diamond];
    "subagent-driven-development" [shape=box];
    "executing-plans" [shape=box];
    "Manual execution or brainstorm first" [shape=box];

    "Have implementation plan?" -> "Tasks mostly independent?" [label="yes"];
    "Have implementation plan?" -> "Manual execution or brainstorm first" [label="no"];
    "Tasks mostly independent?" -> "Stay in this session?" [label="yes"];
    "Tasks mostly independent?" -> "Manual execution or brainstorm first" [label="no - tightly coupled"];
    "Stay in this session?" -> "subagent-driven-development" [label="yes"];
    "Stay in this session?" -> "executing-plans" [label="no - separate serial session"];
}
```

**vs. Executing Plans (separate serial session):**
- Same session (no context switch)
- Fresh subagent per task (no context pollution)
- Two-stage review after each task: spec compliance first, then code quality
- Faster iteration (no human-in-loop between tasks)

## The Process

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "Dispatch implementer subagent (./implementer-prompt.md)" [shape=box];
        "Implementer subagent asks questions?" [shape=diamond];
        "Answer questions, provide context" [shape=box];
        "Implementer subagent implements, tests, commits, self-reviews" [shape=box];
        "Dispatch spec reviewer subagent (./spec-reviewer-prompt.md)" [shape=box];
        "Spec reviewer subagent confirms code matches spec?" [shape=diamond];
        "Implementer subagent fixes spec gaps" [shape=box];
        "Dispatch code quality reviewer subagent (./code-quality-reviewer-prompt.md)" [shape=box];
        "Code quality reviewer subagent approves?" [shape=diamond];
        "Implementer subagent fixes quality issues" [shape=box];
        "Mark the matching task-plan item complete" [shape=box];
    }

    "Read plan, extract cohesive task slices and exact evidence, create the task plan" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Dispatch final code reviewer subagent for entire implementation" [shape=box];
    "STOP: Return control to orchestrator" [shape=doublecircle];

    "Read plan, extract cohesive task slices and exact evidence, create the task plan" -> "Dispatch implementer subagent (./implementer-prompt.md)";
    "Dispatch implementer subagent (./implementer-prompt.md)" -> "Implementer subagent asks questions?";
    "Implementer subagent asks questions?" -> "Answer questions, provide context" [label="yes"];
    "Answer questions, provide context" -> "Dispatch implementer subagent (./implementer-prompt.md)";
    "Implementer subagent asks questions?" -> "Implementer subagent implements, tests, commits, self-reviews" [label="no"];
    "Implementer subagent implements, tests, commits, self-reviews" -> "Dispatch spec reviewer subagent (./spec-reviewer-prompt.md)";
    "Dispatch spec reviewer subagent (./spec-reviewer-prompt.md)" -> "Spec reviewer subagent confirms code matches spec?";
    "Spec reviewer subagent confirms code matches spec?" -> "Implementer subagent fixes spec gaps" [label="no"];
    "Implementer subagent fixes spec gaps" -> "Dispatch spec reviewer subagent (./spec-reviewer-prompt.md)" [label="re-review"];
    "Spec reviewer subagent confirms code matches spec?" -> "Dispatch code quality reviewer subagent (./code-quality-reviewer-prompt.md)" [label="yes"];
    "Dispatch code quality reviewer subagent (./code-quality-reviewer-prompt.md)" -> "Code quality reviewer subagent approves?";
    "Code quality reviewer subagent approves?" -> "Implementer subagent fixes quality issues" [label="no"];
    "Implementer subagent fixes quality issues" -> "Dispatch code quality reviewer subagent (./code-quality-reviewer-prompt.md)" [label="re-review"];
    "Code quality reviewer subagent approves?" -> "Mark the matching task-plan item complete" [label="yes"];
    "Mark the matching task-plan item complete" -> "More tasks remain?";
    "More tasks remain?" -> "Dispatch implementer subagent (./implementer-prompt.md)" [label="yes"];
    "More tasks remain?" -> "Dispatch final code reviewer subagent for entire implementation" [label="no"];
    "Dispatch final code reviewer subagent for entire implementation" -> "STOP: Return control to orchestrator";
}
```

## R1 provider capabilities

Validated v1 remains serial and uses the provider's native full-capability behavior. Validated v2 consumes the CLI resolution/routing reference; never add a vendor fork, concrete model default, policy parser, or cost-routing claim. Review and QA roles retain full capability and distinct
identities. Unsupported/unverified required execution or custody capability blocks visibly.
Native capability never authorizes reduced quality gates or same-identity self-review.

## Handling Implementer Status

Implementer subagents report one of four statuses. Handle each appropriately:

**DONE:** Proceed to spec compliance review.

**DONE_WITH_CONCERNS:** The implementer completed the work but flagged doubts. Read the concerns before proceeding. If the concerns are about correctness or scope, address them before review. If they're observations (e.g., "this file is getting large"), note them and proceed to review.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Provide the missing context and re-dispatch.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch with a more capable model
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, escalate to the human

**Never** ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.

## Sensor Gate (AWM)

<!-- AWM-INTEGRATION: subagent-sensor-gate -->

If the repo has `.awm/sensors.json`, a task is **not complete** until `overall: pass` — `typecheck`/`test`/`build` alone are not sufficient. `fail`, `not_certified`, and `skipped` are all non-pass verdicts. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate. A committed `opt-out` or `native-gate` declaration is not a stop: quote its mode and reason and never call it a pass (verification-before-completion, Declared limited close). Subagents run in isolated context and only do what their prompt says, so the gate must be enforced at two points:

0. **At the controller, before the first implementer dispatch of a slice:** capture `slice-start-sha` with `git rev-parse HEAD` and inject that concrete SHA into every implementer and reviewer prompt for this slice (replace `<slice-start-sha>`). Keep the same SHA across fix and re-review rounds for the slice — never re-capture after fixes, and never substitute `HEAD~1`, `origin/main`, or another branch tip. Requires CLI ≥ 9.23.0 when any selected sensor has `sliceCommand`; without a controller-supplied SHA the implementer must not invent one.
1. **In the implementer prompt:** before reporting task/slice DONE (RF-5.1) the implementer runs the declared and affected tests plus `awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast` (`references/review-cycle-v1.md`, Full suite frequency). Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate. `--slice` runs every selected sensor except those with effective `closureOnly: true` (typically `mutation`). WHEN `--slice` is used and any selected sensor has `sliceCommand`, also pass `--base <slice-start-sha>` using the controller-injected value. Continue only when `overall: pass`. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate. On any non-pass, it invokes `systematic-debugging`, stops, and does not report DONE. The implementer prompt template already includes this step. Requires `agentic-workflow-manager` ≥ 9.22.0 (≥ 9.23.0 for `--base` / `sliceCommand`).
2. **At the controller, before marking the task complete:** after the code quality review approves, confirm evidence of `overall: pass` from the same command: `awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast` (add `--base <slice-start-sha>` with the same captured SHA when `--slice` runs a `sliceCommand`; CLI ≥ 9.23.0). Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate. Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate. Otherwise on `fail`, `not_certified`, or `skipped`, do not mark complete and do not advance toward another task, review, QA, retro, or PR; return the task to diagnosis. Trust-but-verify: this gate is cheap and authoritative for task DONE.

**Pitfall — do not use `--slow` or a no-flag full run as the slice DONE gate.** `--slow` skips `lint`/`typecheck`; a no-flag full run is the QA gate (RF-5.3–5.5), not the per-slice gate; after QA nothing runs. `--slice` with an unscoped test sensor executes every test in each round, so use `--fast` there, or neither command when that sensor is `fast`. Do not treat `--slice` or `--fast` as Change Record / QA closure evidence (RF-5.6).

**Recurring sensor failure** (same `name` + `rule` as a prior session) → invoke `harness-retro` instead of just fixing it.

**Timeout remediation is narrow.** `systematic-debugging` must distinguish a hung process from a
healthy progressing process. Only demonstrated healthy progress permits a finite timeout
override with a recorded justification in the plan or commit; run the full gate again and require the
conclusive rerun to report `overall: pass` before any progression.

## Registry-content closure exception (R8)

Apply [Registry Sensor Closure Policy (R8 v1)](../setup-sensors/references/registry-closure-policy-r8.md)
exactly. It is the single normative owner; do not restate the policy here.

## Ledger Gate (AWM)

<!-- AWM-INTEGRATION: subagent-ledger-gate -->

The per-branch ledger (`awm ledger`) is what `harness-retro` learns from. Reviewer subagents emit `awm ledger add` per finding and per win — but only if their prompt tells them to. Subagents run in isolated context and only do what their prompt says, so the gate must be enforced at two points:

1. **In the reviewer prompts:** the `awm ledger add` instruction lives in `./spec-reviewer-prompt.md` and `./code-quality-reviewer-prompt.md`. Dispatch prompts MUST be constructed from these templates — read the template file and inject the task-specific context into it. An inline prompt written from memory silently drops the ledger instruction (this happened: a full SDD+QA cycle produced findings but a 0-entry ledger, and the retro had nothing to learn from).
2. **At the controller, before marking the task complete:** if a reviewer reported findings or wins, run `awm ledger list` and confirm matching entries. When the received explicit ledger-entries are complete but absent, repair only that administrative record and verify the list; do not re-dispatch review. Missing fields require clarification and remain open.

A clean review with genuinely zero findings and zero wins is the only case where no ledger growth is acceptable.

**Typed defect classes:** reviewer templates may append `--defect-class <exact-catalog-id>` only when the finding maps to an exact class in the active sensor-pack coverage catalog. Omit the flag when the class is not known; a reviewer must never infer one from prose, signatures, or a nearby category.

## Design Fidelity Propagation Gate (AWM)

<!-- AWM-INTEGRATION: subagent-design-gate -->

If the plan task declared `**Skills:**` or `**Design artifacts:**`, this is not complete until the implementer's report shows real engagement with both — matching the pattern of the Sensor and Ledger gates above.

1. **In the implementer prompt:** the Required Skills and Design Artifacts sections already instruct the implementer to invoke declared skills and confirm design elements before reporting DONE, populating the report's new `design:` field.
2. **At the controller, before marking the task complete:**
   - **Design artifacts:** if the task declared `**Design artifacts:**` and the report's `design:` field is missing, or blank, or contradicts the diff (e.g. says "3/3 confirmed" but the diff shows no corresponding UI changes), do not mark the task complete — send it back.
   - **Skills:** if the task declared `**Skills:**`, check `concerns` for either failure mode the implementer prompt instructs it to report: (a) the native skill-loading mechanism being unavailable in its harness, or (b) a declared skill not being installed. If neither is flagged, but the diff shows no evidence any declared skill's guidance was actually followed (e.g. a `frontend-craft` requirement with no sign of anti-slop/typography/color rules applied in the diff), do not mark the task complete — send it back for the implementer to confirm which skills were invoked and how.

## Reconciliation Gate (AWM)

<!-- AWM-INTEGRATION: subagent-reconciliation-gate -->

**Every subagent return is a compaction boundary for the controller.** You do not see the subagent's context — only its summary report. A summary can silently omit what the subagent skipped, misread, or left open, exactly the way a context compaction drops state. So treat the return like a post-compaction event: reconcile against the durable, file-derived truth before marking the task complete.

Before marking a task complete, the controller reconciles the subagent's report against:
1. The task's requirement IDs in the plan — is each one actually implemented and tested in the diff, not just claimed in the report?
2. Open `- [ ]` items in the active plan — did the report close what it claimed?
3. `awm ledger list` — do the findings/wins the report mentions actually exist as entries?
4. The task's `**Skills:**` / `**Design artifacts:**` declarations — does the report's `design:` field and diff satisfy the Design Fidelity Propagation Gate above?

If the report and the file-derived state disagree, the **files win** — send the task back, do not mark complete on the strength of the summary alone. (This is the per-subagent counterpart of the deterministic SessionStart re-anchor that recovers the main agent's state after a compaction.)

## Prompt Templates

Dispatch prompts are **built from these templates, not written from memory** — read the template file and inject context into its structure. The templates carry mandatory instructions (sensor gate, ledger emission) that inline prompts silently lose.

- `./implementer-prompt.md` - Dispatch implementer subagent
- `./spec-reviewer-prompt.md` - Dispatch spec compliance reviewer subagent
- `./code-quality-reviewer-prompt.md` - Dispatch code quality reviewer subagent

When the plan task declares `**Skills:**` or `**Design artifacts:**`, copy both fields verbatim into the corresponding template sections (Required Skills / Design Artifacts). Omit the sections for tasks that do not declare them.

## Example Workflow

```
You: I'm using Subagent-Driven Development to execute this plan.

[Read plan file once: docs/plans/feature-plan.md]
[Extract all 5 tasks with full text and context]
[Create the task plan with one item per task]

Task 1: Hook installation script

[Get Task 1 text and context (already extracted)]
[Dispatch implementation subagent with full task text + context]

Implementer: "Before I begin - should the hook be installed at user or system level?"

You: "User level (~/.config/superpowers/hooks/)"

Implementer: "Got it. Implementing now..."
[Later] Implementer:
  - Implemented install-hook command
  - Added tests, 5/5 passing
  - Self-review: Found I missed --force flag, added it
  - Committed

[Dispatch spec compliance reviewer]
Spec reviewer: ✅ Spec compliant - all requirements met, nothing extra

[Get git SHAs, dispatch code quality reviewer]
Code reviewer: Strengths: Good test coverage, clean. Issues: None. Approved.

[Mark Task 1 complete]

Task 2: Recovery modes

[Get Task 2 text and context (already extracted)]
[Dispatch implementation subagent with full task text + context]

Implementer: [No questions, proceeds]
Implementer:
  - Added verify/repair modes
  - 8/8 tests passing
  - Self-review: All good
  - Committed

[Dispatch spec compliance reviewer]
Spec reviewer: ❌ Issues:
  - Missing: Progress reporting (spec says "report every 100 items")
  - Extra: Added --json flag (not requested)

[Implementer fixes issues]
Implementer: Removed --json flag, added progress reporting

[Spec reviewer reviews again]
Spec reviewer: ✅ Spec compliant now

[Dispatch code quality reviewer]
Code reviewer: Strengths: Solid. Issues (Important): Magic number (100)

[Implementer fixes]
Implementer: Extracted PROGRESS_INTERVAL constant

[Code reviewer reviews again]
Code reviewer: ✅ Approved

[Mark Task 2 complete]

...

[After all tasks]
[Dispatch final code-reviewer]
Final reviewer: All requirements met, ready to merge
```

## <TERMINATION_PHASE>

**Track mode exception:** if this run is in an authenticated track worktree
(per the "Track mode" section above — `.awm/track.json` exists and was
authenticated via `awm track status`), do NOT invoke `post-implementation-qa`
here; that section already governs termination for this case (commit, clean
worktree, request `awm track join <trackId>`, then stop and wait for the plan
supervisor). Everything below applies to the non-track-mode case only.

For external plans reconcile completion against admitted evidence without editing checkboxes. Consult the shared cycle status first.
For external plans with `next=qa`, run the pending QA below. Only after status confirms sealed QA (`next=docs|retro|close|done`) announce the seal and return to the router without editing the snapshot or repeating QA. For any other state follow the router without claiming approval.
The following QA invocation applies only when QA is still due.

Once all tasks are complete and the final code review is approved, you have **one mandatory step before stopping**: invoke `post-implementation-qa`.

> **Why not skip it:** The final code reviewer within this skill checks code quality. `post-implementation-qa` checks Track A fidelity (plan-vs-implementation, ID-driven) and Track B quality (robustness/logic/tests lenses) — a different review class that this skill's code reviewer does not perform. Skipping it means the branch reaches `finishing-a-development-branch` without a plan-vs-implementation audit.

Your sequence — execute steps 1-2 in order, then branch by mode at step 3:
1. **Invoke `post-implementation-qa`** with the active platform's native skill-loading mechanism. It runs inline in this session: it reads the plan, diffs the branch, dispatches its own review subagent, runs the fix loop if needed, and records completion (the `<!-- awm-qa-complete -->` marker for local plans only). Let it complete fully before continuing.
2. After QA completes, report a summary of all implemented tasks and the QA verdict.
3. Then, depending on the plan's `**Modo de ejecución:**` field (mutually exclusive — apply only the one that matches):
   - **Modo interactivo:** Ask the user: *"Do you want to continue with the branch-closing phase? If you use `development-process`, the orchestrator will evaluate the project state and propose the next step."* Wait for confirmation.
   - **Modo desatendido** (el plan declara `**Modo de ejecución:** desatendido`): omite la pregunta — anuncia que la ejecución terminó y devuelve el control al orquestador (`development-process`), que rutea automáticamente.
4. In both modes: do NOT invoke `finishing-a-development-branch` directly from this skill.

## Advantages

**vs. Manual execution:**
- Subagents follow TDD naturally
- Fresh context per task (no confusion)
- Parallel-safe (subagents don't interfere)
- Subagent can ask questions (before AND during work)

**vs. Executing Plans:**
- Same session (no handoff)
- Continuous progress (no waiting)
- Review checkpoints automatic

**Efficiency gains:**
- No file reading overhead (controller provides full text)
- Controller curates exactly what context is needed
- Subagent gets complete information upfront
- Questions surfaced before work begins (not after)

**Quality gates:**
- Self-review catches issues before handoff
- Two-stage review: spec compliance, then code quality
- Review loops ensure fixes actually work
- Spec compliance prevents over/under-building
- Code quality ensures implementation is well-built

**Cost:**
- More subagent invocations (implementer + 2 reviewers per task)
- Controller does more prep work (extracting all tasks upfront)
- Review loops add iterations
- But catches issues early (cheaper than debugging later)

## Red Flags

**Never:**
- Start implementation on main/master branch without explicit user consent
- Skip reviews (spec compliance OR code quality)
- Proceed with unfixed issues
- Dispatch multiple implementation subagents in parallel (conflicts)
- Make subagent read the full plan by default (provide only the capsule's authoritative evidence)
- Dispatch an implementer or reviewer with an inline prompt written from memory (build it from the prompt template — inline prompts drop the sensor/ledger instructions)
- Dispatch a slice without a controller-captured `slice-start-sha`, or let a worker invent `--base` from `HEAD~1` / `origin/main` / current `HEAD` after fixes
- Mark a task complete when the reviewer reported findings/wins but `awm ledger list` shows no matching entries
- Skip scene-setting context (subagent needs to understand where task fits)
- Ignore subagent questions (answer before letting them proceed)
- Accept "close enough" on spec compliance (spec reviewer found issues = not done)
- Skip review loops (reviewer found issues = implementer fixes = review again)
- Let implementer self-review replace actual review (both are needed)
- **Start code quality review before spec compliance is ✅** (wrong order)
- Move to next task while either review has open issues

**If subagent asks questions:**
- Answer clearly and completely
- Provide additional context if needed
- Don't rush them into implementation

**If reviewer finds issues:**
- Implementer (same subagent) fixes them
- Reviewer reviews again
- Repeat until approved
- Don't skip the re-review

**If subagent fails task:**
- Dispatch fix subagent with specific instructions
- Don't try to fix manually (context pollution)

## Review-cycle control (R2-A)

Read `references/review-cycle-v1.md` before review, fix, ledger repair or revalidation. It is the sole controller contract: reconcile a frozen candidate, group confirmed defects, repair a complete received ledger-entry without a re-review, and preserve distinct current specification and code-quality verdicts. Do not repeat an identical proven mechanical gate.

## Integration

**Required workflow skills:**
- **using-git-worktrees** - Ensures isolated workspace (creates one or verifies existing)
- **writing-plans** - Creates the plan this skill executes
- **requesting-code-review** - Code review template for reviewer subagents
- **verification-before-completion** - Defines what "done" requires, including the AWM sensor gate (`awm sensors run`). The controller applies this before marking each task — and the whole plan — complete. <!-- AWM-INTEGRATION: subagent-sensor-gate -->
- **finishing-a-development-branch** - Invoked by the orchestrator (`development-process`) in the next phase, NOT automatically by this skill

**Subagents should use:**
- **test-driven-development** - Subagents follow TDD for each task
- **verification-before-completion** - Run the round gate (`awm sensors run --slice` with every test sensor scoped, otherwise `--fast`, or neither when both selectors would trigger unscoped tests; when `.awm/sensors.json` exists) before reporting task DONE

**Alternative workflow:**
- **executing-plans** - Use for a separate serial session instead of same-session execution
