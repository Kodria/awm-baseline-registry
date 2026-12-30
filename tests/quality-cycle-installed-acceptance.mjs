// Review, design cleanup, seal, docs, retro and close through the real `awm cycle`, with this registry's
// installed templates. After the seal nothing empirical may be asked for or launched.
//
// Use the published CLI and the actual registry manifest. Synthetic reviewers return
// only what the installed templates request. No model calls are made.
import { readCliCertification } from '../scripts/cli-certification.mjs';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.env.AWM_QE_ACCEPTANCE === '1';
const bin = process.env.AWM_QE_CLI_BIN;
const pending = !required && !bin && 'PENDING: needs the certified npm CLI in AWM_QE_CLI_BIN';

const PLAN = 'docs/plans/feature.md';
const SESSION = 'b1946ac9-2492-4d7e-8f5a-7c9d0e1f2a3b';
const CONVERSATION = '5f0c2a7e-1b7d-4a53-9d0c-2f4b8e6a1c90';
const EXAMPLE = /AWM-VERDICT\/1 \{"dispatchId":"4aea672b-b36a-40fc-9c95-9af44685a201"[^\n`]*\}/;
const DISPATCH_REF = 'skills/subagent-driven-development/references/review-cycle-v1.md';
const QUALITY_REF = 'skills/development-process/references/quality-cycle.md';
const TEMPLATES = {
  specification: 'skills/subagent-driven-development/spec-reviewer-prompt.md',
  'code-quality': 'skills/subagent-driven-development/code-quality-reviewer-prompt.md',
  fidelity: 'skills/post-implementation-qa/deep-review-prompt.md',
  'quality-lens': 'skills/post-implementation-qa/deep-review-prompt.md',
  'design-fidelity': 'skills/post-implementation-qa/deep-review-prompt.md',
};

const planText = () => {
  const manifest = {
    schema: 'compact-slices/v1', planId: 'installed-review', requirements: ['RF-1'],
    sources: [{ id: 'SRC', path: 'src/feature.mjs', locator: 'export const feature', fact: 'the changed module' }],
    commands: [{ id: 'CMD-1', program: 'npm', args: ['test'], covers: ['RF-1'] }],
    slices: [{ id: 'S1', title: 'Feature', requirements: ['RF-1'], dependsOn: [], sectionAnchor: 'slice-s1', sources: ['SRC'],
      redCommands: ['CMD-1'], greenCommands: ['CMD-1'], reviewEvidence: ['specification', 'code-quality'], risk: 'bounded', fallback: ['ambiguous'] }],
    closureCommands: ['CMD-1'],
  };
  return ['# Feature', '', '**Modo de ejecución:** interactivo', '', '<!-- AWM:COMPACT-SLICES:START v1 -->', JSON.stringify(manifest), '<!-- AWM:COMPACT-SLICES:END v1 -->', '',
    '<a id="slice-s1"></a>', '### Slice S1: Feature', '', '#### Surfaces', '', 'File `src/feature.mjs`.', '', '#### Implementation', '', 'RF-1: export the feature.', '',
    '#### Edge cases', '', 'None.', '', '#### Evidence', '', 'CMD-1.', '', '#### Fallback', '', 'Full context when in doubt.', ''].join('\n');
};

/** A request for empirical evidence, whether or not anything ends up launched. */
const empirical = argv => argv.includes('--verify-sensors') || (argv[0] === 'sensors' && ['run', 'hook-fast', 'baseline'].includes(argv[1]))
  || (argv[0] === 'job' && ['start', 'verify'].includes(argv[1]));
const GUIDE = 'docs/guides/feature.md';
const LEARNING = 'docs/learnings.md';

function installedCli() {
  assert.ok(bin, 'the required job must provide the installed CLI');
  const cli = realpathSync(bin);
  const { certified } = readCliCertification(root);
  const run = args => execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 15_000 }).trim();
  assert.equal(process.env.AWM_INSTALLED_CLI_VERSION, certified.version);
  assert.equal(run(['--version']), certified.version);
  assert.equal(JSON.parse(run(['model-policy', 'contract', '--json'])).protocolDigest, certified.protocolDigest);
  return cli;
}

/** An installed registry, a consumer project and one quality run bound to its worktree, in a throwaway home. */
async function fixture(body_) {
  const cli = installedCli();
  const sandbox = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'awm-qe-')));
  try {
    const home = path.join(sandbox, 'home');
    const awmHome = path.join(sandbox, 'awm');
    const claude = path.join(sandbox, 'claude');
    const registry = path.join(awmHome, 'registries', 'baseline');
    const repo = path.join(sandbox, 'repo');
    const bound = path.join(sandbox, 'bound');
    const counter = path.join(sandbox, 'sensor-launches');
    for (const dir of [home, claude, registry, repo]) mkdirSync(dir, { recursive: true });
    const env = { ...process.env, HOME: home, USERPROFILE: home, AWM_HOME: awmHome, CLAUDE_CONFIG_DIR: claude, AWM_NO_UPDATE_CHECK: '1',
      GIT_CONFIG_GLOBAL: path.join(sandbox, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1' };
    for (const name of ['CLAUDE_CODE_SESSION_ID', 'CURSOR_VERSION', 'CURSOR_PROJECT_DIR', 'CLAUDE_PROJECT_DIR', 'AWM_RUN_ID', 'GIT_DIR', 'GIT_WORK_TREE', 'CODEX_HOME']) delete env[name];
    // Every invocation of the CLI under test is logged at its own entry, nested ones included.
    const argvLog = path.join(sandbox, 'argv.log');
    const preload = path.join(sandbox, 'entry-log.cjs');
    writeFileSync(preload, `if (process.argv[1] === ${JSON.stringify(cli)}) require('fs').appendFileSync(${JSON.stringify(argvLog)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);
    env.NODE_OPTIONS = `${env.NODE_OPTIONS ?? ''} --require "${preload.replaceAll('\\', '/')}"`.trim();
    writeFileSync(env.GIT_CONFIG_GLOBAL, '[user]\n\tname = fixture\n\temail = fixture@example.invalid\n[init]\n\tdefaultBranch = main\n');

    const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
    const awm = (cwd, args, input) => spawnSync(process.execPath, [cli, ...args], { cwd, env, input, encoding: 'utf8', timeout: 60_000 });
    const ok = (cwd, args, input) => {
      const result = awm(cwd, args, input);
      assert.equal(result.status, 0, `awm ${args.join(' ')}: ${result.stderr}${result.stdout}`.slice(0, 3000));
      return result.stdout.trim() === '' ? {} : JSON.parse(result.stdout);
    };
    const put = (dir, file, content) => { mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); writeFileSync(path.join(dir, file), content); };

    // The installed registry: this checkout's content.
    for (const entry of ['skills', 'sensor-packs', 'bundles', 'catalog.json', 'awm-registry.json']) {
      cpSync(path.join(root, entry), path.join(registry, entry), { recursive: true, filter: file => !file.includes('__pycache__') });
    }
    const manifest = JSON.parse(readFileSync(path.join(registry, 'awm-registry.json'), 'utf8'));
    assert.ok(manifest.protocols?.includes('quality-evidence/v1'), 'the installed registry must declare quality-evidence/v1');
    git(registry, 'init', '-q');
    git(registry, 'add', '-A');
    git(registry, 'commit', '-q', '-m', 'chore: candidate content');
    writeFileSync(path.join(awmHome, 'registries.json'), JSON.stringify([{ name: 'baseline', remote: 'https://example.invalid/baseline.git' }]));

    // A consumer project: the run opens on the starting checkout and the work happens in its worktree.
    git(repo, 'init', '-q');
    put(repo, 'README.md', 'fixture\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'chore: base');

    // The shared condition of quality-cycle.md, then one run, bound to a worktree.
    assert.equal(awm(repo, ['help', 'cycle']).status, 0);
    const opened = ok(repo, ['cycle', 'open', '--flow', 'development-process']);
    assert.equal(opened.protocol, 'quality-evidence/v1');
    assert.equal(opened.flow.state, 'selected');
    const runId = opened.runId;
    git(repo, 'worktree', 'add', '-q', '-b', 'work', bound);
    ok(repo, ['cycle', 'bind', '--run', runId, '--worktree', bound]);
    ok(bound, ['cycle', 'resume', '--run', runId]);

    // The candidate plumbing and the synthetic workers, with the argv of the INSTALLED contract.
    const launches = () => (existsSync(counter) ? readFileSync(counter, 'utf8').length : 0);
    const requests = () => readFileSync(argvLog, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
    const installed = file => readFileSync(path.join(registry, file), 'utf8').replace(/\r\n/g, '\n');
    const accepted = id => ok(repo, ['cycle', 'verdict', '--run', runId, '--dispatch', id]).acceptedAsVerdict;
    const dispatchArgv = installed(DISPATCH_REF).match(/<!-- AWM:DISPATCH-ARGV v1 -->\n```json\n([\s\S]*?)\n```/);
    /** One typed argv of the installed dispatch contract; a role without a lens drops the pair. */
    const contract = (name, values) => {
      assert.ok(dispatchArgv, 'the installed contract types the dispatch argv');
      const argv = [...JSON.parse(dispatchArgv[1])[name]];
      const lens = argv.indexOf('--lens');
      if (lens >= 0 && !values.LENS) argv.splice(lens, 2);
      return argv.map(item => values[item] ?? item);
    };
    /** Panel name to CLI role and lens, as the installed prompt template maps them. */
    const panel = name => {
      const row = installed(TEMPLATES.fidelity).split('## Reservation names (quality run only)')[1]?.split('\n## ')[0]
        .split('\n').map(line => line.split('|').slice(1, -1).map(cell => cell.trim().replaceAll('`', ''))).find(cells => cells[0] === name);
      assert.ok(row, `the installed template maps the panel name ${name}`);
      return { role: row[1], lens: row[2] === 'none' ? null : row[2] };
    };
    const rounds = new Map();
    let activePlan = PLAN;
    const reserveAs = (name, implementerRef, { provider = 'claude-code', session = SESSION } = {}) => {
      const slice = name === 'specification' || name === 'code-quality';
      const { role, lens } = slice ? { role: name, lens: null } : panel(name);
      const round = (rounds.get(name) ?? 0) + 1;
      rounds.set(name, round);
      const values = { RUN_ID: runId, SCOPE: slice ? 'S1' : 'branch', PHASE: slice ? 'build' : 'qa', ROLE: role, LENS: lens,
        ROUND: String(round), IMPLEMENTER: implementerRef, PLAN_PATH: activePlan };
      const reserved = ok(repo, [...contract('review', values), '--provider', provider, '--session', session]);
      return { ...reserved, role, lens, values, slice };
    };

    const template = role => readFileSync(path.join(registry, TEMPLATES[role]), 'utf8');
    /** The synthetic worker: it returns exactly the line its prompt teaches, with the id of its header. */
    const obey = (prompt, body) => {
      const example = prompt.match(EXAMPLE);
      const id = prompt.match(/^AWM-DISPATCH\/1 (\S+)\n/)?.[1];
      return example && id ? `${body}\n${example[0].replace('4aea672b-b36a-40fc-9c95-9af44685a201', id)}` : body;
    };
    let agents = 0;
    const newAgent = () => `a${String(++agents).padStart(8, '0')}`;
    const childFile = agent => path.join(claude, 'projects', 'p', SESSION, 'subagents', `agent-${agent}.jsonl`);
    const event = (agent, name, extra = {}) => ({ session_id: SESSION, agent_id: agent, agent_type: 'general-purpose', hook_event_name: name,
      cwd: repo, transcript_path: path.join(claude, 'projects', 'p', `${SESSION}.jsonl`), ...extra });
    const hook = (kind, value) => {
      const result = awm(repo, ['model-policy', 'hook-event', '--event', kind], JSON.stringify(value));
      assert.equal(result.status, 0, result.stderr);
    };
    const line = (agent, role, content) => `${JSON.stringify({ type: role, isSidechain: true, agentId: agent, sessionId: SESSION, timestamp: new Date().toISOString(),
      message: role === 'user' ? { role, content } : { id: 'msg_1', role, model: 'claude-sonnet-4-6', content, stop_reason: 'end_turn' } })}\n`;
    /** `transcript`: what the child file already holds at stop time (null: not written yet). */
    const answer = (prompt, message, { agent = newAgent(), transcript = message, handback = null } = {}) => {
      mkdirSync(path.dirname(childFile(agent)), { recursive: true });
      hook('start', event(agent, 'SubagentStart'));
      writeFileSync(childFile(agent), line(agent, 'user', prompt) + (transcript === null ? '' : line(agent, 'assistant', [{ type: 'text', text: transcript }])));
      if (handback !== null) hook('handback', event(agent, 'PostToolUse', { tool_name: 'SubagentHandback', tool_use_id: `toolu_${agent}`, tool_input: { message: handback } }));
      hook('stop', event(agent, 'SubagentStop', { agent_transcript_path: childFile(agent), stop_hook_active: false, last_assistant_message: message }));
      return agent;
    };

    let implementation;
    let implementer;
    /** Implementer: its header stays first, it emits no verdict. */
    const implement = () => {
      implementation = ok(repo, [...contract('implementation', { RUN_ID: runId, SCOPE: 'S1' }), '--provider', 'claude-code', '--session', SESSION]);
      implementer = answer(`${implementation.header}\n${installed('skills/subagent-driven-development/implementer-prompt.md')}`, 'status: DONE');
      return { implementation, implementer };
    };
    const review = name => {
      const reserved = reserveAs(name, implementation.dispatchId);
      const capsule = awm(repo, [...contract('capsule', { ...reserved.values, DISPATCH: reserved.dispatchId }),
        ...(reserved.slice ? ['--slice', 'S1'] : ['--branch']), ...(reserved.role === 'design-fidelity' ? ['--design', '.stitch/designs/next.html'] : [])]);
      assert.equal(capsule.status, 0, `capsule ${name}: ${capsule.stderr}${capsule.stdout}`.slice(0, 3000));
      return { ...reserved, prompt: `${reserved.header}\n${template(reserved.role)}\n${capsule.stdout}` };
    };
    const body = role => (role === 'specification' ? 'verdict: compliant' : role === 'code-quality' ? 'verdict: approved' : '{"findings":[]}');
    const approve = (role, options) => {
      const item = review(role);
      answer(item.prompt, obey(item.prompt, body(role)), options);
      return item.dispatchId;
    };

    const cursor = path.join(home, '.cursor', 'projects', 'repo', 'agent-transcripts', CONVERSATION);
    mkdirSync(path.join(cursor, 'subagents'), { recursive: true });
    writeFileSync(path.join(cursor, `${CONVERSATION}.jsonl`), '');
    const cursorReview = (name, child_, final) => {
      const reserved = reserveAs(name, implementation.dispatchId, { provider: 'cursor', session: CONVERSATION });
      const prompt = `${reserved.header}\n${template(reserved.role)}`;
      const child = path.join(cursor, 'subagents', `${child_}.jsonl`);
      const entry = (role, text) => `${JSON.stringify({ role, message: { content: [{ type: 'text', text }] } })}\n`;
      writeFileSync(child, entry('user', `<user_query>\n${prompt}\n</user_query>`));
      if (final) appendFileSync(child, entry('assistant', obey(prompt, body('quality-lens'))));
      const result = awm(repo, ['hooks', 'cursor-subagent-stop'], JSON.stringify({
        hook_event_name: 'subagentStop', conversation_id: CONVERSATION, task: prompt, status: 'completed', summary: 'Looks good, approved.',
        agent_transcript_path: child, transcript_path: path.join(cursor, `${CONVERSATION}.jsonl`), cursor_version: '2.4.0', workspace_roots: [repo],
      }));
      assert.equal(result.status, 0, result.stderr);
      return reserved.dispatchId;
    };
    const seal = (plan = activePlan) => JSON.parse(awm(bound, ['cycle', 'seal', '--run', runId, '--plan', plan]).stdout);
    /** The installed pre-seal step: a passing receipt of exactly this clean commit is not requested again. */
    const preSeal = () => {
      assert.match(installed(QUALITY_REF), /do not request another; otherwise\s+run `awm sensors run` on that commit/);
      assert.equal(git(bound, 'status', '--porcelain', '--untracked-files=no'), '');
      const receipt = path.join(bound, '.awm', 'sensors', 'runs', `${git(bound, 'rev-parse', 'HEAD')}.json`);
      if (existsSync(receipt) && JSON.parse(readFileSync(receipt, 'utf8')).overall === 'pass') return;
      assert.equal(ok(bound, ['sensors', 'run']).overall, 'pass');
    };

    const admissionFile = path.join(registry, 'skills/writing-plans/references/compact-admission-v1.md');
    /** Runs the typed argv of one transition, taken from the INSTALLED reference, without a shell. */
    const transition = name => {
      const block = readFileSync(admissionFile, 'utf8').match(/<!-- AWM:POST-QA-ADMISSION v1 -->\n```json\n([\s\S]*?)\n```/);
      const vectors = JSON.parse(block[1])[name];
      assert.ok(vectors?.length > 0, `${name}: no typed argv`);
      const seen = requests().length;
      const ran = launches();
      for (const vector of vectors) {
        assert.deepEqual(vector.slice(0, 2), ['plan', 'admit'], 'only the authorized verb');
        const result = ok(bound, vector.map(item => ({ PLAN_PATH: activePlan, TARGET: 'claude-code' })[item] ?? item));
        assert.equal(result.state, 'admitted', name);
      }
      if (requests().slice(seen).some(empirical) || launches() !== ran) throw new Error('unexpected-post-qa-verification');
    };
    const write = (phase, file, content) => {
      const patch = path.join(sandbox, `${phase}.json`);
      const current = path.join(bound, file);
      const priorDigest = existsSync(current) ? `sha256:${createHash('sha256').update(readFileSync(current)).digest('hex')}` : null;
      writeFileSync(patch, JSON.stringify({ path: file, priorDigest, content }));
      return ok(bound, ['cycle', 'apply', '--run', runId, '--phase', phase, '--file', patch]);
    };
    const finish = phase => ok(bound, ['cycle', 'finish', '--run', runId, '--phase', phase]);

    await body_({ cli, admissionFile, transition, write, finish, usePlan: file => { activePlan = file; }, sandbox, home, awmHome, claude, registry, repo, bound, counter, env, git, awm, ok, put, runId, launches, requests, installed, accepted, contract,
      reserveAs, obey, answer, seal, cursorReview, preSeal, review, body, approve, implement });
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
}

test('review, cleanup, seal and the phases after it with the installed templates and the certified npm CLI', { skip: pending, timeout: 600_000 }, () => {
  return fixture(({ admissionFile, transition, write, finish, sandbox, registry, repo, bound, counter, env, git, awm, ok, put, runId, launches, requests, installed, accepted, reserveAs, obey, answer, seal, cursorReview, preSeal, review, body, approve, implement }) => {
    // The write policy is approved before QA: the only two documents the later phases may write.
    const proposal = path.join(sandbox, 'policy.json');
    writeFileSync(proposal, JSON.stringify({ schema: 'awm-workflow/v1', docs: [GUIDE], retro: [LEARNING], technical: [], flows: [] }));
    const digest = awm(bound, ['cycle', 'policy', 'propose', '--file', proposal]).stdout.match(/sha256:[a-f0-9]{64}/)?.[0];
    assert.ok(digest, 'policy digest');
    ok(bound, ['cycle', 'policy', 'accept', '--file', proposal, '--approve', digest]);

    // The candidate: one applicable sensor and two Stitch screens, one completed and one pending.
    put(bound, 'src/feature.mjs', 'export const feature = 1;\n');
    put(bound, PLAN, planText());
    put(bound, 'docs/plans/design.md', '## UI Screens\n\n| Screen | Status |\n|---|---|\n| done | completed |\n| next | pending |\n');
    for (const file of ['done.html', 'done.png', 'next.html', 'next.png']) put(bound, `.stitch/designs/${file}`, `${file}\n`);
    put(bound, '.awm/sensors.json', JSON.stringify({ schemaVersion: 3, mode: 'project-sensors', sensors: { unit: {
      source: 'project', enabled: true, fast: true, formatter: 'exit-code',
      command: { executable: 'node', resolution: 'path', args: ['-e', `require('fs').appendFileSync(${JSON.stringify(counter)}, 'x')`] },
    } } }));
    git(bound, 'add', 'src', 'docs/plans/design.md', PLAN, '.stitch');
    git(bound, 'add', '-f', '.awm/sensors.json');
    git(bound, 'commit', '-q', '-m', 'feat: candidate');

    // Positive control: before QA the same entry sees an empirical request and the sensor really runs.
    const admitted = ok(bound, ['plan', 'admit', PLAN, '--provider', 'claude-code', '--cwd', '.', '--require-current', '--verify-sensors', '--json']);
    assert.equal(admitted.state, 'admitted');
    assert.ok(launches() > 0, 'the applicable sensor really runs before QA');
    assert.ok(requests().some(empirical), 'the request is counted at the binary entry');

    const { implementation, implementer } = implement();

    // Quality is returned before specification: each is accredited, the order is refused at the seal.
    const earlyQuality = approve('code-quality');
    assert.equal(accepted(earlyQuality), true);

    // Only a literal return of the reserved reviewer counts.
    const negatives = {};
    negatives.noReturn = review('specification').dispatchId;
    const silent = review('specification');
    answer(silent.prompt, null, { transcript: null });
    negatives.hookWithoutResult = silent.dispatchId;
    const claim = review('specification');
    answer(claim.prompt, 'verdict: compliant\nAll good, nothing to report.');
    negatives.declarationOnly = claim.dispatchId;
    const foreign = review('specification');
    answer(foreign.prompt, obey(foreign.prompt, body('specification')).replace(foreign.dispatchId, negatives.noReturn));
    negatives.otherDispatch = foreign.dispatchId;
    const own = review('specification');
    answer(own.prompt, obey(own.prompt, body('specification')), { agent: implementer });
    negatives.implementerIdentity = own.dispatchId;
    const torn = review('specification');
    const clean = obey(torn.prompt, body('specification'));
    answer(torn.prompt, clean, { transcript: clean.replace('"clean","findingIds":[]', '"changes-requested","findingIds":["F1"]') });
    negatives.contradictoryFinal = torn.dispatchId;
    const unprompted = review('specification');
    const stripped = unprompted.prompt.replace(EXAMPLE, '');
    assert.notEqual(stripped, unprompted.prompt, 'the installed template must teach the terminal line');
    answer(stripped, obey(stripped, body('specification')));
    negatives.templateWithoutBlock = unprompted.dispatchId;
    const codex = reserveAs('specification', implementation.dispatchId, { provider: 'codex', session: 'controller-thread' });
    negatives.codexWithoutReturn = codex.dispatchId;
    for (const [name, id] of Object.entries(negatives)) assert.equal(accepted(id), false, name);

    // A delayed transcript needs no redispatch; Handback counts; both are specification round results.
    assert.equal(accepted(approve('specification', { transcript: null })), true, 'delayed transcript');
    const handed = review('specification');
    const report = obey(handed.prompt, body('specification'));
    answer(handed.prompt, 'Returned through Handback.', { handback: report });
    assert.equal(accepted(handed.dispatchId), true, 'handback');

    // Cursor IDE: the literal end of the child decides, never the favourable summary.
    assert.equal(accepted(cursorReview('robustness', 'summary-only', false)), false, 'a summary is not a return');

    const receipts = path.join(bound, '.awm', 'evidence', 'cycles', runId, 'verdicts');
    assert.ok(existsSync(path.join(receipts, `${handed.dispatchId}.json`)), 'the receipt lands in the bound worktree');
    for (const [name, id] of Object.entries(negatives)) {
      const file = path.join(receipts, `${id}.json`);
      if (existsSync(file)) assert.equal(accepted(id), false, name);
    }

    // QA entry: the one full run of this candidate. Nothing else is launched up to the seal.
    assert.equal(git(bound, 'status', '--porcelain', '--untracked-files=no'), '');
    assert.equal(ok(bound, ['sensors', 'run']).overall, 'pass');
    const atEntry = launches();
    /** Every QA obligation reserved so far is judged again on the candidate; then the installed order. */
    const lenses = new Set(['fidelity', 'robustness']);
    let finals = 0;
    const certify = () => {
      preSeal();
      for (const name of lenses) if (name !== 'robustness') approve(name);
      assert.equal(accepted(cursorReview('robustness', `final-${++finals}`, true)), true);
      return seal();
    };
    const outOfOrder = certify();
    assert.equal(outOfOrder.status, 'rejected');
    assert.ok(outOfOrder.reasons.includes('verdict-order'), JSON.stringify(outOfOrder));
    assert.equal(accepted(approve('code-quality')), true);

    assert.equal(launches(), atEntry, 'an unchanged candidate is not run again before the seal');

    // A round without a result, or with an open finding in any track, never seals.
    const unanswered = review('specification');
    answer(unanswered.prompt, null, { transcript: null });
    const unansweredSeal = seal();
    assert.equal(unansweredSeal.status, 'rejected', 'presence without a result satisfies no review');
    assert.ok(unansweredSeal.reasons.includes('verdict-pending'), JSON.stringify(unansweredSeal));
    approve('specification');
    approve('code-quality');
    for (const [defect, role] of [['integration', 'code-quality'], ['security', 'robustness'], ['wrong behaviour required by the plan', 'fidelity']]) {
      const item = review(role);
      answer(item.prompt, obey(item.prompt, `issues:\n- ${defect}`).replace('"clean","findingIds":[]', '"changes-requested","findingIds":["F1"]'));
      assert.equal(accepted(item.dispatchId), true, defect);
      const blocked = seal();
      assert.equal(blocked.status, 'rejected', `${defect}: ${JSON.stringify(blocked)}`);
      approve(role);
      if (role === 'specification') approve('code-quality');
    }

    // Two lenses reserved before either answers: a rejection survives the other's clean verdict, in both orders.
    const rejects = (item, id = 'F1') => answer(item.prompt, obey(item.prompt, `issues: ${id}`)
      .replace('"clean","findingIds":[]', `"changes-requested","findingIds":["${id}"]`));
    const clears = item => answer(item.prompt, obey(item.prompt, body(item.role)));
    for (const [first, second] of [['robustness', 'tests'], ['tests', 'robustness']]) {
      for (const rejectedFirst of [true, false]) {
        const [bad, good] = [review(first), review(second)];
        assert.notEqual(bad.lens, good.lens, 'the contract keeps the parallel obligations apart');
        for (const turn of rejectedFirst ? [bad, good] : [good, bad]) (turn === bad ? rejects : clears)(turn);
        assert.ok(accepted(bad.dispatchId) && accepted(good.dispatchId));
        const blocked = seal();
        assert.equal(blocked.status, 'rejected', `${first} rejects, ${second} clean: ${JSON.stringify(blocked)}`);
        assert.ok(blocked.reasons.includes('verdict-blocker'), JSON.stringify(blocked));
        approve(second);
        assert.ok(seal().reasons.includes('verdict-blocker'), 'another lens does not resolve it');
        approve(first); // the later review of the same obligation, one round on
      }
    }
    // A lens that never returns is not covered by the one that did.
    const silentLens = review('logic');
    clears(review('tests'));
    const missing = seal();
    assert.equal(missing.status, 'rejected', JSON.stringify(missing));
    assert.ok(missing.reasons.includes('verdict-pending'), `${silentLens.dispatchId}: ${JSON.stringify(missing)}`);
    approve('logic');
    for (const name of ['tests', 'logic', 'design-fidelity']) lenses.add(name);
    approve('design-fidelity');

    // Late cleanup (the retired finishing order): sealed with the completed pair, deleted afterwards.
    const sealed = seal();
    assert.equal(sealed.status, 'sealed', JSON.stringify(sealed));
    assert.equal(sealed.level, 'certified');
    git(bound, 'add', '--', PLAN);
    git(bound, 'commit', '-q', '-m', 'docs: qa mark');
    git(bound, 'rm', '-q', '.stitch/designs/done.html', '.stitch/designs/done.png');
    git(bound, 'commit', '-q', '-m', 'chore: retire Stitch design artifacts');
    const late = awm(bound, ['cycle', 'finish', '--run', runId, '--phase', 'close']);
    assert.notEqual(late.status, 0, 'a late deletion must be detected');
    const divergence = JSON.parse(late.stdout);
    assert.equal(divergence.status, 'rejected');
    assert.ok(divergence.details.some(item => item.paths.some(file => file.startsWith('.stitch/designs/done.'))), late.stdout);

    // Installed order: the cleanup is part of the candidate, so checks and reviews are renewed on it.
    ok(bound, ['cycle', 'reopen', '--run', runId]);
    git(bound, 'add', '-u');
    if (git(bound, 'status', '--porcelain', '--untracked-files=no') !== '') git(bound, 'commit', '-q', '-m', 'chore: return to QA');
    approve('specification');
    approve('code-quality');
    const beforeFinal = launches();
    const final = certify();
    assert.equal(final.status, 'sealed', JSON.stringify(final));
    const tracked = git(bound, 'ls-tree', '-r', '--name-only', final.commit, '--', '.stitch/designs').split('\n');
    assert.deepEqual(tracked, ['.stitch/designs/next.html', '.stitch/designs/next.png'], 'completed pair retired before the seal, pending preserved');
    assert.equal(launches(), beforeFinal + 1, 'the changed candidate takes exactly one new run');

    // ---- After the seal: docs, retro, finishing. Sealed from here on.
    git(bound, 'add', '--', PLAN);
    git(bound, 'commit', '-q', '-m', 'docs: qa mark');
    const sealedRequests = requests().length;
    const sealedLaunches = launches();
    const rejectedDocs = () => {
      const result = awm(bound, ['cycle', 'finish', '--run', runId, '--phase', 'docs']);
      assert.notEqual(result.status, 0, result.stdout);
      return JSON.parse(result.stdout).reasons;
    };

    // A commit the policy does not grant is a technical change, and reverting it does not clear it.
    const sealedHead = git(bound, 'rev-parse', 'HEAD');
    put(bound, 'README.md', 'not granted\n');
    git(bound, 'commit', '-q', '-am', 'docs: not granted');
    assert.ok(rejectedDocs().includes('technical-change'));
    git(bound, 'revert', '--no-edit', 'HEAD');
    assert.ok(rejectedDocs().includes('technical-change'), 'the delivery check reads every commit');
    git(bound, 'reset', '-q', '--hard', sealedHead);

    transition('docs');
    write('docs', GUIDE, '# Feature\n\nExports `feature`.\n');
    finish('docs');
    git(bound, 'add', '--', PLAN, GUIDE);
    git(bound, 'commit', '-q', '-m', 'docs: feature guide');

    transition('retro');
    ok(bound, ['ledger', 'add', '--phase', 'qa', '--source-skill', 'post-implementation-qa', '--polarity', 'finding', '--class', 'proceso',
      '--signature', 'fixture:finding', '--severity', 'minor', '--desc', 'fixture finding']);
    write('retro', LEARNING, '# Learnings\n\nA prose rule.\n');
    finish('retro');
    const ledger = awm(bound, ['ledger', 'list']);
    assert.equal(ledger.stdout.trim(), '[]', 'the CLI archived the ledger');
    git(bound, 'add', '--', PLAN, LEARNING);
    git(bound, 'commit', '-q', '-m', 'harness-retro: learning');
    assert.match(readFileSync(path.join(bound, PLAN), 'utf8'), /awm-docs-complete[\s\S]*awm-retro-complete/);

    transition('close');
    finish('close');
    git(bound, 'add', '-f', '--', `docs/awm/audit/${runId}.jsonl`);
    git(bound, 'commit', '-q', '-m', 'chore: run record');
    assert.equal(awm(bound, ['change', 'new', 'feature']).status, 0);
    const record = git(bound, 'status', '--porcelain', '--untracked-files=all', '--', 'docs/changes').split(' ').pop();
    const narrative = completeRecord(bound, record);
    write('record', record, narrative);
    git(bound, 'add', '--', record);
    git(bound, 'commit', '-q', '-m', 'docs(changes): add change record feature');
    const validated = awm(bound, ['change', 'validate', '--strict']);
    assert.equal(validated.status, 0, validated.stdout + validated.stderr);
    finish('close');

    // Nothing empirical was asked for or launched, and nothing outside the granted documents was created.
    const after = requests().slice(sealedRequests);
    assert.equal(after.filter(argv => argv[0] === 'plan' && argv[1] === 'admit').length, 3, 'all three transitions ran');
    assert.deepEqual(after.filter(empirical), [], 'empirical requests after QA');
    assert.equal(launches(), sealedLaunches, 'sensor and test processes after QA');
    assert.deepEqual(git(bound, 'diff', '--name-only', final.commit, 'HEAD').split('\n').sort(),
      [PLAN, GUIDE, LEARNING, record, `docs/awm/audit/${runId}.jsonl`].sort(), 'no rule, config or test file is created');

    // Failing stimulus: the retro to close transition asks for sensors again.
    const original = readFileSync(admissionFile, 'utf8');
    const mutated = original.replace(/("close": \[\["plan".*?)"--json"\]\]/, '$1"--verify-sensors", "--json"]]');
    assert.notEqual(mutated, original, 'the mutation must apply');
    writeFileSync(admissionFile, mutated);
    assert.throws(() => transition('close'), { message: 'unexpected-post-qa-verification' });
    writeFileSync(admissionFile, original);
    transition('close');
  });
});

/** A candidate with a plan and a versioned sensor manifest, reviewed by both QA tracks; no write policy. */
function reviewedCandidate({ bound, git, put, implement, approve }, manifest) {
  put(bound, 'src/feature.mjs', 'export const feature = 1;\n');
  put(bound, PLAN, planText());
  put(bound, '.awm/sensors.json', JSON.stringify(manifest));
  git(bound, 'add', 'src', PLAN);
  git(bound, 'add', '-f', '.awm/sensors.json');
  git(bound, 'commit', '-q', '-m', 'feat: candidate');
  implement();
  for (const name of ['specification', 'code-quality', 'fidelity', 'robustness']) approve(name);
}

for (const mode of ['opt-out', 'native-gate']) {
  test(`a declared ${mode} closes limited and not_certified, without a write policy`, { skip: pending, timeout: 600_000 }, () => {
    return fixture(api => {
      const { bound, git, awm, ok, runId, installed, seal } = api;
      assert.match(installed('skills/verification-before-completion/SKILL.md'), /### Declared limited close \(`opt-out` \/ `native-gate`\)/);
      reviewedCandidate(api, { schemaVersion: 3, mode, reason: 'the project has no AWM sensors' });
      const admitted = ok(bound, ['plan', 'admit', PLAN, '--provider', 'claude-code', '--cwd', '.', '--require-current', '--verify-sensors', '--json']);
      assert.equal(admitted.state, 'admitted');
      assert.match(JSON.stringify(admitted), /declared-limited/);
      const run = awm(bound, ['sensors', 'run']);
      assert.equal(run.status, 1, 'a declared limit is not a pass, not even by exit code');
      assert.equal(JSON.parse(run.stdout).overall, 'not_certified');
      const sealed = seal();
      assert.equal(sealed.status, 'sealed', JSON.stringify(sealed));
      assert.equal(sealed.level, 'limited');
      git(bound, 'add', '--', PLAN);
      git(bound, 'commit', '-q', '-m', 'docs: qa mark');
      for (const phase of ['docs', 'retro']) {
        ok(bound, ['cycle', 'finish', '--run', runId, '--phase', phase]);
        git(bound, 'add', '--', PLAN);
        git(bound, 'commit', '-q', '-m', `chore: ${phase} mark`);
      }
      const closed = ok(bound, ['cycle', 'finish', '--run', runId, '--phase', 'close']);
      assert.match(JSON.stringify(closed), /limited/);
      assert.match(JSON.stringify(closed), /not_certified/);
    });
  });
}

test('mandatory sensors keep blocking: no receipt, a failing sensor and an invalid manifest never seal', { skip: pending, timeout: 600_000 }, () => {
  return fixture(api => {
    const { bound, git, awm, put, approve, seal } = api;
    reviewedCandidate(api, { schemaVersion: 3, mode: 'project-sensors', sensors: { unit: {
      source: 'project', enabled: true, fast: true, formatter: 'exit-code',
      command: { executable: 'node', resolution: 'path', args: ['-e', 'process.exit(1)'] },
    } } });
    const rejected = reason => {
      const result = seal();
      assert.equal(result.status, 'rejected', JSON.stringify(result));
      assert.ok(result.reasons.includes(reason), `${reason}: ${JSON.stringify(result)}`);
    };
    rejected('sensors-receipt-missing');
    const run = awm(bound, ['sensors', 'run']);
    assert.equal(JSON.parse(run.stdout).overall, 'fail');
    rejected('sensors-receipt-failed');
    put(bound, '.awm/sensors.json', '{"schemaVersion":3,"mode":"opt-out"}');
    git(bound, 'commit', '-q', '-am', 'chore: declaration without a reason');
    approve('fidelity');
    approve('robustness');
    rejected('sensors-mode-invalid');
  });
});

test('the round gate launches no unscoped suite, whether the test sensor is fast or not', { skip: pending, timeout: 600_000 }, () => {
  assert.match(readFileSync(path.join(root, DISPATCH_REF), 'utf8'), /when both selectors would launch a full suite, do not run either command/);
  const cli = installedCli();
  const sandbox = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'awm-round-')));
  try {
    const counter = path.join(sandbox, 'launches');
    const env = { ...process.env, HOME: sandbox, USERPROFILE: sandbox, AWM_HOME: path.join(sandbox, 'awm'), AWM_NO_UPDATE_CHECK: '1' };
    const mark = letter => ({ executable: 'node', resolution: 'path', args: ['-e', `require('fs').appendFileSync(${JSON.stringify(counter)}, '${letter}')`] });
    const sensor = (letter, extra) => ({ source: 'project', enabled: true, formatter: 'exit-code', command: mark(letter), ...extra });
    const launched = (project, action) => {
      rmSync(counter, { force: true });
      action(project);
      return existsSync(counter) ? [...readFileSync(counter, 'utf8')].sort().join('') : '';
    };
    const sensors = (...flags) => project => {
      const result = spawnSync(process.execPath, [cli, 'sensors', 'run', ...flags], { cwd: project, env, encoding: 'utf8', timeout: 60_000 });
      assert.equal(JSON.parse(result.stdout).overall, 'pass', result.stdout + result.stderr);
    };
    for (const [name, extra] of [['slow', { fast: false }], ['mixed', { fast: false }], ['fast', { fast: true }], ['scoped', { fast: true, closureOnly: true }]]) {
      const project = path.join(sandbox, name);
      mkdirSync(path.join(project, '.awm'), { recursive: true });
      const declared = { test: sensor('T', extra), lint: sensor('L', { fast: true }) };
      // --slice selects the slow suite and --fast selects the other suite despite closureOnly.
      if (name === 'mixed') declared.integration = sensor('I', { fast: true, closureOnly: true });
      writeFileSync(path.join(project, '.awm', 'sensors.json'), JSON.stringify({ schemaVersion: 3, mode: 'project-sensors', sensors: declared }));
      execFileSync('git', ['init', '-q'], { cwd: project, env });
      // The rule of review-cycle-v1: by what each command would really select.
      const suites = [declared.test, declared.integration].filter(Boolean);
      const gate = suites.every(item => item.closureOnly) ? sensors('--slice') : suites.some(item => item.fast) ? cwd => {
        const { command } = declared.lint;
        assert.equal(spawnSync(process.execPath, command.args, { cwd, env }).status, 0);
      } : sensors('--fast');
      assert.equal(launched(project, gate), 'L', `${name}: the other checks run, the suite does not`);
      if (name === 'fast') {
        for (const flag of ['--fast', '--slice']) assert.equal(launched(project, sensors(flag)), 'LT', `${flag} would run the whole suite`);
      }
      if (name === 'mixed') {
        assert.equal(launched(project, sensors('--fast')), 'IL');
        assert.equal(launched(project, sensors('--slice')), 'LT');
      }
      assert.equal(launched(project, sensors()), name === 'mixed' ? 'ILT' : 'LT', `${name}: closure still runs everything`);
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

test('the real quality plan validates, and pointing its Stitch source back at finishing does not', { skip: pending, timeout: 600_000 }, () => {
  const cli = installedCli();
  const plan = 'docs/plans/2026-12-23-quality-evidence-skills-plan.md';
  const sandbox = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'awm-plan-')));
  try {
    const env = { ...process.env, HOME: sandbox, USERPROFILE: sandbox, AWM_HOME: path.join(sandbox, 'awm'), AWM_NO_UPDATE_CHECK: '1' };
    const validate = cwd => JSON.parse(spawnSync(process.execPath, [cli, 'plan', 'validate', plan, '--require-dispatch-mode', '--json'], { cwd, env, encoding: 'utf8', timeout: 60_000 }).stdout);
    assert.equal(validate(root).state, 'valid');
    const copy = path.join(sandbox, 'copy');
    for (const entry of ['docs', 'skills', 'hooks', 'tests', '.github']) cpSync(path.join(root, entry), path.join(copy, entry), { recursive: true });
    execFileSync('git', ['init', '-q'], { cwd: copy, env });
    assert.equal(validate(copy).state, 'valid', 'positive control of the copy');
    const text = readFileSync(path.join(copy, plan), 'utf8');
    const old = text.replace('"id":"SRC-STITCH","path":"skills/post-implementation-qa/SKILL.md"', '"id":"SRC-STITCH","path":"skills/finishing-a-development-branch/SKILL.md"');
    assert.notEqual(old, text, 'the mutation must apply');
    writeFileSync(path.join(copy, plan), old);
    assert.equal(validate(copy).diagnostics?.[0]?.code, 'PLAN_SOURCE_LOCATOR');
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

function completeRecord(bound, record) {
  return readFileSync(path.join(bound, record), 'utf8')
    .replace(/^title: .*$/m, 'title: Feature').replace(/^summary_short: .*$/m, 'summary_short: Export the feature.')
    .replace(/^  - step: .*\n    expected: .*$/m, '  - step: import it\n    expected: one')
    .replace(/^risks:\n  - .*$/m, 'risks: []').replace(/^rollback: .*$/m, 'rollback: revert')
    .replace(/<!-- awm:pending -->/g, 'Done.');
}

function countedProject({ bound, counter, git, put, sandbox }, supervised = false) {
  const phase = path.join(sandbox, 'phase');
  const program = `const fs = require('fs'); const phase = fs.readFileSync(${JSON.stringify(phase)}, 'utf8');
    fs.appendFileSync(${JSON.stringify(counter)}, phase + '\\n');
    if (phase === 'supervisor') process.exit(1);`;
  put(bound, 'src/feature.mjs', 'export const feature = 1;\n');
  put(bound, '.awm/sensors.json', JSON.stringify({ schemaVersion: 3, mode: 'project-sensors', sensors: { unit: {
    source: 'project', enabled: true, fast: true, formatter: 'exit-code',
    command: { executable: 'node', resolution: 'path', args: ['test.cjs'] },
  } } }));
  put(bound, 'package.json', JSON.stringify({ name: 'fixture', scripts: { test: 'node test.cjs' } }));
  put(bound, 'test.cjs', program);
  if (supervised) put(bound, PLAN, planText().replace('interactivo', 'desatendido'));
  git(bound, 'add', '-f', 'src', '.awm/sensors.json', 'package.json', 'test.cjs', ...(supervised ? [PLAN] : []));
  git(bound, 'commit', '-q', '-m', 'feat: candidate');
  return {
    enter: name => writeFileSync(phase, name),
    processes: () => existsSync(counter) ? readFileSync(counter, 'utf8').trim().split('\n') : [],
  };
}

test('previous CLI still runs without a plan and validates a local plan', { skip: pending, timeout: 90_000 }, () =>
  fixture(api => {
    const { bound, env, put } = api;
    const old = realpathSync(process.env.AWM_R16_OLD_CLI_BIN);
    const legacy = args => spawnSync(process.execPath, [old, ...args], { cwd: bound, env, encoding: 'utf8', timeout: 30_000 });
    assert.equal(existsSync(path.join(bound, PLAN)), false);
    put(bound, '.awm/sensors.json', JSON.stringify({ schemaVersion: 3, mode: 'opt-out', reason: 'no project sensors' }));
    const check = legacy(['sensors', 'run']);
    assert.equal(check.status, 1, check.stdout + check.stderr);
    assert.deepEqual(JSON.parse(check.stdout).mode, 'opt-out');
    assert.equal(JSON.parse(check.stdout).overall, 'not_certified');
    put(bound, 'src/feature.mjs', 'export const feature = 1;\n');
    put(bound, PLAN, planText());
    const local = legacy(['plan', 'validate', PLAN, '--json']);
    assert.equal(local.status, 0, local.stdout + local.stderr);
    assert.equal(JSON.parse(local.stdout).state, 'valid');
  }));

test('external plan: actual preview, independent sessions, one admission and one QA run, portable record', { skip: pending, timeout: 180_000 }, () =>
  fixture(api => {
    const { transition, write, finish, sandbox, bound, env, git, awm, ok, runId, usePlan, implement, approve, requests, seal } = api;
    const { enter, processes } = countedProject(api);
    const design = { path: 'docs/plans/private-design.md', text: '## Contract\nExport the feature.\n' };
    const plan = planText().replace('src/feature.mjs', design.path).replace('export const feature', '## Contract');
    const input = JSON.stringify({ plan, documents: [design] });
    const preview = ['cycle', 'import-plan', '--preview'];
    const old = realpathSync(process.env.AWM_R16_OLD_CLI_BIN);
    const legacy = args => spawnSync(process.execPath, [old, ...args], { cwd: bound, env, input, encoding: 'utf8', timeout: 15_000 });
    assert.equal(legacy(['cycle', 'import-plan', '--help']).status, 0);
    function approved(result) {
      assert.equal(result.status, 0, result.stdout + result.stderr);
      const value = JSON.parse(result.stdout);
      assert.match(value.bundleDigest, /^[0-9a-f]{64}$/);
      assert.deepEqual(value.documents, [{ path: design.path, digest: createHash('sha256').update(design.text).digest('hex') }]);
      return value;
    }
    const rejected = legacy(preview);
    assert.ifError(rejected.error);
    assert.throws(() => approved(rejected));
    const approval = approved(awm(bound, preview, input));
    const { bundleDigest } = approval;
    const imported = ok(bound, ['cycle', 'import-plan', '--run', runId, '--ref', 'feature', '--digest', bundleDigest], input);
    const { planPath } = imported;
    assert.deepEqual(imported, { ...approval, runId, planPath, alias: 'feature' });
    usePlan(planPath);
    const resume = next => {
      const status = ok(bound, ['cycle', 'resume', '--run', runId, '--status-only']);
      for (const [key, value] of Object.entries({ next, runId, planKind: 'external', planPath, bundleDigest })) assert.equal(status[key], value, key);
      assert.equal(readFileSync(path.join(bound, planPath), 'utf8'), plan);
      assert.equal(existsSync(path.join(bound, PLAN)), false);
      assert.equal(existsSync(path.join(bound, design.path)), false);
    };
    const admit = (...flags) => {
      const result = ok(bound, ['plan', 'admit', planPath, '--provider', 'claude-code', '--cwd', '.', '--require-current', ...flags, '--json']);
      assert.equal(result.state, 'admitted');
    };
    resume('execution');
    enter('admission');
    admit('--verify-sensors');
    enter('dispatch');
    admit();
    implement();
    approve('specification');
    approve('code-quality');
    resume('qa');
    admit();
    assert.deepEqual(processes(), ['admission']);
    enter('qa');
    assert.equal(ok(bound, ['sensors', 'run']).overall, 'pass');
    const seen = requests().length;
    enter('review');
    approve('fidelity');
    approve('robustness');
    const sealed = seal();
    assert.equal(sealed.status, 'sealed', JSON.stringify(sealed));
    for (const phase of ['docs', 'retro', 'close']) {
      enter(phase);
      resume(phase);
      transition(phase);
      finish(phase);
    }
    resume('done'); // Closed before the audit and record commits. Delivery still has to finish.
    const audit = `docs/awm/audit/${runId}.jsonl`;
    git(bound, 'add', '-f', audit);
    git(bound, 'commit', '-q', '-m', 'chore: run record');
    const issue = 'https://example.com/issues/1';
    const created = awm(bound, ['change', 'new', 'feature', '--base', 'main', '--issue', issue]);
    assert.equal(created.status, 0, created.stdout + created.stderr);
    const record = git(bound, 'status', '--porcelain', '--untracked-files=all', '--', 'docs/changes').split(' ').pop();
    const content = completeRecord(bound, record);
    assert.ok(content.includes(issue));
    assert.ok(!content.includes(planPath) && !content.includes(design.path));
    write('record', record, content);
    git(bound, 'add', record);
    git(bound, 'commit', '-q', '-m', 'docs(changes): add change record feature');
    ok(bound, ['change', 'validate', '--strict', '--json']);
    finish('close');
    resume('done');
    assert.deepEqual(git(bound, 'diff', '--name-only', sealed.commit, 'HEAD').split('\n').sort(), [audit, record].sort());
    const clone = path.join(sandbox, 'clone');
    git(bound, 'clone', '-q', '--no-local', bound, clone);
    git(clone, 'branch', 'main', 'origin/main');
    assert.equal(ok(clone, ['change', 'validate', '--base', 'main', '--json']).state, 'valid');
    const strict = awm(clone, ['change', 'validate', '--base', 'main', '--strict', '--json']);
    assert.equal(strict.status, 2, strict.stdout);
    assert.deepEqual(JSON.parse(strict.stdout).records.flatMap(item => item.diagnostics.map(d => d.code)), ['receipt-missing']);
    const receipt = `.awm/sensors/runs/${sealed.commit}.json`;
    assert.equal(existsSync(path.join(clone, receipt)), false);
    api.put(clone, receipt, readFileSync(path.join(bound, receipt)));
    assert.equal(ok(clone, ['change', 'validate', '--base', 'main', '--strict', '--json']).state, 'valid');
    assert.deepEqual(requests().slice(seen).filter(empirical), []);
    assert.deepEqual(processes(), ['admission', 'qa']);
  }));

test('journal supervision: count the additional pre-launch admission separately', { skip: pending, timeout: 120_000 }, () =>
  fixture(async api => {
    const { bound, cli, env, awm, ok, sandbox, put } = api;
    const { enter, processes } = countedProject(api, true);
    // CLI test switch, scoped to this throwaway home. Operators keep the default suspension.
    env.AWM_ALLOW_DURABLE_CUSTODY = '1';
    enter('bootstrap');
    const init = awm(bound, ['watch', '--init', '--plan', PLAN]);
    assert.equal(init.status, 0, init.stdout + init.stderr);
    const flags = ['--provider', 'claude-code', '--controller-autonomy', 'approval-free'];
    enter('handoff');
    const admitted = ok(bound, ['plan', 'admit', PLAN, '--cwd', '.', ...flags, '--require-current', '--verify-sensors', '--json']);
    assert.equal(admitted.state, 'admitted');
    assert.equal(admitted.journal, 'current');
    assert.deepEqual(processes(), ['handoff']);
    // Deliberately fail only the supervisor check, before any provider could launch.
    enter('supervisor');
    const stub = path.join(sandbox, 'stub');
    put(stub, 'claude', '#!/bin/sh\nexit 1\n');
    chmodSync(path.join(stub, 'claude'), 0o755);
    put(stub, 'claude.cmd', '@exit /b 1\r\n');
    const watch = spawn(process.execPath, [cli, 'watch', ...flags], {
      cwd: bound, env: { ...env, PATH: stub + path.delimiter + env.PATH }, timeout: 60_000,
    });
    const stopped = once(watch, 'close');
    let log = '';
    watch.stderr.on('data', chunk => { log += chunk; });
    try {
      const until = Date.now() + 40_000;
      while (watch.exitCode === null && processes().length < 2 && Date.now() < until) await delay(100);
      assert.deepEqual(processes(), ['handoff', 'supervisor'], log);
    } finally {
      watch.kill();
      await stopped;
    }
    const status = ok(bound, ['watch', 'journal-status']);
    assert.equal(status.cycleState, 'BLOCKED');
    assert.equal(status.latestGeneration, undefined);
    assert.deepEqual(processes(), ['handoff', 'supervisor']);
  }));
