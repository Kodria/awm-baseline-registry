import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compareSemver } from '../scripts/semver.mjs';
import { assertPortabilityAcceptance, assertPortabilityNegatives } from './portability-acceptance-contract.mjs';

const root = new URL('..', import.meta.url);
const read = relative => readFileSync(new URL(relative, root), 'utf8');

const SLICE_SECTIONS = [
  '#### Surfaces', '#### Implementation', '#### Edge cases', '#### Evidence', '#### Fallback',
];

function assertCompactReference(text) {
  assert.match(text, /compact-slices\/v1/, 'manifest schema must be exact');
  for (const section of SLICE_SECTIONS) assert.ok(text.includes(section), `missing slice section: ${section}`);
  assert.match(text, /one requirement owner/i, 'each requirement needs one owner');
  assert.match(text, /source IDs?[\s\S]{0,180}authoritative/i, 'sources must be stable and authoritative');
  assert.match(text, /commands?[\s\S]{0,180}inert/i, 'commands must be inert');
  assert.match(text, /do not delegate[\s\S]{0,180}(?:inspect|discover)/i, 'unsafe delegated discovery must be rejected');
  assert.match(text, /shared payload[\s\S]{0,180}(?:once|single)/i, 'shared payload must be stated once');
}

function assertCompactRouting(text) {
  const start = text.indexOf('## Compact-only authoring');
  const end = text.indexOf('## Historical migration', start);
  const scope = text.slice(start, end);
  assert.ok(scope.includes('Complete approved requirements and explicit unique ownership produce only supported serial compact plans.'), 'formed serial ownership must author compact only');
  assert.ok(scope.includes('return `planning-required`; do not write an executable implementation plan.'), 'ambiguous plans must not be executable');
  assert.ok(scope.includes('there is no Task/Tracks or legacy execution option.'), 'unmarked plans cannot execute');
  assert.ok(scope.includes('references/compact-slices-v1.md'), 'compact plans load reference');
  assert.ok(scope.includes('Inline necessary facts'), 'insufficient source facts are inlined');
  assert.ok(!text.includes('awm plan analyze'), 'missing CLI command cannot be instructed');
  assert.ok(!text.includes('## Parallel track declaration'), 'v1 cannot author tracks');
}

function assertSharedPayloadBoundary(text) {
  assert.match(text, /shared payload[\s\S]{0,180}(?:once|single)/i,
    'shared payload must be declared once by stable ID');
  assert.match(text, /do not repeat shared commands or source prose in every step/i,
    'shared commands and payload must not be duplicated in every step');
}

function assertStrictHandoff(text) {
  assert.match(text, /awm preflight --require-current/, 'strict currentness command is required');
  assert.match(text, /missing strict flag[\s\S]{0,180}(?:block|stop)/i, 'missing strict support must block handoff');
  assert.match(text, /validate PLAN_PATH[\s\S]{0,500}preflight --require-current[\s\S]{0,500}(?:handoff|execution)/i,
    'validation must precede strict currentness and handoff');
}

test('compact reference defines exact five-section serial slice contract (R4-CP-2, R4-CP-4, R4-CP-5)', () => {
  assertCompactReference(read('skills/writing-plans/references/compact-slices-v1.md'));
});

test('writing-plans authors compact-only and stops ambiguous/parallel planning (R4-CP-2, R4-CP-5)', () => {
  assertCompactRouting(read('skills/writing-plans/SKILL.md'));
});

test('compact reference declares shared payload and commands once by ID (R4-CP-5)', () => {
  assertSharedPayloadBoundary(read('skills/writing-plans/references/compact-slices-v1.md'));
});

test('writing-plans validates before strict currentness handoff (R4-CUR-6)', () => {
  assertStrictHandoff(read('skills/writing-plans/SKILL.md'));
});

test('plan reviewer rejects compact omissions, unsafe delegation, missing gates, legacy regressions, and structural-only efficiency claims (R4-CP-2, R4-CP-4, R4-CP-5, R4-CUR-6)', () => {
  const text = read('skills/writing-plans/plan-document-reviewer-prompt.md');
  for (const token of ['missing compact fields', 'unowned requirements', 'unsafe delegation', 'validation/currentness', 'successful legacy execution route', 'structural evidence alone']) {
    assert.match(text, new RegExp(token, 'i'), `reviewer must reject ${token}`);
  }
});

test('development entry keeps strict currentness advisory while handoff owns the blocking rerun (R4-CUR-6)', () => {
  const text = read('skills/development-process/SKILL.md');
  assert.match(text, /awm preflight --require-current/);
  assert.match(text, /advisory[\s\S]{0,180}(?:one line|one bounded line)/i);
  assert.match(text, /without writes|no writes/i);
  assert.match(text, /do not repeatedly recheck/i);
  assert.match(text, /unattended handoff[\s\S]{0,220}(?:rerun|re-run)[\s\S]{0,180}(?:block|gate)/i);
});

test('RED mutations reject each compact-planning regression', () => {
  const reference = read('skills/writing-plans/references/compact-slices-v1.md');
  assert.throws(() => assertCompactReference(reference.replaceAll('#### Evidence', '#### Removed evidence')), /missing slice section/);
  assert.throws(() => assertCompactReference(reference.replace(/Do not delegate[\s\S]*?\n/, 'Delegate: go inspect the repo\n')), /unsafe delegated discovery/);
  assert.throws(() => assertCompactReference(reference.replace(/shared payload[\s\S]*?\n/i, '')), /shared payload/);
  assert.throws(() => assertSharedPayloadBoundary(reference.replace(
    'do not repeat shared commands or source prose in every step',
    'repeat shared commands and payload in every step',
  )), /must not be duplicated/);

  const writing = read('skills/writing-plans/SKILL.md');
  assert.throws(() => assertStrictHandoff(writing.replace('awm plan validate PLAN_PATH', 'plan validation later')), /validation/);
  assert.throws(() => assertCompactRouting(writing.replace('there is no Task/Tracks or legacy execution option.', 'legacy execution is available.')), /unmarked plans/);
  assert.throws(() => assertCompactRouting(writing.replace('return `planning-required`; do not write an executable implementation plan.', 'write an executable historical plan.')), /ambiguous plans/);
});

const S2_SDD = 'skills/subagent-driven-development/SKILL.md';
const S2_EXEC = 'skills/executing-plans/SKILL.md';
const S2_REVIEW = 'skills/requesting-code-review/SKILL.md';
const S2_QA = 'skills/post-implementation-qa/SKILL.md';
const S2_TEMPLATES = [
  'skills/subagent-driven-development/implementer-prompt.md',
  'skills/subagent-driven-development/spec-reviewer-prompt.md',
  'skills/subagent-driven-development/code-quality-reviewer-prompt.md',
];

function assertS2CompactStateMachine(text) {
  for (const state of ['pending', 'implementing', 'spec-review', 'quality-review', 'complete']) {
    assert.match(text, new RegExp(`\\b${state}\\b`), `missing compact state ${state}`);
  }
  assert.match(text, /amendment-required/, 'plan defects must exit to amendment-required');
  assert.match(text, /fresh specification reviewer/i, 'spec reviewer must be fresh');
  assert.match(text, /fresh code-quality reviewer/i, 'quality reviewer must be fresh');
  assert.match(text, /both reviewers[^.]{0,120}clean/i, 'both clean reviewers gate completion');
  assert.match(text, /reconcile[^.]{0,180}(?:files|file-derived)[^.]{0,180}truth/i, 'completion must reconcile durable truth');
  assert.match(text, /same implementer[^.]{0,160}fix/i, 'the original implementer owns review fixes');
}

function assertS2AmendmentAndRisk(text) {
  assert.match(text, /omission|new requirement|incorrect boundary/i, 'discoveries must identify plan defects');
  assert.match(text, /durable amendment/i, 'plan defects require a durable amendment');
  assert.match(text, /revalidate|validate again/i, 'amended plans must be revalidated');
  assert.match(text, /deviation record/i, 'amended execution must record a deviation');
  assert.match(text, /code[^.]{0,120}(?:never|cannot)[^.]{0,120}close/i, 'code alone cannot close a plan defect');
  assert.match(text, /full relevant context/i, 'risk fallback must provide full relevant context');
  assert.match(text, /preserv(?:e|ing)[^.]{0,160}(?:roles|gates)/i, 'risk fallback must preserve roles and gates');
}

function assertS2RoleTemplates() {
  const [implementer, specification, quality] = S2_TEMPLATES.map(read);
  assert.match(implementer, /complete dependency-ready slice/i);
  assert.match(implementer, /declared sources|declared requirements|declared commands/i);
  assert.match(specification, /exact clauses[^.]{0,160}report[^.]{0,160}diff/i);
  assert.match(quality, /diff[^.]{0,160}(?:tests|sensors)[^.]{0,160}(?:constraints|robustness)/i);
  for (const source of [specification, quality]) {
    assert.match(source, /never receive a full plan|do not ask to read a full plan/i);
    assert.match(source, /chain-of-thought/i);
  }
}

test('S2 compact handoff dispatches only an admitted dependency-ready slice (R4-CS-3)', () => {
  const sdd = read(S2_SDD);
  assert.match(sdd, /complete dependency-ready slice/i);
  assert.match(sdd, /only declared sources, requirements, and commands/i);
  assert.match(sdd, /invalid or unsupported[^.]{0,180}(?:stop|block)/i);
  assert.match(sdd, /unmarked input returns migration-required and dispatches zero agents/i);
});

test('S2 state machine requires fresh spec and quality reviews before a compact slice advances (R4-CS-4)', () => {
  assertS2CompactStateMachine(read(S2_SDD));
});

test('S2 makes defects durable, revalidates them, and keeps risk fallbacks fully gated (R4-CS-5, R4-CS-6)', () => {
  assertS2AmendmentAndRisk(read(S2_SDD));
});

test('S2 templates keep the stable Evidence Capsule boundary while scoping each role (R4-CS-3, R4-CS-4)', () => {
  assertS2RoleTemplates();
  for (const source of S2_TEMPLATES) assert.equal((read(source).match(/## Evidence Capsule v1/g) ?? []).length, 1, `${source} marker must remain singular`);
});

test('S2 preserves execution reviews and global two-track QA instead of replacing them with slice review (R4-QUAL-1, R4-QUAL-2)', () => {
  const execution = read(S2_EXEC);
  const review = read(S2_REVIEW);
  const qa = read(S2_QA);
  assert.match(execution, /Only admitted compact execution is supported/i);
  assert.match(execution, /compact slice[^.]{0,160}(?:spec|quality)[^.]{0,160}review/i);
  assert.match(review, /each task[^.]{0,120}legacy or compact slice/i);
  assert.match(review, /never end-only/i);
  for (const token of ['Track A', 'Track B', 'one subagent per lens', 'full applicable verification', 'fix loop', 'post-implementation-docs', 'harness-retro', 'finishing-a-development-branch']) assert.match(qa, new RegExp(token), `missing QA continuity: ${token}`);
  assert.match(qa, /Track B receives no full plan/i);
});

test('S2 RED mutation matrix rejects compact-slice shortcuts and quality regressions', () => {
  const sdd = read(S2_SDD);
  assert.throws(() => assert.match(sdd.replace('fresh code-quality reviewer', 'reviewer'), /fresh code-quality reviewer/i),
    /fresh code-quality reviewer/);
  assert.throws(() => assert.match(sdd.replace(/both reviewers[^.]*clean/i, 'one reviewer clean'), /both reviewers[^.]{0,120}clean/i),
    /both reviewers/);
  assert.throws(() => assertS2AmendmentAndRisk(sdd.replace('durable amendment', 'note')),
    /durable amendment/);
  assert.throws(() => assertS2AmendmentAndRisk(sdd.replace('revalidate', 'defer validation')),
    /amended plans must be revalidated/);
  assert.throws(() => assertS2AmendmentAndRisk(sdd.replace('full relevant context', 'brief context')),
    /full relevant context/);
  assert.throws(() => assert.match(read(S2_TEMPLATES[2]).replaceAll('chain-of-thought', 'notes'), /chain-of-thought/),
    /chain-of-thought/);
  const execution = read(S2_EXEC);
  assert.throws(() => assert.match(execution.replace('Legacy batches/checkpoints intact', 'Legacy batches removed'), /legacy batches\/checkpoints intact/i));
  const qa = read(S2_QA);
  assert.throws(() => assert.match(qa.replace('one subagent per lens', 'one reviewer'), /one subagent per lens/));
  assert.throws(() => assert.match(qa.replace('Track B receives no full plan', 'Track B may receive the full plan'), /Track B receives no full plan/i));
});

test('S2 pressure mutations reject fragmented dispatch, hidden scope, report shortcuts, and removed final quality gates', () => {
  const sdd = read(S2_SDD);
  assert.match(sdd, /validate every report/i, 'controller must validate each report');
  assert.throws(() => assert.match(sdd.replace('complete dependency-ready slice', 'fragment'), /complete dependency-ready slice/i));
  assert.throws(() => assert.match(sdd.replace('branch history', 'history'), /branch history/i));
  assert.throws(() => assert.match(sdd.replace('fresh specification reviewer', 'existing reviewer'), /fresh specification reviewer/i));
  assert.throws(() => assert.match(sdd.replace('both reviewers are clean', 'a reviewer is clean'), /both reviewers are clean/i));
  assert.throws(() => assert.match(sdd.replace('only declared sources, requirements, and commands', 'declared sources and commands'), /only declared sources, requirements, and commands/i));
  assert.throws(() => assert.match(sdd.replace('full relevant context', 'brief context'), /full relevant context/i));
  assert.throws(() => assert.match(sdd.replace('slice clauses, tests, sensors, ledger', 'slice clauses, tests, ledger'), /slice clauses, tests, sensors, ledger/i));
  const qa = read(S2_QA);
  assert.throws(() => assert.match(qa.replaceAll('Track A', 'local review'), /Track A/i));
  assert.throws(() => assert.match(qa.replaceAll('Track B', 'local review'), /Track B/i));
});

test('S2 semantic mutation rejects reusing the spec reviewer as the quality reviewer', () => {
  const sdd = read(S2_SDD);
  const identities = /three distinct identities: implementer, fresh specification reviewer, and different fresh code-quality reviewer/i;
  assert.match(sdd, identities, 'compact review must use three distinct identities');
  assert.throws(() => assert.match(
    sdd.replace('different fresh code-quality reviewer', 'same specification reviewer'),
    identities,
  ), /three distinct identities/);
});

const S3_FIXTURE = 'tests/fixtures/compact-slices-v1/valid-plan.md';
const R4A_VERSION = '9.10.2';

function compactManifest(text) {
  const match = text.match(/<!-- AWM:COMPACT-SLICES:START v1 -->\s*([\s\S]*?)\s*<!-- AWM:COMPACT-SLICES:END v1 -->/);
  assert.ok(match, 'fixture must contain one compact-slices/v1 manifest');
  const manifest = JSON.parse(match[1]);
  assert.equal(manifest.schema, 'compact-slices/v1', 'fixture schema must remain exact');
  return manifest;
}

function assertR4EvidenceLedger(text) {
  const ledgerStart = text.indexOf('## Measurement ledger');
  const traceabilityStart = text.indexOf('## Requirement traceability');
  assert.ok(ledgerStart >= 0 && traceabilityStart > ledgerStart, 'plan must retain a bounded R4 measurement ledger');
  const ledger = text.slice(ledgerStart, traceabilityStart);
  for (const field of ['plan/context bytes', 'requirements/slices/dispatches', 'retrieval/fallback', 'retries', 'findings', 'gates', 'commits', 'PR']) {
    assert.match(ledger, new RegExp(field.replace('/', '[\\s\\S]{0,80}')), `ledger must record ${field}`);
  }
  assert.match(ledger, /tokens\/cache\/model\/price\/cost[\s\S]{0,180}unobservable/i);
  assert.match(ledger, /owner quota[\s\S]{0,180}(?:owner observation|owner supplies)[\s\S]{0,180}cycle/i);
  assert.match(ledger, /three fresh cycles[\s\S]{0,180}(?:deferred|waits)/i);
}

function assertR15ReleaseWorkflow(workflow) {
  const install = workflow.indexOf('Install the certified CLI under test');
  const verify = workflow.indexOf('Verify registry before tagging');
  const tag = workflow.indexOf('Compute and push next tag');
  assert.ok(install >= 0 && verify > install && tag > verify, 'release workflow must install, verify, then compute its tag');
  const releaseGate = workflow.slice(verify, tag);
  for (const command of ['node tests/r15-compact-slices-contract.test.mjs', 'node tests/r15-compact-slices-cli-acceptance.mjs']) {
    assert.match(releaseGate, new RegExp(`^\\s*${command.replaceAll('.', '\\.') }\\s*$`, 'm'), `release gate must run ${command}`);
  }
}

test('S3 fixture is portable and declares complete compact-plan traceability (R4-EVID-4)', () => {
  const manifest = compactManifest(read(S3_FIXTURE));
  assert.equal(manifest.schema, 'compact-slices/v1');
  assert.deepEqual(
    { requirements: manifest.requirements.length, sources: manifest.sources.length, commands: manifest.commands.length, slices: manifest.slices.length },
    { requirements: 14, sources: 12, commands: 14, slices: 3 },
  );
  assert.ok(manifest.slices.every(slice => slice.requirements.every(requirement => manifest.requirements.includes(requirement))), 'every fixture slice requirement must be declared');
  assert.ok(manifest.slices.every(slice => slice.sources.every(source => manifest.sources.some(candidate => candidate.id === source))), 'every slice source must resolve');
  assert.ok(manifest.slices.every(slice => slice.greenCommands.every(command => manifest.commands.some(candidate => candidate.id === command))), 'every green command must resolve');
});

test('S3 retains the observed R4a minimum and keeps bundle/catalog delivery metadata consistent (R4-EVID-4)', () => {
  const registry = JSON.parse(read('awm-registry.json'));
  const bundle = JSON.parse(read('bundles/dev/bundle.json'));
  const catalog = JSON.parse(read('catalog.json'));
  assert.ok(compareSemver(registry.minCliVersion, R4A_VERSION) >= 0, 'minCliVersion must not predate the published R4a release');
  assert.ok(compareSemver(bundle.version, '4.2.0') >= 0, 'dev bundle must not predate R4a');
  assert.equal(catalog.bundles.find(entry => entry.name === 'dev')?.version, bundle.version, 'catalog and bundle must agree');
  // Skill frontmatter versions are gated by scripts/check-skill-version-bumps.sh
  // (content change ⇒ bump). Do NOT hard-pin exact spine skill versions here:
  // that table forced a second cosmetic edit on every legitimate skill bump and
  // duplicated the release gate without adding delivery value.
  for (const file of [
    'skills/development-process/SKILL.md', 'skills/writing-plans/SKILL.md',
    'skills/subagent-driven-development/SKILL.md', 'skills/executing-plans/SKILL.md',
    'skills/requesting-code-review/SKILL.md', 'skills/post-implementation-qa/SKILL.md',
    'skills/harness-retro/SKILL.md',
    'skills/verification-before-completion/SKILL.md', 'skills/setup-sensors/SKILL.md',
  ]) assert.match(read(file), /^version: "\d+\.\d+\.\d+"$/m, `${file} must declare a semver frontmatter version`);
});

test('S3 records bounded structural evidence and honest unavailable-provider claim boundaries (R4-EVID-1, R4-EVID-2, R4-EVID-3)', () => {
  assertR4EvidenceLedger(read('docs/plans/2026-08-26-r4b-compact-sliced-execution-plan.md'));
});

test('S3 validation and release workflows run both R15 gates before a release tag (R4-EVID-4)', () => {
  const validation = read('.github/workflows/validate.yml');
  const install = validation.indexOf('Install the certified CLI under test');
  // A missing step yields -1, which would make every `> install` comparison below
  // trivially true. Assert the step exists before ordering anything against it.
  assert.ok(install >= 0, 'validate workflow must name the certified CLI install step');
  for (const command of ['node tests/r15-compact-slices-contract.test.mjs']) {
    assert.ok(validation.indexOf(command) > install, `validate workflow must run ${command} after the certified CLI install`);
  }
  assertPortabilityAcceptance(validation);
  assertPortabilityNegatives(validation);
  assert.ok(validation.includes('cli-latest-smoke'), 'validate must keep an advisory latest-CLI smoke job');
  assertR15ReleaseWorkflow(read('.github/workflows/auto-tag.yml'));
});

test('S3 RED mutations reject weakened evidence, metadata, and release gates', () => {
  const fixture = read(S3_FIXTURE);
  assert.throws(() => compactManifest(fixture.replace('"schema": "compact-slices/v1"', '"schema": "compact-slices/v2"')), /fixture schema must remain exact/);
  assert.throws(() => assertR4EvidenceLedger(read('docs/plans/2026-08-26-r4b-compact-sliced-execution-plan.md').replaceAll('unobservable', 'estimated')), /unobservable/);
  assert.throws(() => assertR15ReleaseWorkflow(read('.github/workflows/auto-tag.yml').replace('node tests/r15-compact-slices-cli-acceptance.mjs', '# acceptance removed')), /release gate must run/);
});

// v1 smoke 2026-09-26 (Kodria/agentic-workflow#196): a Codex controller blocked in an
// unbounded wait on a native subagent emitted no heartbeat for >5 min, its own process
// looked idle, and the supervisor entered a false R4.2b custody. The heartbeat is the
// controller's proof of life, so the controller must never wait without emitting it.
test('the unattended controller keeps its heartbeat alive while waiting on a subagent', () => {
  const sdd = read(S2_SDD);
  const start = sdd.indexOf('3. **Heartbeat:**');
  const end = sdd.indexOf('4. **Verificaciones mecánicas:**');
  assert.ok(start >= 0 && end > start, 'the heartbeat rule must stay its own numbered step');
  const heartbeat = sdd.slice(start, end).replace(/\s+/g, ' ');   // Markdown wraps lines
  assert.match(heartbeat, /y justo antes de cada espera por un subagente/);
  assert.match(heartbeat, /Nunca esperar a un subagente con una espera sin límite/);
  assert.match(heartbeat, /tramos de como máximo 2 minutos/);
  assert.match(heartbeat, /emitir un heartbeat entre tramos/);
  assert.match(heartbeat, /Un tramo vencido sin reporte no es un fallo del subagente ni autoriza redespacharlo/);
  assert.match(heartbeat, /--heartbeat-timeout.*--activity-window/s);
  assert.match(heartbeat, /safeToReplace/, 'the custody rule must survive next to the new wait rule');
});

// v1 smoke 2026-09-26 (Kodria/agentic-workflow#196): the Codex controller ended its turn
// after the last review, before requesting the cycle-level verifications it had planned,
// so the cycle could not close in that generation.
test('the unattended controller closes the cycle in the same generation after the last task', () => {
  const sdd = read(S2_SDD);
  const start = sdd.indexOf('5. **Cierre:**');
  const end = sdd.indexOf('## Historical track state');
  assert.ok(start >= 0 && end > start, 'the closure rule must stay its own numbered step');
  const closure = sdd.slice(start, end).replace(/\s+/g, ' ');   // Markdown wraps lines
  assert.match(closure, /Después de la última task, no terminar el turno/);
  assert.match(closure, /en la misma generación solicitar cada item pendiente del CycleVerificationPlan con `awm job request --generation <token> --satisfies <itemId>`/);
  assert.match(closure, /esperar sus resultados con los heartbeats del paso 3 y correr `awm job gate`/);
  assert.match(closure, /Si una generación de reemplazo encuentra todas las tasks terminadas, ir directo al cierre: no redespachar ninguna task/);
  assert.match(closure, /Solo con gate verde se declara COMPLETE/, 'the gate rule must survive next to the new closure rule');
});

// R2 (quality evidence): a public surface names its interface and consumers.
const authoringMark = '<!-- AWM:AUTHORING v1 -->';
const authoringExample = name => read(`tests/fixtures/authoring-v1/${name}.md`);
function authoringSlice(plan) {
  assert.equal(plan.split('\n').filter(line => line === authoringMark).length, 1, 'one authoring mark');
  const surfaces = plan.slice(plan.indexOf('#### Surfaces'), plan.indexOf('#### Implementation'));
  const impacts = surfaces.split('\n').filter(line => line.startsWith('Impacto |'));
  assert.equal(impacts.length, 1, 'one impact line under Surfaces');
  const [, boundary, contract, consumers] = impacts[0].split('|').map(field => field.trim());
  return { ...compactManifest(plan).slices[0], boundary, contract, consumers };
}
function assertPublicSurface(plan) {
  const slice = authoringSlice(plan);
  assert.equal(slice.risk, 'full-context');
  assert.deepEqual(slice.fallback, ['public-contract']);
  assert.ok(slice.boundary && slice.boundary !== 'interno', 'the boundary says what exceeds the slice');
  assert.ok(slice.contract && slice.contract !== 'interno', 'a public surface names its interface');
  assert.ok(slice.consumers && slice.consumers !== 'interno', 'a public surface names its consumers');
}

test('DIS-02: public surface — retiring the consumers of the public example breaks its contract', () => {
  const shared = authoringExample('shared-contract');
  assertPublicSurface(shared);
  for (const retired of ['', 'interno']) {
    assert.throws(() => assertPublicSurface(shared.replace('release gate and dashboard importer', retired)), /names its consumers/);
  }
  const bounded = authoringSlice(authoringExample('private-transformation'));
  assert.equal(bounded.risk, 'bounded');
  assert.deepEqual([bounded.contract, bounded.consumers], ['interno', 'interno']);
});

test('DIS-02: the authoring reference, design contract and plan review carry the impact rule', () => {
  const reference = read('skills/writing-plans/references/compact-authoring-v1.md');
  const part = (text, heading) => {
    const start = text.indexOf(`\n${heading}\n`);
    assert.ok(start >= 0, `missing section ${heading}`);
    const next = text.indexOf('\n## ', start + heading.length + 1);
    return text.slice(start, next < 0 ? text.length : next);
  };
  for (const [heading, name] of [['## Private change (bounded)', 'private-transformation'], ['## Shared contract (full-context)', 'shared-contract']]) {
    const shown = part(reference, heading).split('\n');
    const lines = authoringExample(name).split('\n').filter(line => /^(?:Impacto|Prueba) \|/.test(line));
    assert.equal(lines.length, 2);
    for (const line of lines) assert.ok(shown.includes(line), `${heading} must show: ${line}`);
  }
  const rules = [
    // The Self-Review is the step the workflow reaches; the reviewer prompt is not dispatched by any skill.
    ['skills/writing-plans/SKILL.md', '## Self-Review', [
      '**6. Impact:** every slice that changes a contract names its interface, consumers, integrations, dependencies and security, data and robustness risks; a private change justifies the boundary that contains it. Fix any slice that does not.',
    ]],
    ['skills/writing-plans/references/compact-authoring-v1.md', '## Mark and lines', [
      '- `<!-- AWM:AUTHORING v1 -->` once, alone, outside code fences, in the header.',
      '- Under `#### Surfaces`, exactly one `Impacto | boundary | interface | consumers` line per slice.',
      '- Under `#### Evidence`, exactly one `Prueba | ID | observable failure | command ID` line per owned requirement; the command is one of the slice\'s RED/GREEN commands and covers that ID.',
      '`full-context` says what exceeds the boundary, never `interno`; a `public-contract` fallback names the interface and its consumers.',
    ]],
    ['skills/brainstorming/references/spec-contract.md', '## Verifiable requirements', [
      'When the design changes a contract, name its interface, consumers, integrations, dependencies, and the security, data and robustness risks.',
    ]],
    ['skills/writing-plans/plan-document-reviewer-prompt.md', '## What to Check', [
      '| Impact | In a newly authored plan, reject a missing authoring mark, a `full-context` slice that does not say what exceeds its boundary, and a changed contract without its interface or consumers |',
    ]],
  ];
  for (const [file, heading, clauses] of rules) {
    const text = read(file);
    const check = candidate => {
      // The reviewer prompt indents its headings inside the dispatched prompt.
      const scope = file.endsWith('prompt.md')
        ? candidate.slice(candidate.indexOf(heading), candidate.indexOf('## Calibration'))
        : part(candidate, heading);
      for (const clause of clauses) assert.ok(scope.includes(clause), `missing impact clause: ${clause}`);
    };
    check(text);
    for (const clause of clauses) assert.throws(() => check(text.replace(clause, '')), /missing impact clause|missing section/, `${file}: ${clause}`);
  }
});

test('DIS-02: historical examples stay unmarked and readable', () => {
  for (const file of ['tests/fixtures/compact-slices-v1/reference-example.md', S3_FIXTURE]) {
    assert.doesNotMatch(read(file), /AWM:AUTHORING/, file);
  }
});
