import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import * as installedAcceptance from './installed-admission-acceptance.mjs';
import { assertPortabilityAcceptance, assertPortabilityNegatives } from './portability-acceptance-contract.mjs';
import { compareSemver } from '../scripts/semver.mjs';
import { assertTableMatchesFlow, flowBlock, statements, stepRows } from './flow-block.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
test('installed admission custody observation fails when a real journal artifact appears', () => {
  const sandbox = mkdtempSync(path.join(os.tmpdir(), 'awm-custody-observation-'));
  try {
    installedAcceptance.assertNoDispatchCustody(sandbox);
    mkdirSync(path.join(sandbox, '.awm', 'journal'), { recursive: true });
    assert.throws(() => installedAcceptance.assertNoDispatchCustody(sandbox), /journal custody/);
  } finally { rmSync(sandbox, { recursive: true, force: true }); }
});
test('QA ledger templates use supported structural class for test findings', () => {
  const prompt = read('skills/post-implementation-qa/deep-review-prompt.md');
  const check = text => {
    assert.doesNotMatch(text, /--class <[^>]*\btests\b[^>]*>/);
    assert.match(text, /--class <seguridad\|logica\|structural>/);
  };
  check(prompt);
  assert.throws(() => check(prompt.replace('seguridad|logica|structural', 'seguridad|logica|tests')));
});
export function section(text, heading) {
  const start = text.indexOf(`${heading}\n`);
  assert.ok(start >= 0, `missing section ${heading}`);
  const next = text.indexOf('\n## ', start + heading.length);
  return text.slice(start, next < 0 ? text.length : next);
}
export function requireClauses(text, heading, clauses) {
  const body = section(text, heading);
  for (const clause of clauses) assert.ok(body.includes(clause), `missing normative clause: ${clause}`);
}
const producer = [
  'Complete approved requirements and explicit unique ownership produce only supported serial compact plans.',
  'Incomplete requirements, ambiguous ownership, unresolved product/architecture decisions, unsafe slice boundaries, or parallel tracks return `planning-required`; do not write an executable implementation plan.',
  'Preserve canonical requirement IDs such as `RF-1.1`, `RNF-T.1`, and safe hyphenated IDs without translation.',
  'Group adjacent requirements only when behavior, surfaces, dependencies, and verification boundaries justify one cohesive slice; state that rationale and one owner per requirement.',
  'Unmarked historical plans are readable migration inputs, never executable; there is no Task/Tracks or legacy execution option.',
];
const admission = [
  'Run `awm plan admit PLAN_PATH --provider TARGET --cwd . --require-current --json` before first dispatch, start/resume, and every lifecycle transition up to and including QA.',
  'Add `--verify-sensors` to the first admission before the first dispatch. Keep the flag on every admission until one with it has returned `admitted` for this execution; only then omit it. If you cannot show that it did, keep it. A handoff admission of the same HEAD that returned `admitted` with it counts. An admission without the flag launches no sensor or test; every other admission condition still applies to each one.',
  'After QA closed (into docs, retro and finishing) run the same admission without `--verify-sensors`, as [Admission after QA](#admission-after-qa) lists: those phases reuse QA\'s last full run and launch no sensor or test.',
  'Only exit 0 with `state: admitted` and the current `planDigest` permits work; every other result blocks with zero dispatch.',
  '`migration-required`, `invalid`, and `unsupported` never select a historical, Task/Tracks, batch, or legacy execution route.',
  'Missing command/strict support, stale or unverifiable consumed CLI/registry contracts, or non-pass sensor evidence blocks; show named components and actionable diagnostics, never bypass.',
  'Interactive execution requires compact admission but not a journal. Unattended `proveedor-nativo` execution with no journal on its branch is admitted with `journal: not-required` and runs as one native provider session; a journal is the explicit opt-in to durable custody. Unattended `awm-routed` execution always requires a healthy schema-2 journal bound to the current plan identity before dispatch.',
  'Once a journal exists, a corrupt or stale journal blocks; initialization is an explicit separately authorized `awm watch --init --plan PLAN_PATH`, only when absent, never an admission side effect.',
  'Before selecting resumed work reconcile current plan, journal, Git HEAD/diff, active jobs, tests, sensors, and independent verdict obligations; durable current evidence wins over chat or checkboxes.',
  'After any plan change revalidate and re-admit under the new CLI-derived plan identity; old-digest verdicts cannot satisfy current obligations.',
  'Full relevant-context fallback for security/robustness, root-configuration, public-contract, or uncertain cross-cutting impact retains the compact state machine and every quality gate.',
  'Completion requires distinct implementer, specification-reviewer, and code-quality-reviewer identities with both current clean verdicts, files, tests, sensors, requirements, and plan identity reconciled.',
  'Local slice completion never replaces TDD, final review, global Track A and Track B QA, documentation, retro, sensors, verification, or finishing gates.',
  'Use the same contract on Antigravity, OpenCode, Claude Code, Codex, Cursor, and Copilot through native capabilities; unsupported or unverified required capability blocks, never inferred parity.',
  'Read the sole normative Evidence Capsule v1 reference before role dispatch; do not fork its shape, retrieval limits, allowlists, or ephemeral retention rules.',
  'Expose fallback, degradation, migration, retry, and invalidation in bounded durable evidence; persist IDs/verdicts/provenance, never prompt/source bodies, secrets, credentials, or unrestricted responses.',
  'Reconcile plan identity, slice, role, command, and verdict before retry to reuse the durable obligation rather than duplicate active work.',
  'Link material plans, checkpoints, commits, and review/acceptance evidence from issue #126; R1 is not available until installed cross-repository acceptance and #148 migration dry run pass.',
];
const migration = [
  'Read historical input without mutation; hash it before and after, and write a separately named compact continuation only after explicit owner acceptance.',
  'Collect bounded read-only facts from the historical plan, Git commits/diff, journal when present, current tests, sensors, independent verdicts, and durable issue evidence; exclude source/prompt bodies and secrets from persisted evidence.',
  'Use `awm plan migration-facts HISTORICAL_PLAN --cwd . --issue https://github.com/Kodria/agentic-workflow/issues/126 --json`; a fact report is evidence, not semantic slice approval or permission to execute.',
  'Carry forward completion only when current files, commit, passing tests/sensors, and required independent specification and quality verdicts support it; a checkbox, commit, test-only result, or summary alone never completes an obligation.',
  'Keep completed behavior as an evidenced source/checkpoint and include only remaining obligations; final branch closure revalidates completed behavior without reimplementing it.',
  'For #148 retain Task 1 as verified antecedent, Task 2 as pending its missing code-quality re-review, and Tasks 3–14 as unstarted unless newer durable evidence proves otherwise.',
  'Ambiguous ownership, conflicting evidence, or unsafe boundaries return `planning-required` or `blocked`, naming unresolved items, affected requirements, and the owner decision; infer neither completion nor a safe slice.',
  'Bound retrieval to declared authoritative sources and the current role; unresolved facts stop migration instead of unbounded scanning or wholesale regeneration.',
];
const consumers = ['writing-plans', 'development-process', 'executing-plans', 'subagent-driven-development',
  'post-implementation-qa', 'post-implementation-docs', 'harness-retro', 'finishing-a-development-branch'];
const admissionPath = 'skills/writing-plans/references/compact-admission-v1.md';
const migrationPath = 'skills/writing-plans/references/compact-migration-v1.md';

const retroMarkerClauses = [
  'Only after all retro gates, terminal capture or evidenced no-journal skip, and verified ledger archive pass, use the authorized native filesystem editor to add the standalone `awm-retro-complete` marker to the explicitly assigned active_plan only.',
  'There is no CLI marker-edit command; never invent a lifecycle command, fabricate COMPLETE, or change an unrelated plan.',
  'Validate the updated bytes with `awm plan validate "$active_plan" --cwd . --json` and retain the new CLI-derived identity.',
  'If a real current branch binding exists, use the existing `awm watch rebind --plan "$active_plan"` only when its actual binding/proof preconditions permit; otherwise block for reviewed recovery.',
  'The pre-edit capture remains historical: never relabel or re-fingerprint old PASS evidence, and the marker edit reruns no sensor or test.',
  'A gate that asks for new verification because of that edit blocks and is reported to the owner; retro never launches it or invents a command or token.',
  'Re-admit the exact updated plan identity with all required currentness, journal and custody gates, without `--verify-sensors`, before the next lifecycle phase; a marker alone authorizes nothing.',
];
function assertRetroMarker(text) {
  const start = text.indexOf('### 11. Capture and close the retro');
  const body = text.slice(start, text.indexOf('## Anti-patterns', start));
  for (const clause of retroMarkerClauses) assert.ok(body.includes(clause), `missing closure amendment clause: ${clause}`);
  assert.doesNotMatch(body, /current CLI-supported lifecycle transition/);
  assert.doesNotMatch(body, /awm watch archive-unused[^`\n]*--json/, 'archive-unused returns JSON without a --json option');
  assert.ok(body.includes('awm watch archive-unused --plan "$active_plan"'), 'unused archive names the assigned plan');
  assert.ok(body.indexOf('awm evidence capture --plan') < body.indexOf(retroMarkerClauses[0]), 'terminal capture precedes marker edit');
}
test('RNF-T.3/5 authorized native marker edit retains identity and genuine proof gates', () => {
  const text = read('skills/harness-retro/SKILL.md'); assertRetroMarker(text);
  for (const clause of retroMarkerClauses) assert.throws(() => assertRetroMarker(text.replace(clause, '')), /missing closure amendment clause/);
  assert.throws(() => assertRetroMarker(text.replace(retroMarkerClauses[0], 'Use the current CLI-supported lifecycle transition.')), /missing closure amendment clause/);
  assert.throws(() => assertRetroMarker(text.replace('awm watch archive-unused --plan "$active_plan"', 'awm watch archive-unused --plan "$active_plan" --json')), /archive-unused returns JSON/);
});
function assertSerialRecipes(files) {
  const rules = [
    ['writing-plans', '**2. Inline Execution** - Execute one admitted serial compact slice at a time in this session using executing-plans, with independent specification and quality review checkpoints', /batch execution|Batch execution/],
    ['executing-plans', 'When the admitted serial slice is complete:', /When batch complete|mid-batch|Between batches|per batch/],
    ['subagent-driven-development', '**vs. Executing Plans (separate serial session):**', /parallel session/],
    ['finishing-a-development-branch', 'After all admitted serial slices and global closure gates complete', /After all batches complete/],
  ];
  for (const [name, positive, forbidden] of rules) { assert.ok(files[name].includes(positive), `${name}: missing serial recipe`); assert.doesNotMatch(files[name], forbidden); }
}
test('RF-1.2/5.1 positive sibling handoffs remain serial without banning independent QA lenses', () => {
  const names = ['writing-plans', 'executing-plans', 'subagent-driven-development', 'finishing-a-development-branch'];
  const files = Object.fromEntries(names.map(name => [name, read(`skills/${name}/SKILL.md`)]));
  assertSerialRecipes(files);
  for (const name of names) assert.throws(() => assertSerialRecipes({ ...files, [name]: `${files[name]}\n${name === 'subagent-driven-development' ? 'parallel session' : name === 'finishing-a-development-branch' ? 'After all batches complete' : name === 'executing-plans' ? 'When batch complete' : 'Batch execution'}` }));
  assert.ok(read('skills/post-implementation-qa/SKILL.md').includes('Dispatch them in parallel.'), 'independent isolated quality lenses stay intact');
});

test('RF-2.5 installed acceptance wires genuine matched provenance and incompatible component negatives', () => {
  const acceptance = read('tests/r16-compact-only-cli-acceptance.mjs');
  assert.match(acceptance, /runInstalledAdmissionAcceptance/);
  const gate = read('tests/installed-admission-acceptance.mjs');
  for (const clause of ['ADMISSION_REGISTRY_CLI_INCOMPATIBLE', 'registry:baseline', '99.0.0', 'require-current', 'verify-sensors', 'published-remote', 'local-git-fixture', 'assertNoDispatchCustody']) assert.ok(gate.includes(clause), clause);
  assert.doesNotMatch(gate, /dispatchCount/, 'a fixed local counter is not observed dispatch evidence');
  for (const workflow of ['validate.yml', 'auto-tag.yml']) assert.match(read(`.github/workflows/${workflow}`), /AWM_R16_INSTALLED_ACCEPTANCE: "1"/);
});

test('RF-1.1/1.2/1.3/5.1 compact-only semantic authoring is fail-closed', () => {
  requireClauses(read('skills/writing-plans/SKILL.md'), '## Compact-only authoring', producer);
  assert.doesNotMatch(read('skills/writing-plans/SKILL.md'), /awm plan analyze|### Task N:|## Parallel track declaration/);
});
test('RF-2.2/2.3 every lifecycle consumer loads admission before work', () => {
  for (const name of consumers) {
    const body = section(read(`skills/${name}/SKILL.md`), '## Compact admission — BLOCKING');
    const link = name === 'writing-plans' ? 'references/compact-admission-v1.md' : '../writing-plans/references/compact-admission-v1.md';
    assert.ok(body.includes(`Read \`${link}\` before any plan execution, role dispatch, resume, or lifecycle transition.`), name);
    assert.ok(body.includes('Apply it exactly; only `admitted` for the current plan identity may continue.'), name);
  }
});
test('RF-1.6/2.4/2.5/3.1/3.2/5.4/5.5/6.1 RNF-T.2/3/5/6/7 shared admission retains all boundaries', () => {
  requireClauses(read(admissionPath), '## Normative admission protocol', admission);
});
test('RF-3.3/3.4/3.5 RNF-T.4 migration is bounded and checkpoint-preserving', () => {
  requireClauses(read(migrationPath), '## Normative migration protocol', migration);
  assert.ok(section(read('skills/writing-plans/SKILL.md'), '## Historical migration — BLOCKING').includes('references/compact-migration-v1.md'));
});
// Durable custody (journal + awm watch + jobs) is opt-in again, as before CLI 9.8.0:
// an unattended native v1 session without a journal is a supported route, while an
// opted-in journal keeps every custody rule. awm-routed v2 always requires it.
const JOURNAL_SECTION = '## Modo journal-first (opcional; custodia durable)';
test('RF-3.1/3.2 durable custody is opt-in and initialized empty journals cannot dispatch', () => {
  const text = read('skills/subagent-driven-development/SKILL.md');
  const clauses = [
    'Journal initialization binds the plan only; an empty bootstrap journal is not an execution bridge or permission to dispatch.',
    'Before unattended dispatch under durable custody require the actual supervisor-issued generation token, observable session custody, registered cycle-plan/tasks/ReviewObligations, and durable verification requests using the existing public job commands.',
    'If that native session bridge or generation/custody evidence is unavailable, return BLOCKED before dispatch; provider capability declarations alone never establish session custody.',
    'Desatendido `proveedor-nativo` sin journal en la rama: la admisión devuelve `journal: not-required` y el ciclo corre en una sola sesión nativa del proveedor',
    'El journal es el opt-in explícito a la custodia durable: si existe, debe estar vigente; corrupto o stale bloquea y nunca cae al flujo sin journal.',
    '`awm-routed` (compact v2) siempre exige journal.',
  ];
  requireClauses(text, JOURNAL_SECTION, clauses);
  for (const clause of clauses) assert.throws(() => requireClauses(text.replace(clause, ''), JOURNAL_SECTION, clauses), /missing normative clause/);
  assert.doesNotMatch(text, /obligatorio desatendido/, 'the journal must no longer be declared mandatory for unattended work');
  // CLI 9.14.0 is the first release that admits a journal-less proveedor-nativo unattended
  // plan; an older floor would install skills describing an admission the CLI refuses.
  assert.ok(compareSemver(JSON.parse(read('awm-registry.json')).minCliVersion, '9.14.0') >= 0, 'opt-in durable custody needs CLI 9.14.0 or newer');
  assert.doesNotMatch(text, /admission exige un journal schema-2 sano enlazado al plan\s+actual antes de cualquier despacho/, 'the old unconditional requirement must be gone');
});
test('RF-1.4 canonical standalone example has exact v1 headings and real verification commands', () => {
  const reference = read('skills/writing-plans/references/compact-slices-v1.md');
  const example = reference.match(/```markdown\n([\s\S]*?)\n```/)[1];
  assert.equal(example.trim(), read('tests/fixtures/compact-slices-v1/reference-example.md').trim());
  assert.deepEqual([...example.matchAll(/^#### (.+)$/gm)].map(match => match[1]), ['Surfaces', 'Implementation', 'Edge cases', 'Evidence', 'Fallback']);
  const manifest = JSON.parse(example.match(/START v1 -->\n([\s\S]*?)\n<!-- AWM:COMPACT-SLICES:END/)[1]);
  assert.deepEqual(manifest.requirements, ['RF-1.4']);
  assert.deepEqual(manifest.closureCommands, ['CMD-TEST']);
  assert.equal(manifest.commands[0].program, 'npm');
  assert.deepEqual(manifest.commands[0].args, ['run', 'test:compact-only']);
  assert.doesNotMatch(reference, /awm plan analyze|stays on the legacy|No marker or schema signal is legacy/);
});
test('RF-2.5 release metadata and actual tag-producing job require compatible CLI and contract gates', () => {
  assert.ok(compareSemver(JSON.parse(read('awm-registry.json')).minCliVersion, '9.10.2') >= 0);
  const bundle = JSON.parse(read('bundles/dev/bundle.json'));
  assert.ok(compareSemver(bundle.version, '4.2.0') >= 0);
  assert.equal(JSON.parse(read('catalog.json')).bundles.find(entry => entry.name === 'dev').version, bundle.version);
  for (const file of ['.github/workflows/validate.yml', '.github/workflows/auto-tag.yml']) {
    const body = read(file); const install = body.indexOf('Install Context Kernel compatible CLI');
    // validate.yml runs the CLI acceptance through the isolated portability contract below.
    const direct = file.includes('auto-tag') ? ['node tests/r16-compact-only-cli-acceptance.mjs'] : [];
    for (const command of ['node tests/r16-compact-only-contract.test.mjs', ...direct]) {
      assert.ok(body.indexOf(command) > install, `${file}: ${command}`);
      if (file.includes('auto-tag')) assert.ok(body.indexOf(command) < body.indexOf('Compute and push next tag'));
    }
  }
});
test('R3: portability runs the installed acceptance once, after both installs, and cannot forgive it', () => {
  const workflow = read('.github/workflows/validate.yml');
  assertPortabilityAcceptance(workflow);
  assertPortabilityNegatives(workflow);
});
test('RED semantic mutations remove each exact normative rule and every consumer independently', () => {
  for (const [file, heading, clauses] of [
    ['skills/writing-plans/SKILL.md', '## Compact-only authoring', producer],
    [admissionPath, '## Normative admission protocol', admission],
    [migrationPath, '## Normative migration protocol', migration],
  ]) {
    const text = read(file);
    requireClauses(text, heading, clauses);
    for (const clause of clauses) assert.throws(() => requireClauses(text.replace(clause, ''), heading, clauses), /missing normative clause/, `${file}: ${clause}`);
  }
  for (const name of consumers) {
    const text = read(`skills/${name}/SKILL.md`);
    const rule = 'Apply it exactly; only `admitted` for the current plan identity may continue.';
    assert.throws(() => requireClauses(text.replace(rule, ''), '## Compact admission — BLOCKING', [rule]), /missing normative clause/, name);
  }
});

// R1 (quality evidence): entry routes and the one shared condition for the quality cycle.
const cycleRef = 'skills/development-process/references/quality-cycle.md';
// Exact statements, per section: removing, inverting or adding one must be a deliberate contract change.
const referenceContract = {
  '## Availability': [
    "This file applies only when `awm help cycle` exits 0.",
    "Neither `awm cycle --help`, which exits 0 on any CLI, nor the word \"cycle\" in `awm --help` proves it.",
    "Otherwise stop external work. For other work stay in historical mode: run no `awm cycle` verb and change nothing in the flow.",
  ],
  '## Entry check': [
    "At a direct or orchestrated entry run `awm preflight --require-current` once per session; it runs no sensor.",
    "When its `entry` check reports instructions changed since the session started, ask for a new session before dispatching.",
    "Rereading the files, your own statement or an earlier receipt does not prove a reload.",
    "When the entry is only unverified, keep the conversation and the draft, and claim no reload.",
  ],
  '## Open once': [
    "For work that will change behavior, run `awm cycle open --flow <development-process|systematic-debugging>`",
    "once, in the checkout where you start (add `--base <ref>` when the branch delivers elsewhere than the default).",
    "- `protocol: quality-evidence/v1`: keep the `runId` in your report and handoff. Continue it with",
    "  `awm cycle resume --run <id>` from its bound checkout.",
    "- `protocol: null`: no registry negotiates the protocol. Release the run with",
    "  `awm cycle abandon --run <id> --reason protocol-not-negotiated` (left open, it freezes the sensors once QA",
    "  marks the plan) and stay in historical mode.",
    "- `incompatible-pair`: stop before any dispatch and follow the printed remedy; never fall back to historical mode.",
    "- Any other error: report it once; it adds no phase block.",
    "Never open a second run for the same work.",
  ],
  '## Mark a new plan': [
    "Only when the open run returned `protocol: quality-evidence/v1`, write `<!-- AWM:PROTOCOL quality-evidence/v1 -->` alone,",
    "outside code fences, in the header of a new plan before its first `awm plan validate`.",
    "Never edit an admitted plan to add it: it keeps the provenance it was admitted under.",
    "The comment without that run certifies nothing.",
  ],
  '## Bind the workspace': [
    "Bind only a run whose `open` returned a protocol. Once the workspace is chosen or created, run from the starting checkout:",
    "```",
    "awm cycle bind --run <id> --worktree <root>",
    "```",
    "then `awm cycle resume --run <id>` from `<root>`. Bind before the first change, also when you stay in the current checkout.",
    "The starting checkout keeps no second copy of the run.",
    "`bind` creates an untracked `docs/awm/audit/<runId>.jsonl` in `<root>`: it is the run record, so do not delete or ignore it.",
  ],
  '## External plan': [
    "External work requires a negotiated quality run and successful structured replies to the real commands below.",
    "Stop before dispatch on missing support, failure or incomplete data, even if `--help` exits zero. Never substitute planless work.",
    "Before approval, run `awm cycle import-plan --preview < package.json` with UTF-8 JSON containing `plan` (text) and",
    "`documents` (one `{path,text}` per accompanying declared source, even when absent from the project).",
    "Check `bundleDigest` and every document path and digest with the owner. Other sources and commands resolve in the project.",
    "After bind, run `awm cycle import-plan --run RUN_ID --ref ALIAS --digest SHA256 < package.json` in the bound checkout",
    "with that approved bundle digest. Verify the run, alias, digest and document fingerprints. Use the returned `planPath` as",
    "`PLAN_PATH` from validation through seal and closure. Keep it, `runId` and `bundleDigest` in the handoff.",
    "Never edit the source or snapshot. Changed sources require fresh approval and admission.",
    "After compaction recover the runId from the handoff or explicit cycle binding. Ask for the correct reference if ambiguous or missing.",
    "At each resumption and transition run `awm cycle resume --run RUN_ID --status-only` in the bound checkout.",
    "Match `runId`, `planKind=external`, `planPath` and `bundleDigest` against the approved binding. Stop on any inconsistency.",
    "This read does not replace normal custody resume or phase admission. Neither hook scans nor evidence capture determine progress.",
    "Follow `next`: reconcile pending obligations for `execution`, enter QA for `qa`, or resume the indicated step below for",
    "`docs`, `retro` or `close` without replaying QA. For `done`, recognize the existing close. Unknown or lost state blocks.",
    "A closed run can still have pending delivery work. Resume steps 4–6 below from the first unfinished action, checking the audit commit and applicable record before the final delivery check. Do not repeat QA.",
  ],
  '## Record route facts': [
    "Record each route decision before acting on it, with the fact names of the skill's `AWM:FLOW` block:",
    "```",
    "echo '{\"type\":\"route\",\"operationId\":\"plan.required.1\",\"data\":{\"fact\":\"plan.required\",\"value\":true}}' | awm cycle observe --run <id>",
    "```",
    "Use a new `operationId` for a changed decision. Record only what was decided or seen; a fact nobody",
    "recorded stays unknown. A declaration can add obligations, never remove them.",
  ],
  '## Review, cleanup and seal': [
    "For a run that negotiated a protocol and has a plan. Dispatch every delegated role as the Native verdict",
    "contract in `../../subagent-driven-development/references/review-cycle-v1.md` says, from the starting or the",
    "bound checkout, without `--cwd`.",
    "After QA findings are closed and any authorized design cleanup is committed:",
    "1. Leave the tree clean. QA's full run counts: when this run already has a passing no-flag `awm sensors run` receipt for",
    "   exactly this commit (`.awm/sensors/runs/<commit>.json`) and nothing changed since, do not request another; otherwise",
    "   run `awm sensors run` on that commit. A changed candidate takes a new run.",
    "   With a declared limit (`opt-out` or `native-gate`), run no sensor: seal directly and the approval is `limited`.",
    "2. Have `fidelity` and `quality-lens` (or `security`) reviews of that commit, by different non-implementers,",
    "   each reserved with `--phase qa --scope branch`, one reservation per panel lens (Reservation names in",
    "   `../../post-implementation-qa/deep-review-prompt.md`).",
    "3. `awm cycle seal --run <id> --plan <plan>` and follow its `next` when rejected. It runs no test.",
    "4. A technical change after the seal returns to execution and QA: `awm cycle reopen --run <id>`.",
  ],
  '## After the seal': [
    "For a sealed run with a plan. Docs, retro and finishing launch no sensor and no test. In order:",
    "1. For a local plan commit the mark the seal wrote. External plans receive no marks or checkbox edits.",
    "2. Write a guide or a learning only with `awm cycle apply --run <id> --phase <docs|retro> --file <patch.json>`",
    "   (`{\"path\",\"priorDigest\",\"content\"}`; `priorDigest` is null for a new file), and only to a destination the",
    "   approved policy grants that phase. Report anything else as a pending proposal: do not write or commit it.",
    "   Delivery is checked commit by commit, so reverting such a commit does not clear it.",
    "3. `awm cycle finish --run <id> --phase docs`, then `--phase retro`; commit what each changed. The CLI writes the",
    "   local phase mark and archives the branch ledger: add neither by hand. A warning, such as an empty audit record,",
    "   does not stop the phase; a rejection does.",
    "   Before finishing retro require terminal journal capture or an evidenced no-journal skip. Verify the archived ledger is empty.",
    "4. Finishing: `awm cycle finish --run <id> --phase close`, then `git add -f -- docs/awm/audit/<id>.jsonl` and commit.",
    "5. For passing sensors (level `certified` or `declared`), with no trivial opt-out: create the record even when the plan declares",
    "   `**Change Record:** ninguno`, and report that. `awm change new <slug>` uses the sealed commit's receipt (run no sensor);",
    "   `awm cycle apply --run <id> --phase record --file <patch.json>` for the narrative, commit the record alone and",
    "   `awm change validate --strict`. A `not_certified` run gets no record: say so.",
    "   Pass `--plan` only for a regular local plan versioned in HEAD. Omit it for external plans even under the root.",
    "   Keep applicable `--issue` and trace external work via `plan.bound`. Refresh with neither flag and never add a private link.",
    "   In a clean clone ordinary validation must pass. Without the receipt strict validation fails only with `receipt-missing`.",
    "   Keep the declared-review notice in risks and the PR when present. A sensor pass alone never proves reviewer identity.",
    "6. Run `awm cycle finish --run <id> --phase close` again: it checks what will be delivered.",
    "A technical change after the seal is rejected as `technical-change`. Only when the owner wants it in this",
    "delivery, `awm cycle reopen --run <id>` returns the same run to execution and QA.",
  ],
  '## Planless correction': [
    "For a standalone debugging run that negotiated a protocol and has no plan for this correction. Do not invoke",
    "`post-implementation-qa`, `post-implementation-docs` or `finishing-a-development-branch`: they need an admitted",
    "plan, and QA would send the work back to `systematic-debugging`.",
    "1. Commit everything, then run `awm sensors run` on that commit (with a declared `opt-out` or `native-gate` limit, none).",
    "2. Get two clean reviews of the branch from different reviewers, neither the implementer. Reserve each with",
    "   `awm cycle reserve --run <id> --scope branch --phase qa --role <fidelity|quality-lens> --round <n> --implementer <parent|dispatchId>`,",
    "   with `--lens` for a `quality-lens`, as the review argv of the Native verdict contract says;",
    "   start its prompt with the printed header and ask it to end with the `AWM-VERDICT/1` line. `fidelity` checks",
    "   the root cause and the failing test.",
    "3. `awm cycle seal --run <id>`, without `--plan`.",
    "4. `awm cycle finish --run <id> --phase close`, then follow the `next` it prints and deliver as the owner decides.",
  ],
  '## Write policy': [
    "`awm cycle policy propose --file <path>` writes nothing and prints the approval digest.",
    "Run `awm cycle policy accept --file <path> --approve <digest>` only with the owner's explicit approval of that exact content, before QA.",
    "Without it, no guide is writable after QA.",
  ],
};
function assertCycleReference(text) {
  assert.deepEqual(text.split('\n').filter((line) => line.startsWith('## ')), Object.keys(referenceContract), 'reference sections');
  for (const [heading, lines] of Object.entries(referenceContract)) assert.deepEqual(statements(text, heading), lines, heading);
}
test('ENT-01: the quality cycle condition and its entry rules live in one shared reference', () => {
  const text = read(cycleRef);
  assertCycleReference(text);
  assert.throws(() => assertCycleReference(text.replace('Never open a second run', 'Open a second run')), /Open once/);
  assert.throws(() => assertCycleReference(`${text}\n## Extra\n\nAlso open on any CLI.\n`), /reference sections/);
});

const gate = 'WHEN `awm help cycle` exits 0, ';
const entries = [
  ['development-process', '## Harness Preflight (advisory at entry)',
    `${gate}read \`references/quality-cycle.md\` and apply it before routing; otherwise nothing changes.`],
  ['brainstorming', '## Hard Gate',
    `${gate}read \`../development-process/references/quality-cycle.md\` before the first question.`],
  ['writing-plans', '## Overview',
    `${gate}read \`../development-process/references/quality-cycle.md\` before authoring (entry check, one run per piece of work).`],
  ['using-git-worktrees', '## Step 2: Transfer the Quality Run',
    `${gate}read \`../development-process/references/quality-cycle.md\`. Only when the open run negotiated a protocol (not \`protocol: null\`), bind it to the workspace you will use (new, existing or current) before changing anything.`],
];
test('ENT-01: direct and orchestrated entries reach the shared reference and never call cycle ungated', () => {
  for (const [name, heading, line] of entries) {
    const text = read(`skills/${name}/SKILL.md`);
    const check = (candidate) => {
      assert.ok(statements(candidate, heading).includes(line), `${name}: missing gate line`);
      assert.deepEqual(candidate.split('\n').filter((each) => each.includes('quality-cycle.md')), [line], `${name}: one gated reference`);
    };
    check(text);
    assert.throws(() => check(text.replace(line, line.replace('before', 'after'))), /missing gate line/, name);
    assert.doesNotMatch(text, /awm cycle /, `${name}: cycle verbs belong to the shared reference`);
  }
});

test('ENT-01: every workspace path goes through the run hand-off before setup', () => {
  const text = read('skills/using-git-worktrees/SKILL.md');
  assert.deepEqual(statements(text, '## Step 2: Transfer the Quality Run'), [entries[3][2]]);
  const check = (candidate) => {
    assert.equal([...candidate.matchAll(/skip to Step 2\b/gi)].length, 3, 'skips land on Step 2');
    assert.doesNotMatch(candidate, /skip to Step 3/i);
    assert.ok(candidate.includes('\n**Sandbox fallback:** If `git worktree add` fails with a permission error (sandbox denial), tell the user the sandbox blocked worktree creation and you\'re working in the current directory instead. Then continue with Step 2, setup and baseline tests in place.\n'), 'sandbox fallback passes Step 2');
  };
  check(text);
  assert.throws(() => check(text.replace('skip to Step 2', 'skip to Step 3')));
  assert.throws(() => check(text.replace('continue with Step 2, setup', 'continue with setup')), /sandbox fallback/);
});

test('ENT-01: a voice entry keeps the conversation, the alternatives and the approval', () => {
  const clause = 'A voice or dictated entry changes nothing: keep the conversation, offer the alternatives and obtain explicit approval before any execution.';
  const text = read('skills/brainstorming/SKILL.md');
  requireClauses(text, '## Hard Gate', [clause]);
  assert.throws(() => requireClauses(text.replace(clause, ''), '## Hard Gate', [clause]), /missing normative clause/);
});

function assertLifecycleIndex(text) {
  assertTableMatchesFlow(text);
  const flow = flowBlock(text);
  assert.equal(flow.flowId, 'development-process');
  // Every skill the lifecycle table routes to has a step; an added route needs an index entry.
  const rows = section(text, '## Lifecycle State').split('\n').filter((line) => line.startsWith('|')).slice(2);
  for (const row of rows) assert.match(row.split('|')[4] ?? '', /`[a-z0-9.-]+`/, `route without step: ${row}`);
  assert.equal(flow.revision, 1);
  assert.deepEqual(stepRows(flow), [
    "brainstorming | design |  | ui-design+writing-plans | once | {\"not\":\"design.available\"} | conditional",
    "ui-design | design | brainstorming | writing-plans | once | \"ui.changed\" | conditional",
    "writing-plans | planning | brainstorming+ui-design |  | once | \"always\" | required",
    "execution | execution | writing-plans |  | slice | \"always\" | required",
    "qa | qa | execution |  | round | \"always\" | required",
    "docs | docs | qa |  | once | \"always\" | required",
    "retro | retro | docs |  | once | \"always\" | required",
    "finishing | close | retro |  | once | \"always\" | required",
  ]);
}
test('ENT-01: the development flow index matches the Lifecycle State table', () => {
  const text = read('skills/development-process/SKILL.md');
  assertLifecycleIndex(text);
  assert.throws(() => assertLifecycleIndex(text.replace('"after":["qa"]', '"after":[]')), /edges of docs/);
  const extra = text.replace('| `awm-retro-complete` | Finishing |', '| Extra | Extra | `extra-skill` | | |\n| `awm-retro-complete` | Finishing |');
  assert.notEqual(extra, text);
  assert.throws(() => assertLifecycleIndex(extra));
});

// R2 (quality evidence): verifiable design and proportionate proofs.
const specContract = 'skills/brainstorming/references/spec-contract.md';
const authoringRef = 'skills/writing-plans/references/compact-authoring-v1.md';
const reviewerPrompt = 'skills/writing-plans/plan-document-reviewer-prompt.md';
const exampleLines = (name) => read(`tests/fixtures/authoring-v1/${name}.md`).split('\n');
// Removing each clause from its governing section must break the contract.
function pinClauses(file, heading, clauses) {
  const text = read(file);
  requireClauses(text, heading, clauses);
  for (const clause of clauses) assert.throws(() => requireClauses(text.replace(clause, ''), heading, clauses), /missing normative clause/, `${file}: ${clause}`);
}
function assertRegressionOracle(plan) {
  const manifest = JSON.parse(plan.match(/START v1 -->\n([\s\S]*?)\n<!-- AWM:COMPACT-SLICES:END/)[1]);
  const [requirement] = manifest.requirements;
  const between = (from, to) => plan.slice(plan.indexOf(`\n${from}\n`), plan.indexOf(`\n${to}\n`)).split('\n');
  const stated = between('#### Implementation', '#### Edge cases').filter((line) => line.startsWith(`${requirement}: `));
  assert.equal(stated.length, 1, 'the requirement is stated once under its stable ID');
  assert.match(stated[0], /\b(?:IF|WHEN) .+SHALL .+ Before: .+ After: /, 'condition, result, before and after');
  const proofs = between('#### Evidence', '#### Fallback').filter((line) => line.startsWith('Prueba |'));
  assert.equal(proofs.length, 1, 'one proof per requirement');
  const [, id, failure, command] = proofs[0].split(' | ');
  assert.equal(id, requirement, 'the proof names the requirement it proves');
  assert.ok(failure, 'the proof names an observable failure');
  assert.ok(manifest.slices[0].redCommands.includes(command), 'the proof runs in RED');
}
test('DIS-01: regression oracle — the design contract links ID, original failure and corrected behavior', () => {
  pinClauses(specContract, '## Verifiable requirements', [
    'Each requirement states a stable ID, its condition (the error condition included) and a result someone can observe.',
    'For a defect, also state the current behavior, the expected one and the case that separates them.',
  ]);
  for (const name of ['private-transformation', 'shared-contract']) {
    const plan = exampleLines(name).join('\n');
    assertRegressionOracle(plan);
    assert.throws(() => assertRegressionOracle(plan.replace(' Before: ', ' ')), /before and after/);
    assert.throws(() => assertRegressionOracle(plan.replace(/^Prueba \| RF-[0-9.]+/m, 'Prueba | RF-9.9')), /names the requirement/);
  }
  pinClauses('skills/writing-plans/SKILL.md', '## Slice Structure', [
    'Read `references/compact-authoring-v1.md` before writing slices and apply it to every new plan, v1 or v2: mark, one `Impacto` line per slice, one `Prueba` line per requirement.',
  ]);
  pinClauses('skills/writing-plans/references/compact-slices-v1.md', '## Canonical slice prose', [
    'A new plan also follows `compact-authoring-v1.md`; the example below is the unmarked historical form.',
  ]);
  assert.ok(read('skills/writing-plans/references/compact-slices-v2.md').includes('`compact-authoring-v1.md`'), 'v2 keeps the authoring lines');
});

test('PLN-03: false positive — a constant assertion with the right ID and command is rejected in review', () => {
  pinClauses(reviewerPrompt, '## What to Check', [
    '| Proof discrimination | Contrast each `Prueba` line with the result its requirement demands: the named case must fail when the requirement is not met or regresses, and pass when it is met. Reject a constant or tautological assertion even when its ID and command are valid, and a defect proof that does not separate before from after |',
  ]);
  pinClauses(reviewerPrompt, '## Calibration', ['a proof that cannot fail on the defect']);
  // The Self-Review is the step the workflow actually reaches; the prompt above is not dispatched by any skill.
  pinClauses('skills/writing-plans/SKILL.md', '## Self-Review', [
    '**5. Proof discrimination:** contrast each `Prueba` line with the result its requirement demands: the named case must fail when the requirement is not met or regresses, and pass when it is met. Replace a constant or tautological proof even when its ID and command are valid, and a defect proof that does not separate before from after.',
  ]);
  pinClauses(authoringRef, '# Compact authoring v1', [
    'Whether a proof catches the defect is judged in the `writing-plans` Self-Review, not by the CLI.',
  ]);
  assert.ok(read(reviewerPrompt).includes('the Requirement tags, Traceability and Orphans rows do not apply'), 'the tier exemption names its rows');
  pinClauses(authoringRef, '## Requirements and proofs', [
    'Choose the shortest case that fails because of the regression. Reuse coverage that already does; justify any costly walkthrough.',
    'Declare each source once in the manifest; slices cite its ID.',
  ]);
  pinClauses(authoringRef, '## Not a proof', [
    'This has a valid shape, ID and command, and passes with and without the defect. A constant assertion does not cover it: the Self-Review rejects it.',
  ]);
  // The tautology differs from the useful proof only in the failure it claims: shape cannot tell them apart.
  const useful = exampleLines('private-transformation').find((line) => line.startsWith('Prueba |')).split(' | ');
  const tautology = section(read(authoringRef), '## Not a proof').split('\n').find((line) => line.startsWith('Prueba |')).split(' | ');
  assert.deepEqual([tautology[1], tautology[3]], [useful[1], useful[3]]);
  assert.notEqual(tautology[2], useful[2]);
});

// R4: the transitions after QA are a typed argv list; none may ask for empirical evidence.
function assertPostQaAdmission(text) {
  const block = text.match(/<!-- AWM:POST-QA-ADMISSION v1 -->\n```json\n([\s\S]*?)\n```/);
  assert.ok(block, 'typed post-QA admission list');
  const argv = ['plan', 'admit', 'PLAN_PATH', '--provider', 'TARGET', '--cwd', '.', '--require-current', '--json'];
  assert.deepEqual(JSON.parse(block[1]), { docs: [argv], retro: [argv], close: [argv] });
}
test('DOC-01/DOC-02/RET-05: admission after QA is a typed, read-only argv per transition', () => {
  const text = read(admissionPath);
  assertPostQaAdmission(text);
  assert.throws(() => assertPostQaAdmission(text.replace('"--require-current", "--json"]],\n  "close"', '"--require-current", "--verify-sensors", "--json"]],\n  "close"')));
  assert.throws(() => assertPostQaAdmission(text.replace('AWM:POST-QA-ADMISSION', 'AWM:OTHER')), /typed post-QA/);
  const commands = name => [...read(`skills/${name}/SKILL.md`).matchAll(/^\s*awm plan admit [^\n]*$/gm)].map(match => match[0]);
  for (const name of ['post-implementation-docs', 'harness-retro', 'finishing-a-development-branch']) {
    for (const command of commands(name)) assert.doesNotMatch(command, /--verify-sensors/, name);
  }
  assert.equal(commands('harness-retro').length, 1, 'the retro capture admission is inspected');
});

// R4: the three phases after QA launch nothing, and say so where the agent acts.
const fences = text => [...text.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map(match => match[1]).join('\n');
const launches = /^\s*(?:awm sensors (?:run|hook-fast|baseline)|npm (?:run )?test|<test command>|pytest|cargo test|go test)\b/m;
const phases = {
  'post-implementation-docs': ['### Step 5: Revisar sin volver a ejecutar', 'Después de QA esta fase no corre sensores ni tests.'],
  'harness-retro': ['## No verification run here', 'Retro follows QA: it runs no sensor and no test, and reuses QA\'s last full run. A suggestion creates no configuration, code or test'],
  'finishing-a-development-branch': ['### Step 1: Verify Tests', 'Finishing follows QA and runs no test and no sensor'],
};
function assertNoLaunch(name, text) {
  const [heading, rule] = phases[name];
  const start = text.indexOf(`\n${heading}\n`);
  assert.ok(start >= 0 && text.slice(start, text.indexOf('\n##', start + heading.length + 1)).includes(rule), `${name}: missing rule`);
  assert.doesNotMatch(fences(text), launches, `${name}: orders a run after QA`);
  assert.ok(text.includes('WHEN `awm help cycle` exits 0 and the open run negotiated a protocol, follow `../development-process/references/quality-cycle.md`, After the seal'), `${name}: quality run hand-off`);
}
test('DOC-02/RET-05: docs, retro and finishing order no sensor or test run', () => {
  for (const name of Object.keys(phases)) {
    const text = read(`skills/${name}/SKILL.md`);
    assertNoLaunch(name, text);
    assert.throws(() => assertNoLaunch(name, text.replace(phases[name][1], '')), /missing rule/);
    for (const planted of ['awm sensors run', 'npm test -- tests/structural']) {
      assert.throws(() => assertNoLaunch(name, `${text}\n\`\`\`bash\n${planted}\n\`\`\`\n`), /orders a run/);
    }
    assert.throws(() => assertNoLaunch(name, text.replace('After the seal', 'Elsewhere')), /hand-off/);
  }
  const retro = read('skills/harness-retro/SKILL.md');
  assert.doesNotMatch(retro, /manufacture the (?:original )?failure|run the sensor/i);
  const proof = read('skills/verification-before-completion/SKILL.md');
  assert.ok(proof.includes('## After QA closed'), 'completion gate reuses the last full run');
  assert.doesNotMatch(proof, /docs Step 5, finishing \/ Change Record, and any claim/);
});

test('reject a restored receipt exception in each post-QA instruction', () => {
  for (const [name, before, after, exception] of [
    ['finishing-a-development-branch', 'Finishing follows QA and runs no test and no sensor', ': reuse the last full run of QA', ', with one exception, the receipt run of Step 4.1 (its step 2)'],
    ['setup-sensors', 'full no-flag run for QA; after QA nothing runs', ') and read `overall`.', ' except the single receipt run finishing may need'],
    ['verification-before-completion', 'sensor claims and launch neither', ', including at Change Record time.', '; the one exception is the receipt run of `finishing-a-development-branch`'],
  ]) {
    const text = read(`skills/${name}/SKILL.md`);
    const check = body => assert.ok(body.includes(before + after), 'post-QA launch exception');
    check(text);
    assert.throws(() => check(text.replace(before, before + exception)), /post-QA launch exception/);
  }
});

const closingClauses = [
  ['finishing-a-development-branch', 'A quality run with passing sensors (including declared reviews) has no trivial opt-out, because `Change-Record: none` would have to be on every non-merge commit: create the record even when the plan declares `**Change Record:** ninguno` (slug from the branch name) and say so in the final report.'],
  ['finishing-a-development-branch', 'step 2 and **Trivial changes (opt-out)** do not.'],
  ['finishing-a-development-branch', 'A `code-changed-after-verification` that names anything besides documentation, phase marks or records is a technical change: return to execution and QA; only a HEAD moved by those goes to step 2.'],
  ['finishing-a-development-branch', 'git merge-base --is-ancestor <base-branch> <verified-commit>\n# Non-zero: do not merge.'],
  ['finishing-a-development-branch', '# Non-zero: do not merge. Switch back and bring the base into the feature branch, then return to QA:\n#   git checkout <feature-branch> && git merge <base-branch>\n# (Or use Option 2 only if the repository\'s CI verifies pull requests.)'],
  ['finishing-a-development-branch', '# Only right after the merge above was actually made, undo it with: git reset --keep ORIG_HEAD'],
  ['finishing-a-development-branch', 'Finishing follows QA and runs no test and no sensor'],
  ['finishing-a-development-branch', 'A change with no plan or QA behind it has no QA run: reuse the run `verification-before-completion` requires on the delivered commit, and if it is missing stop and return to verification before finishing.'],
  ['setup-sensors', 'full no-flag run for QA; after QA nothing runs'],
  ['subagent-driven-development', 'a no-flag full run is the QA gate (RF-5.3–5.5), not the per-slice gate; after QA nothing runs.'],
  ['verification-before-completion', 'A `--fast` skip with `quality-cycle-closed` or `quality-cycle-legacy-complete` never triggers a retry after QA.'],
  ['verification-before-completion', '`quality-cycle-sealing` and `quality-cycle-sealed` launch nothing with any flag'],
];
test('DOC-02: closing after QA has no dead end and orders no blind merge', () => {
  for (const [name, clause] of closingClauses) {
    const check = text => assert.ok(text.includes(clause), `${name}: missing ${clause}`);
    const text = read(`skills/${name}/SKILL.md`);
    check(text);
    assert.throws(() => check(text.replace(clause, '')), /missing/);
  }
  const finish = read('skills/finishing-a-development-branch/SKILL.md');
  assert.ok(finish.indexOf('git merge-base --is-ancestor') < finish.indexOf('git merge --no-ff'), 'the check precedes the merge');
  assert.ok(finish.indexOf('git merge --no-ff') < finish.indexOf('git reset --keep ORIG_HEAD'), 'the undo follows the merge it undoes');
  assert.equal(finish.split('git reset --keep').length, 2, 'one undo order, after the merge');
  const reviewer = read('skills/subagent-driven-development/code-quality-reviewer-prompt.md').replace(/\s+/g, ' ');
  const closure = 'For QA closure surfaces, require a no-flag full `awm sensors run` instead; after QA nothing runs.';
  const check = text => assert.ok(text.includes(closure), 'reviewer prompt: closure surfaces');
  check(reviewer);
  assert.throws(() => check(reviewer.replace(closure, '')), /closure surfaces/);
});

// I2: admission asks for sensor evidence once per plan execution; no other order of the flag, inline or fenced.
function assertVerifyOnce(text) {
  assert.deepEqual(text.split('\n').filter(line => line.includes('--verify-sensors')), [`- ${admission[1]}`, `- ${admission[2]}`],
    'only the once-per-execution clause and the after-QA clause name the flag');
}
test('EJE-07: sensors run at the first admission only, never on resume, dispatch or transition', () => {
  const text = read(admissionPath);
  assertVerifyOnce(text);
  for (const mutated of [
    text.replace('--require-current --json` before first dispatch', '--require-current --verify-sensors --json` before first dispatch'),
    `${text}\n- On every resume, add \`--verify-sensors\`.\n`,
    text.replace('until one with it has returned `admitted`', 'until one with it has run'),
    text.replace('If you cannot show that it did, keep it.', 'A retry or resume omits it.'),
    text.replace('only then omit it', 'omit it after the first attempt'),
  ]) {
    assert.notEqual(mutated, text);
    assert.throws(() => assertVerifyOnce(mutated), /only the once-per-execution clause/);
  }
  const ordered = /plan admit [^\n`]*--verify-sensors/;
  for (const name of consumers) assert.doesNotMatch(read(`skills/${name}/SKILL.md`), ordered, name);
  assert.match('run `awm plan admit p.md --verify-sensors` on resume', ordered, 'the detector reads inline commands');
});

test('RF-2: one strict static handoff and a proven first admission in both modes', () => {
  for (const file of ['skills/writing-plans/SKILL.md', reviewerPrompt]) {
    const text = read(file);
    const check = candidate => assert.doesNotMatch(candidate, /--verify-sensors/);
    check(text);
    assert.throws(() => check(text.replace('awm preflight --require-current', 'awm preflight --require-current --verify-sensors')));
  }
  pinClauses('skills/writing-plans/SKILL.md', '## Harness Preflight Gate (pre-handoff) — BLOCKING', [
    'For `desatendido`, require the first empirical admission before handoff while the user is present.',
    'For interactive execution require it before first dispatch. A static `ready` proves no sensor result.',
    'If admission fails or evidence is insufficient, stop before handoff or dispatch and report the cause.',
  ]);
  pinClauses(reviewerPrompt, '## What to Check', [
    'Require static `awm preflight --require-current` in both modes and first empirical admission before unattended handoff. Failures block handoff',
  ]);
  pinClauses(admissionPath, '## Normative admission protocol', [
    'For unattended execution move that first admission to handoff in the bound checkout with the required custody.',
    'Reuse it at dispatch only for the same plan, execution and HEAD. Never count static preflight or a failed attempt.',
    'With a journal, `awm watch` independently requires empirical admission before launch, potentially one additional run after handoff.',
    'Only a valid owned launched generation without a fresh evidence requirement permits the supervisor to skip it.',
  ]);
});

test('RF-3.4: external phase precedence and local marks are enforced at each point of action', () => {
  const file = name => `skills/${name}/SKILL.md`;
  const router = read(file('development-process'));
  const rule = 'For `planKind=external`, follow `next` from the bound status-only query before this table, ignoring checkboxes and markers.';
  const check = text => {
    const state = section(text, '## Lifecycle State');
    assert.ok(state.indexOf(rule) >= 0 && state.indexOf(rule) < state.indexOf('| Evidence |'), 'external precedence');
    assert.ok(state.includes('For local plans never bypass a missing marker.'), 'local marks');
  };
  check(router);
  assert.throws(() => check(router.replace(rule, '')), /external precedence/);
  assert.throws(() => check(router.replace('For local plans never bypass a missing marker.', '')), /local marks/);
  pinClauses(file('subagent-driven-development'), '## <TERMINATION_PHASE>', [
    'For external plans with `next=qa`, run the pending QA below. Only after status confirms sealed QA (`next=docs|retro|close|done`) announce the seal and return to the router without editing the snapshot or repeating QA. For any other state follow the router without claiming approval.',
  ]);
  pinClauses(file('post-implementation-qa'), '### Step 7: Mark QA complete', [
    'For external plans require a successful seal and `next=docs` instead of a marker.',
  ]);
  pinClauses(file('post-implementation-docs'), '### Step 7: Escribir el marker', [
    'Con plan externo, terminá la fase docs por CLI sin escribir marcas en el origen ni en la instantánea.',
  ]);
  pinClauses(file('harness-retro'), '### 11. Capture and close the retro', [
    'For external plans finish retro through the CLI without editing or rebinding the snapshot.',
  ]);
  pinClauses(file('finishing-a-development-branch'), '#### Step 4.1: Change Record (Options 1 & 2 only)', [
    'Only for a regular local plan versioned in HEAD, pass `--plan <plan-path>`',
    'Omit `--plan` for external plans even inside the repository.',
  ]);
  for (const clause of referenceContract['## External plan']) {
    assert.throws(() => assertCycleReference(read(cycleRef).replace(clause, '')), /External plan/);
  }
});
