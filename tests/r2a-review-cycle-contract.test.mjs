import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertEnvelopeContract } from './verdict-envelope-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const cyclePath = resolve(root, 'skills/subagent-driven-development/references/review-cycle-v1.md');
const packagePath = resolve(root, 'package.json');

function readCycle() { return readFileSync(cyclePath, 'utf8'); }
function section(text, heading) {
  const start = text.indexOf(heading);
  assert.notEqual(start, -1, `missing section: ${heading}`);
  const next = text.indexOf('\n## ', start + heading.length);
  return text.slice(start, next === -1 ? text.length : next).replace(/\s+/g, ' ');
}

const rules = [
  ['## Candidate and obligations', 'before any dispatch', /missing required evidence[\s\S]{0,100}block/i],
  ['## Candidate and obligations', 'plan identity, scope, declared roles and current verification obligations', /freezes that candidate/i],
  ['## Mechanical evidence', 'awm evidence verify', /reports `match`/],
  ['## Mechanical evidence', 'CycleEvidenceV1', /Do \*\*not\*\* conflate MechanicalRunEvidence/],
  ['## Mechanical evidence', 'requires a real execution', /Focused tests are not equivalent to a complete gate/i],
  ['## Review cut and deferred findings', 'round-ceiling', /allow the slice to advance/i],
  ['## Review cut and deferred findings', 'class=seguridad', /severity=blocker/],
  ['## Review cut and deferred findings', 'Ambiguous or missing', /blocking until clarified/i],
  ['## Review cut and deferred findings', 'never silent drop', /Ambiguous or missing/i],
  ['## Finding reconciliation', 'not file:line alone', /finding → fix → test → new verdict/i],
  ['## Finding reconciliation', 'confirmed identical defects', /cause, related surfaces and shared test boundary/i],
  ['## Finding reconciliation', 'unconfirmed common cause means separate groups', /before correcting/i],
  ['## Administrative repair', 'complete received fields', /re-review code or invent a reviewer verdict/i],
  ['## Administrative repair', 'ledger-entries collection', /identity, verdict, finding or win polarity, class, signature, severity, description and reference/i],
  ['## Administrative repair', 'verifies it with ledger list', /must not infer them from a template/i],
  ['## Administrative repair', 'incomplete report fields require clarification', /remain open/i],
  ['## Coherent fix groups', 'focused RED/GREEN tests', /all applicable current gates once/i],
  ['## Coherent fix groups', 'Do not mix an unrelated refactor', /Every accepted finding remains open/i],
  ['## Independent revalidation', 'fresh independent specification reviewer and a fresh independent code-quality reviewer', /delta[\s\S]{0,100}prior findings[\s\S]{0,100}dependencies[\s\S]{0,100}introduced defects/i],
  ['## Independent revalidation', 'full relevant applicable scope', /each affected role obligation/i],
  ['## Invalidation', 'candidate or changed fingerprint', /invalidates an old PASS as current evidence/i],
  ['## Invalidation', 'Commit, staged-index or code changes are not exempt', /new current verdict for each affected obligation/i],
  ['## Failure classification', 'product, plan, missing context, environment, currentness, publication, persistence', /only the affected gate/i],
  ['## Failure classification', 'without a new diagnostic or changed obligation', /must not cause an extra/i],
  ['## Bounded measurement', 'dispatches, reviews, fix rounds, mechanical runs, administrative repairs, context fallbacks and reopening causes', /Unavailable counts or durations remain unavailable/i],
  ['## Bounded measurement', 'durationMs', /≥ 30%/],
  ['## Bounded measurement', '20 minutes', /RF-5\.2/],
  ['## Bounded measurement', 'never persist prompt, source or unrestricted response bodies', /bounded IDs, verdicts and provenance/i],
];

test('R2-A controller contract preserves every operative rule in its scoped section', () => {
  const text = readCycle();
  for (const [heading, literal, consequence] of rules) {
    const scoped = section(text, heading);
    assert.ok(scoped.includes(literal), `${heading} lacks ${literal}`);
    assert.match(scoped, consequence, `${heading} lacks consequence for ${literal}`);
  }
});

test('R2-A rejects targeted mutation of every operative rule', () => {
  const text = readCycle();
  for (const [heading, literal, consequence] of rules) {
    const scoped = section(text, heading);
    const weakened = scoped.replaceAll(literal, 'REMOVED OPERATIVE RULE');
    assert.notEqual(weakened, scoped, `fixture lacks ${literal}`);
    assert.throws(() => {
      assert.ok(weakened.includes(literal));
      assert.match(weakened, consequence);
    }, /AssertionError/, `${heading}: ${literal}`);
    const withoutConsequence = scoped.replace(consequence, 'REMOVED CONSEQUENCE');
    assert.notEqual(withoutConsequence, scoped, `fixture lacks consequence for ${literal}`);
    assert.throws(() => assert.match(withoutConsequence, consequence), /AssertionError/,
      `${heading}: consequence for ${literal}`);
  }
});

test('R2-A exposes its declared focused command through npm', () => {
  const pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
  assert.equal(pkg.scripts['test:r2a'], 'node --test tests/r2a-review-cycle-contract.test.mjs');
});

test('R2-A consumers use the sole shared review-cycle contract', () => {
  const consumers = [
    'skills/subagent-driven-development/SKILL.md',
    'skills/subagent-driven-development/implementer-prompt.md',
    'skills/subagent-driven-development/spec-reviewer-prompt.md',
    'skills/subagent-driven-development/code-quality-reviewer-prompt.md',
    'skills/post-implementation-qa/SKILL.md',
    'skills/post-implementation-qa/deep-review-prompt.md',
    'skills/executing-plans/SKILL.md',
    'skills/verification-before-completion/SKILL.md',
  ];
  for (const file of consumers) {
    const body = readFileSync(resolve(root, file), 'utf8');
    assert.match(body, /review-cycle-v1\.md/,
      `${file} must defer review/fix control to review-cycle-v1`);
    assert.throws(() => assert.match(
      body.replaceAll('review-cycle-v1.md', 'removed-contract.md'),
      /review-cycle-v1\.md/,
    ), /AssertionError/, `${file} mutation must be rejected`);
  }
  assert.match(readFileSync(resolve(root, 'skills/subagent-driven-development/SKILL.md'), 'utf8'),
    /repair only that administrative record/i);
  const qa = readFileSync(resolve(root, 'skills/post-implementation-qa/SKILL.md'), 'utf8');
  const qaTemplate = readFileSync(resolve(root, 'skills/post-implementation-qa/deep-review-prompt.md'), 'utf8');
  assert.match(qa, /ledgerEntries/);
  assert.doesNotMatch(qa, /explicit `ledgerEntry`/);
  assert.match(qaTemplate, /"ledgerEntries":/);
  assert.doesNotMatch(qa, /may both flag the same `file:line`\. Merge overlapping findings/i);
  assert.doesNotMatch(qa, /verification-before-completion passed for each fix/i);
  assert.doesNotMatch(qa, /verification-before-completion per each fix/i);
});

test('R2-A keeps one plural ledger-entry schema across controller and consumers', () => {
  const cycle = readCycle();
  assert.match(cycle, /contains a ledger-entries collection with complete\s+received fields/i);
  assert.doesNotMatch(cycle, /contains a ledger-entry with complete received fields/i);
});

test('R2-A rejects removal of consumer-level control behavior', () => {
  const required = [
    ['skills/post-implementation-qa/SKILL.md', 'confirmed identical defects'],
    ['skills/post-implementation-qa/SKILL.md', 'repair only that administrative record'],
    ['skills/post-implementation-qa/SKILL.md', 'focused RED/GREEN plus applicable current gates once'],
    ['skills/subagent-driven-development/SKILL.md', 'repair only that administrative record'],
    ['docs/acceptance/r2a-claude-trial.md', 'exact reviewed registry SHA'],
    ['docs/acceptance/r2a-claude-trial.md', 'negative scenarios'],
  ];
  for (const [file, phrase] of required) {
    const body = readFileSync(resolve(root, file), 'utf8');
    assert.ok(body.includes(phrase), `${file} lacks ${phrase}`);
    assert.throws(() => assert.ok(body.replaceAll(phrase, 'REMOVED CONTROL').includes(phrase)),
      /AssertionError/, `${file} mutation must reject ${phrase}`);
  }
  const installed = readFileSync(resolve(root, 'tests/installed-admission-acceptance.mjs'), 'utf8');
  assert.match(installed, /AWM_NO_UPDATE_CHECK: '1'/);
  assert.throws(() => assert.match(installed.replace("AWM_NO_UPDATE_CHECK: '1'", 'REMOVED CONTROL'), /AWM_NO_UPDATE_CHECK: '1'/),
    /AssertionError/, 'cleanup race control mutation must fail');
});

test('R2-A documents an isolated Claude trial without claiming native acceptance', () => {
  const playbook = readFileSync(resolve(root, 'docs/acceptance/r2a-claude-trial.md'), 'utf8');
  assert.match(playbook, /READY-FOR-CLAUDE-TRIAL/);
  assert.match(playbook, /temporary HOME\/AWM_HOME/);
  assert.match(playbook, /must not claim CLAUDE-PASS/i);
  assert.match(playbook, /rollback/i);
  assert.match(playbook, /settings and dependencies/i);
  assert.match(playbook, /negative scenarios/i);
  assert.match(playbook, /block.*CLI|CLI.*block/i);
});

// R3 (quality evidence): instruction rules for execution, review and QA.
const read = relative => readFileSync(resolve(root, relative), 'utf8').replace(/\r\n/g, '\n');
const flat = text => text.replace(/\s+/g, ' ');
const sdd = 'skills/subagent-driven-development/';
const cycle = `${sdd}references/review-cycle-v1.md`;
const qa = 'skills/post-implementation-qa/SKILL.md';

// Each clause must live between its own anchor and the next boundary; removing it there must be noticed.
function pin(file, from, to, clauses) {
  const text = read(file);
  const start = text.indexOf(from);
  assert.ok(start >= 0, `${file}: missing ${from}`);
  const next = text.indexOf(to, start + from.length);
  const scoped = flat(text.slice(start, next < 0 ? text.length : next));
  const check = candidate => {
    for (const clause of clauses) assert.ok(candidate.includes(clause), `${file} (${from}) lacks: ${clause}`);
  };
  check(scoped);
  for (const clause of clauses) assert.throws(() => check(scoped.replace(clause, '')), /lacks/, clause);
}

// A sentence that orders the full suite and neither forbids nor bounds it.
// Quoted text is an example prompt, not an order.
const fullSuiteOrders = text => text.replaceAll('Full suite frequency', 'that rule').replace(/"[^"\n]*"/g, '')
  .split(/\n\s*\n|^#.*$|\n(?=\s*(?:[-*]|\d+\.) )/m)
  .flatMap(block => flat(block).split(/(?<=[.;:])\s+/))
  .filter(sentence => /\b(?:full|whole|entire)(?:\*\*)? (?:test )?suite\b|\ball (?:the )?tests\b/i.test(sentence))
  .filter(sentence => !/\b(?:do not|never|not|once|waits|only|covers?)\b/i.test(sentence));

test('EJE-07: the full suite runs once on the candidate, not on implementation or correction rounds', () => {
  pin(cycle, '## Full suite frequency', '\n## ', [
    "Round gate, for each implementation or correction round and for slice DONE: the slice's declared tests, the affected tests and the applicable checks below. Do not run the full suite.",
    'Use `awm sensors run --slice` only when',
    'A `sliceCommand` without `closureOnly` does not scope it: `--slice` still runs all of it.',
    'Checks omitted in a round remain mandatory in the full no-flag `awm sensors run` on the candidate when sensors apply. Neither `--slice` nor `--fast` is closure evidence.',
    'Run the full suite once, on the candidate that will be sealed or QA\'d. Repeat it only if that candidate changes.',
    'A change to code shared between slices brings the full suite forward; the report names that cause.',
    'A full-suite run by CI on the same commit counts: do not require a local repeat.',
    'Reviewers do not run the full suite by default; one that does says why.',
    'Applies with every CLI version, unconditionally',
  ]);
  pin(`${sdd}implementer-prompt.md`, '3. Run the slice', '\n4. ', [
    'Do not run the full suite, neither while implementing nor in a correction round',
    'Only a change to code shared between slices brings it forward',
  ]);
  pin(qa, '**Full suite (EJE-07):**', '\n\n', [
    'once on the candidate being QA\'d; repeat only if that candidate changes.',
    'never the full suite, except when a fix touches code shared between slices',
    'After the last correction, run it once on the final candidate.',
  ]);
  pin(qa, '### Step 2: Gather evidence', '\n### ', ['Then the full suite for this candidate, unless a run of this same commit (CI included) already covers it.']);
  pin('skills/verification-before-completion/SKILL.md', '## Scoping the test gate', '\n## ', ['once; repeated only if the candidate changes. A CI run on the same commit counts']);
  for (const file of [`${sdd}SKILL.md`, 'skills/executing-plans/SKILL.md']) {
    pin(file, '## Full suite frequency', '\n## ', ['the full suite once, on the candidate that is sealed or QA\'d.']);
  }
  // The per-round sensor command: --slice only with a scoped test sensor, --fast otherwise.
  const choice = "`awm sensors run --slice` only when every sensor that runs the test suite (usually `test`) is scoped (`closureOnly: true`) or none exists; otherwise `awm sensors run --fast`";
  for (const [file, from, to] of [
    [cycle, '## Full suite frequency', '\n## '],
    [`${sdd}implementer-prompt.md`, '4. **Run sensors', '\n5. '],
    [`${sdd}code-quality-reviewer-prompt.md`, 'When `.awm/sensors.json` exists', '**Code reviewer returns'],
    [`${sdd}SKILL.md`, '1. **In the implementer prompt:**', '\n2. '],
    [`${sdd}SKILL.md`, '2. **At the controller, before marking the task complete:** after the code quality', '\n\n'],
    ['skills/executing-plans/SKILL.md', '5. **Run sensors before marking complete.**', '\n'],
    ['skills/verification-before-completion/SKILL.md', '**Phase gate (RF-5):**', '\n'],
    [qa, '**Full suite (EJE-07):**', '\n\n'],
  ]) pin(file, from, to, [choice]);

  for (const file of [`${sdd}implementer-prompt.md`, `${sdd}spec-reviewer-prompt.md`, `${sdd}code-quality-reviewer-prompt.md`,
    'skills/requesting-code-review/code-reviewer.md', 'skills/post-implementation-qa/deep-review-prompt.md', 'skills/test-driven-development/SKILL.md',
    `${sdd}SKILL.md`, 'skills/executing-plans/SKILL.md', 'skills/dispatching-parallel-agents/SKILL.md']) {
    const text = read(file);
    assert.deepEqual(fullSuiteOrders(text), [], `${file} asks for the full suite`);
    assert.equal(fullSuiteOrders(`${text}\n\nAfter each fix, run the full suite.`).length, 1, `${file}: the detector is live`);
  }
});

test('EJE-07: work with no plan or QA ahead gets one full verification wherever that path ends', () => {
  const rule = 'With no plan or QA ahead, the commit being delivered IS the candidate: before claiming it done or opening a PR, run the full suite once (a CI run of the same commit counts) and, when the repo declares sensors, one no-flag `awm sensors run`.';
  const pointer = 'Whether that sensor run counts as the suite: `../subagent-driven-development/references/review-cycle-v1.md`, Full suite frequency.';
  const proof = 'skills/verification-before-completion/SKILL.md';
  const tdd = 'skills/test-driven-development/SKILL.md';
  const parallel = 'skills/dispatching-parallel-agents/SKILL.md';
  for (const [file, from, to] of [
    [proof, '## Scoping the test gate', '\n## '],
    [proof, '**Phase gate (RF-5):**', '\n'],
    ['skills/systematic-debugging/SKILL.md', '3. **Verify Fix**', '\n4. '],
    [tdd, '### Verify GREEN - Watch It Pass', '\n### '],
    [tdd, '## Verification Checklist', '\n## '],
    [parallel, '### 4. Review and Integrate', '\n## '],
    [parallel, '## Verification', '\n## '],
    ['skills/receiving-code-review/SKILL.md', '## Implementation Order', '\n## '],
    ['skills/requesting-code-review/SKILL.md', '**3. Act on feedback:**', '\n## '],
    [cycle, '## Full suite frequency', '\n## '],
  ]) pin(file, from, to, file === cycle ? [rule] : [`${rule} ${pointer}`]);
  pin(qa, '**Full suite (EJE-07):**', '\n\n', [pointer]);
  // Stated once, in the frequency rule: the suite is not run twice, and a scoped or missing test sensor does not stand in for it.
  pin(cycle, '## Full suite frequency', '\n## ', [
    'A passing no-flag `awm sensors run` on the candidate commit counts as the full suite when its test sensor runs the whole suite (unscoped, no slice scoping applied), so the suite is not run twice; if there is no such sensor, run the suite.',
    'A repo whose `.awm/sensors.json` is absent, `opt-out` or `native-gate` declares no sensors: order no sensor run there; the full suite still applies.',
  ]);
  const states = readdirSync(resolve(root, 'skills'), { recursive: true }).map(String)
    .filter(file => file.endsWith('.md') && read(`skills/${file}`).includes('counts as the full suite'));
  assert.deepEqual(states.map(file => file.replaceAll('\\', '/')), [cycle.slice('skills/'.length)], 'other skills only point to it');
});

test('EJE-07: --fast with no fast sensor is expected wherever skipped is otherwise a stop', () => {
  const expected = 'Exception: under `--fast`, `overall: skipped` with an empty `sensors` list, no `invalidEntries` and no `reason` starting with `quality-cycle-` is expected (no sensor is `fast`): it is not a non-pass, and the declared and affected tests are the gate.';
  for (const [file, from, to] of [
    [cycle, '## Full suite frequency', '\n## '],
    [`${sdd}implementer-prompt.md`, '4. **Run sensors', '\n5. '],
    [`${sdd}code-quality-reviewer-prompt.md`, 'When `.awm/sensors.json` exists', '**Code reviewer returns'],
    [`${sdd}SKILL.md`, 'If the repo has `.awm/sensors.json`, a task is', '\n'],
    [`${sdd}SKILL.md`, '1. **In the implementer prompt:** before', '\n2. '],
    [`${sdd}SKILL.md`, '2. **At the controller, before marking the task complete:** after the code quality', '\n\n'],
    ['skills/executing-plans/SKILL.md', '5. **Run sensors before marking complete.**', '\n'],
    ['skills/verification-before-completion/SKILL.md', '**Phase gate (RF-5):**', '\n'],
    ['skills/verification-before-completion/SKILL.md', '### Non-pass is a stop, not an advisory', 'For a timeout'],
  ]) pin(file, from, to, [expected]);
});

test('EJE-07: no skill orders the full suite, wherever it says it', () => {
  const orders = text => text.split(/\n\s*\n|^#.*$|\n(?=\s*(?:[-*]|\d+\.) )/m)
    .flatMap(block => flat(block).split(/(?<=[.;:])\s+/))
    .filter(sentence => /\brun(?:s|ning)?\b[^.;:]{0,40}\b(?:(?:full|whole|entire)(?:\*\*)? (?:test )?suite|all (?:the )?tests)\b/i.test(sentence))
    .filter(sentence => !/\b(?:do not|never|not|once|waits|only)\b/i.test(sentence));
  const files = readdirSync(resolve(root, 'skills'), { recursive: true }).map(String).filter(file => file.endsWith('.md'));
  assert.ok(files.length > 100, 'every skill document is scanned');
  for (const file of files) assert.deepEqual(orders(read(`skills/${file}`)), [], `${file} orders the full suite`);
  for (const planted of ['- Run full test suite', '3. **Run full suite** - check', 'Then run all tests.']) assert.equal(orders(planted).length, 1, planted);
});

test('EJE-07: a green CI run of the base commit is the worktree baseline', () => {
  pin('skills/using-git-worktrees/SKILL.md', '## Step 4: Verify Clean Baseline', '\n## ', [
    'A green CI run of the base commit is the baseline: report it and do not run tests locally.',
  ]);
});

test('EJE-04: acceptance needs two distinct reviewers, specification first', () => {
  pin(cycle, '## Acceptance order', '\n## ', [
    'The implementer report is never acceptance.',
    'Specification review comes first and code-quality review after it, from two reviewers that are different from each other and from the implementer.',
  ]);
});

test('QA-01: general review owns integration and performance, with measured counts for repeated cost', () => {
  const repeated = 'When more than one slice or caller triggers the same per-element query, call or scan, require a measured count (operations for N elements) before accepting it';
  pin('skills/requesting-code-review/code-reviewer.md', '**Integration, compatibility and performance (your scope):**', '**Requirements:**',
    ['Compatible with existing consumers and stored data?', 'Do the slices or components work together?', repeated]);
  pin(`${sdd}code-quality-reviewer-prompt.md`, '## Integration and repeated cost', '\n## ', [
    'Check compatibility and integration with the declared consumers.',
    'WHEN more than one slice or caller triggers the same per-element query, call or scan, require a measured count (operations for N elements) before accepting it.',
  ]);
  pin(qa, '**General review.**', '\n### ', ['Compatibility, integration across slices and relevant performance belong to the whole-branch general review',
    'A per-element cost repeated by several slices needs a measured count before it is resolved.']);
});

test('QA-03: robustness and security are always reviewed; visual fidelity only with applicable evidence', () => {
  pin(qa, '**Tier (which lenses to run):**', '\n### ', [
    'run only the **Robustness/Security** lens (the floor is never skipped)',
    'dispatch it whenever the diff touches UI AND `.stitch/designs/` artifacts exist for the affected screen(s)',
  ]);
});

test('PEN-03: the review policy keeps three identities and both reviewers', () => {
  pin(`${sdd}SKILL.md`, 'The same implementer fixes findings.', '\n\n', [
    'Use three distinct identities: implementer, fresh specification reviewer, and different fresh code-quality reviewer. No slice advances until both reviewers',
  ]);
});

test('native verdict: reserved dispatches, one terminal line per reviewer, previous formats otherwise', () => {
  assertEnvelopeContract(read);
  pin(cycle, '## Native verdict contract', '\n## ', [
    'Applies only to a run that negotiated a protocol',
    'Otherwise keep the previous formats: no reservation, header or verdict line.',
    '`AWM-DISPATCH/1 <dispatchId>` is the first line of the delegated prompt',
    'A QA track over the whole branch needs `--phase qa --scope branch`',
    'A body with issues and a `clean` block is rejected.',
    '`NEEDS_CONTEXT` keeps its three lines, carries no verdict line and leaves the obligation pending.',
    'presence or a declaration without a verdict satisfies no required review',
    'A delayed transcript is not a reason to redispatch.',
  ]);
  for (const file of [`${sdd}spec-reviewer-prompt.md`, `${sdd}code-quality-reviewer-prompt.md`]) {
    pin(file, '## Native verdict (reserved dispatch only)', '## Evidence Capsule v1', [
      '`NEEDS_CONTEXT` stays three lines without it.', 'Without that header, keep the format above alone.']);
  }
});

test('B8: authorized design cleanup happens in QA before the candidate is frozen', () => {
  const text = read(qa);
  assert.ok(text.indexOf('### Step 5.5: Retire design artifacts') < text.indexOf('### Step 6: Completion gate'), 'cleanup precedes the completion gate');
  pin(qa, '### Step 5.5: Retire design artifacts', '\n### ', [
    'after design fidelity was evaluated and before the final checks and the seal',
    'Get the integration decision',
    'Without permission, keep the pairs.',
    'authorized `completed` screen',
    '`pending` screens, `design-system/` and `.stitch/verification/` stay.',
    'Never delete a file the plan lists as a manifest source (`sources[].path`): the plan becomes invalid.',
    'Keep that screen\'s pair, leave its row unchanged and say so.',
    'renew the affected checks and reviews on the new commit before the completion gate.',
  ]);
});

// Audit of #87 (R87-1..R87-4).
const deep = 'skills/post-implementation-qa/deep-review-prompt.md';
const quality = 'skills/development-process/references/quality-cycle.md';
const verification = 'skills/verification-before-completion/SKILL.md';

test('R87-1: each panel name maps to a CLI role and lens, and parallel obligations never coincide', () => {
  const section = read(deep).split('## Reservation names (quality run only)')[1]?.split('\n## ')[0] ?? '';
  const rows = section.split('\n').filter(line => /^\| [a-z]/.test(line)).map(line => line.split('|').slice(1, -1).map(cell => cell.trim().replaceAll('`', '')));
  assert.deepEqual(rows, [
    ['fidelity', 'fidelity', 'none'],
    ['robustness', 'quality-lens', 'robustness'],
    ['logic', 'quality-lens', 'general'],
    ['tests', 'quality-lens', 'testing'],
    ['design-fidelity', 'design-fidelity', 'design'],
  ]);
  const block = read(cycle).match(/<!-- AWM:DISPATCH-ARGV v1 -->\n```json\n([\s\S]*?)\n```/);
  assert.ok(block, 'typed dispatch argv');
  const argv = JSON.parse(block[1]);
  assert.ok(!argv.implementation.includes('--implementer'), 'the CLI refuses --implementer on the implementation reservation');
  for (const flag of ['--lens', '--round', '--implementer']) assert.ok(argv.review.includes(flag), `review: ${flag}`);
  assert.ok(argv.capsule.includes('--lens'), 'capsule: --lens');
  pin(cycle, '## Native verdict contract', '\n## ', [
    'Applies only to a run that negotiated a protocol',
    'The implementer takes no `--implementer`',
    'Reservation and capsule take the same `--lens`',
    '`ROUND` is 1 for the first review of an obligation (phase, role, lens and scope) and one more for each new review of that same obligation.',
    'two reviewers dispatched in parallel never share all four, and each is a different identity.',
  ]);
});

const fastSuite = 'Exception: when both selectors would launch a full suite, do not run either command. Run the declared and affected tests and the commands of the remaining non-suite `fast` sensors directly, and those passing are the gate.';

test('R87-3: the round gate is chosen by what each command really selects, wherever it is stated', () => {
  for (const [file, from, to] of [
    [cycle, '## Full suite frequency', '\n## '],
    [`${sdd}implementer-prompt.md`, '4. **Run sensors', '\n5. '],
    [`${sdd}code-quality-reviewer-prompt.md`, 'When `.awm/sensors.json` exists', '**Code reviewer returns'],
    [`${sdd}SKILL.md`, '1. **In the implementer prompt:**', '\n2. '],
    [`${sdd}SKILL.md`, '2. **At the controller, before marking the task complete:** after the code quality', '\n\n'],
    ['skills/executing-plans/SKILL.md', '5. **Run sensors before marking complete.**', '\n'],
    [verification, '**Phase gate (RF-5):**', '\n'],
    [qa, '**Full suite (EJE-07):**', '\n\n'],
  ]) {
    pin(file, from, to, [fastSuite]);
    assert.doesNotMatch(read(file), /skips (?:the )?tests?\b/, file);
  }
  for (const file of [`${sdd}SKILL.md`, 'skills/executing-plans/SKILL.md']) {
    pin(file, '## Full suite frequency', '\n## ', ['neither when both selectors would launch a full suite']);
  }
  pin(cycle, '## Full suite frequency', '\n## ', ['declare `closureOnly: true` on that test sensor in `.awm/sensors.json`']);
});

test('R87-3: one full run serves QA entry and the seal while the candidate is unchanged', () => {
  pin(qa, '### Step 2: Gather evidence', '\n### ', [
    'Commit first: this one run serves QA entry, QA completion and the seal while the candidate is unchanged.']);
  pin(quality, '## Review, cleanup and seal', '\n## ', [
    'do not request another; otherwise run `awm sensors run` on that commit.',
    'A changed candidate takes a new run.',
  ]);
});

const limitedPointer = 'A committed `opt-out` or `native-gate` declaration is not a stop: quote its mode and reason and never call it a pass (verification-before-completion, Declared limited close).';

test('R87-4: a declared limited close is a path, not a stop, and nothing else is waived', () => {
  pin(verification, '### Declared limited close', '\n## ', [
    'the committed `.awm/sensors.json` declares `mode: opt-out` or `native-gate` with its `reason`',
    'Order no sensor run there',
    'it is never a pass',
    'no certified Change Record',
    'an invalid or uncommitted declaration',
    'a missing mandatory receipt',
    'an applicable sensor that fails',
    'Registry content closes only under R8',
  ]);
  assert.doesNotMatch(read(verification), /not_certified` also exits 0/);
  for (const [file, from, to] of [
    [`${sdd}implementer-prompt.md`, '4. **Run sensors', '\n5. '],
    [`${sdd}code-quality-reviewer-prompt.md`, 'When `.awm/sensors.json` exists', '**Code reviewer returns'],
    [`${sdd}SKILL.md`, 'If the repo has `.awm/sensors.json`, a task is', '\n'],
    ['skills/executing-plans/SKILL.md', '5. **Run sensors before marking complete.**', '\n'],
  ]) pin(file, from, to, [limitedPointer]);
  // Inside each QA requirement, not beside it: a separate note leaves the requirement still blocking.
  const third = 'or a committed `opt-out` or `native-gate` declaration limits the close (quote its mode and reason, never a pass: verification-before-completion, Declared limited close)';
  pin(qa, '**Full gate (RF-5.3', '\n\n', [`with \`overall: pass\` on the current candidate, or registry-content closure under R8, ${third}.`]);
  pin(qa, '### Step 6: Completion gate', '\n### ', [`is eligible exclusively under the linked R8 policy, ${third}`]);
  pin(qa, '## Iron Law', '\n## ', [`registry-content closure eligibility, ${third}`]);
  pin(verification, '### Declared limited close', '\n## ', [
    'The declaration is the owner\'s decision: never add or change it to get past a gate, and report one that this branch introduced.']);
  pin(cycle, '## Full suite frequency', '\n## ', [
    'Direct commands have no ratchet baseline: a finding is new only when the same command at `slice-start-sha` (in a scratch worktree) does not report it.',
    '`--slice` then skips it and keeps every other selected sensor']);
  pin(quality, '## Review, cleanup and seal', '\n## ', ['With a declared limit (`opt-out` or `native-gate`), run no sensor: seal directly and the approval is `limited`.']);
});

test('R87-2: CI validates the real quality plan from the registry root', () => {
  const command = 'awm plan validate docs/plans/2026-12-23-quality-evidence-skills-plan.md --require-dispatch-mode --json';
  const job = read('.github/workflows/validate.yml').split('\n  portability:\n')[1].split('\n  cli-latest-smoke:')[0];
  const check = candidate => {
    const steps = candidate.split(/\n(?=      - )/);
    const at = steps.findIndex(step => step.split('\n').some(line => line.trim() === `- run: ${command}`));
    assert.ok(at > steps.findIndex(step => step.includes('Install the certified CLI under test')), 'the plan is validated with the installed CLI');
    assert.doesNotMatch(steps[at], /continue-on-error|\n\s+if:/, 'the step cannot be skipped or ignored');
  };
  check(job);
  assert.throws(() => check(job.replace(`- run: ${command}`, `# - run: ${command}`)), /installed CLI/);
  assert.throws(() => check(job.replace(`- run: ${command}`, `- run: ${command}\n        continue-on-error: true`)), /skipped or ignored/);
});

test('optional capture still needs a verdict and never redispatches for missing telemetry', () => {
  const contract = readCycle().split('## Native verdict contract')[1].split('## Failure classification')[0].replace(/\s+/g, ' ');
  const requirements = [
    'a completed native task with no capture channel (`capture: missing` or `native-capture-unavailable`) can use the original result once',
    '`awm cycle verdict --declare <actual-child-id> --run <id> --dispatch <dispatchId>`',
    'Use the same host session. Supply the original review including its terminal line via stdin',
    'Rejection, pending capture, stale results or a conflict still block.',
    'Do not launch another model, request credentials or retry the review',
  ];
  const check = text => {
    for (const clause of requirements) assert.ok(text.includes(clause), 'missing declaration rule: ' + clause);
    assert.match(text, /declared.*never.*accredited/i);
    assert.match(text, /taskName.*task_name/);
    assert.match(text, /missing verdict.*blocks/i);
  };
  check(contract);
  for (const clause of requirements) assert.throws(() => check(contract.replace(clause, '')), /missing declaration rule/);
});
