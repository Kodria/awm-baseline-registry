// Review, design cleanup, seal, docs, retro and close through the real `awm cycle`, with this registry's
// installed templates. After the seal nothing empirical may be asked for or launched.
//
// PRERELEASE SOURCE EVIDENCE ONLY. No published CLI ships `cycle`, so the binary is compiled from one
// pinned commit of Kodria/agentic-workflow. This is not a published or certified pair, the registry
// fixture declares `protocols` although the registry itself does not, and no model takes part: the
// workers are synthetic and only return what the installed template asks them to return.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.env.AWM_QE_ACCEPTANCE === '1';
const bin = process.env.AWM_QE_CLI_BIN;
const commit = process.env.AWM_QE_SOURCE_COMMIT;
const pending = !required && !bin && 'PENDING: needs AWM_QE_CLI_BIN and AWM_QE_SOURCE_COMMIT (CLI compiled from source)';

const PLAN = 'docs/plans/feature.md';
const SESSION = 'b1946ac9-2492-4d7e-8f5a-7c9d0e1f2a3b';
const CONVERSATION = '5f0c2a7e-1b7d-4a53-9d0c-2f4b8e6a1c90';
const EXAMPLE = /AWM-VERDICT\/1 \{"dispatchId":"4aea672b-b36a-40fc-9c95-9af44685a201"[^\n`]*\}/;
const TEMPLATES = {
  specification: 'skills/subagent-driven-development/spec-reviewer-prompt.md',
  'code-quality': 'skills/subagent-driven-development/code-quality-reviewer-prompt.md',
  fidelity: 'skills/post-implementation-qa/deep-review-prompt.md',
  'quality-lens': 'skills/post-implementation-qa/deep-review-prompt.md',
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

test('review, cleanup, seal and the phases after it with the installed templates and the prerelease source CLI', { skip: pending, timeout: 600_000 }, () => {
  assert.ok(bin && commit, 'the required job must provide the CLI compiled from the pinned source');
  assert.match(commit, /^[a-f0-9]{40}$/);
  const cli = realpathSync(bin);
  assert.ok(cli.endsWith(path.join('cli', 'dist', 'src', 'index.js')), 'the CLI under test is a source build, not an installed package');
  assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: path.resolve(cli, '../../..'), encoding: 'utf8' }).trim(), commit);
  process.stderr.write(`PRERELEASE source=${commit}; not a published or certified pair\n`);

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

    // The installed registry: this checkout's content. Only the fixture manifest declares the protocol.
    for (const entry of ['skills', 'sensor-packs', 'bundles', 'catalog.json', 'awm-registry.json']) {
      cpSync(path.join(root, entry), path.join(registry, entry), { recursive: true, filter: file => !file.includes('__pycache__') });
    }
    const manifest = JSON.parse(readFileSync(path.join(registry, 'awm-registry.json'), 'utf8'));
    writeFileSync(path.join(registry, 'awm-registry.json'), JSON.stringify({ ...manifest, protocols: ['quality-evidence/v1'] }));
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
    const runId = opened.runId;
    git(repo, 'worktree', 'add', '-q', '-b', 'work', bound);
    ok(repo, ['cycle', 'bind', '--run', runId, '--worktree', bound]);
    ok(bound, ['cycle', 'resume', '--run', runId]);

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

    const launches = () => (existsSync(counter) ? readFileSync(counter, 'utf8').length : 0);
    const requests = () => readFileSync(argvLog, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
    // Positive control: before QA the same entry sees an empirical request and the sensor really runs.
    const admitted = ok(bound, ['plan', 'admit', PLAN, '--provider', 'claude-code', '--cwd', '.', '--require-current', '--verify-sensors', '--json']);
    assert.equal(admitted.state, 'admitted');
    assert.ok(launches() > 0, 'the applicable sensor really runs before QA');
    assert.ok(requests().some(empirical), 'the request is counted at the binary entry');

    // Every command below runs from the starting checkout, without --cwd.
    const reserve = (args, provider = 'claude-code', session = SESSION) =>
      ok(repo, ['cycle', 'reserve', '--run', runId, '--provider', provider, '--session', session, ...args]);
    const accepted = id => ok(repo, ['cycle', 'verdict', '--run', runId, '--dispatch', id]).acceptedAsVerdict;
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

    // Implementer: its header stays first, it emits no verdict.
    const implementation = reserve(['--kind', 'implementation', '--scope', 'S1']);
    const implementer = answer(`${implementation.header}\n${readFileSync(path.join(registry, 'skills/subagent-driven-development/implementer-prompt.md'), 'utf8')}`, 'status: DONE');
    const review = (role, extra = []) => {
      const scope = role === 'fidelity' || role === 'quality-lens' ? ['--scope', 'branch', '--phase', 'qa'] : ['--scope', 'S1', '--phase', 'build'];
      const reserved = reserve([...scope, '--role', role, '--implementer', implementation.dispatchId, '--plan', PLAN]);
      const capsule = awm(repo, ['cycle', 'capsule', '--run', runId, '--role', role, '--dispatch', reserved.dispatchId, '--plan', PLAN,
        ...(scope[1] === 'branch' ? ['--branch'] : ['--slice', 'S1'])]);
      assert.equal(capsule.status, 0, `capsule ${role}: ${capsule.stderr}${capsule.stdout}`.slice(0, 3000));
      return { ...reserved, prompt: `${reserved.header}\n${template(role)}\n${capsule.stdout}` };
    };
    const body = role => (role === 'specification' ? 'verdict: compliant' : role === 'code-quality' ? 'verdict: approved' : '{"findings":[]}');
    const approve = (role, options) => {
      const item = review(role);
      answer(item.prompt, obey(item.prompt, body(role)), options);
      return item.dispatchId;
    };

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
    const codex = reserve(['--scope', 'S1', '--phase', 'build', '--role', 'specification', '--implementer', implementation.dispatchId], 'codex', 'controller-thread');
    negatives.codexWithoutReturn = codex.dispatchId;
    for (const [name, id] of Object.entries(negatives)) assert.equal(accepted(id), false, name);

    // A delayed transcript needs no redispatch; Handback counts; both are specification round results.
    assert.equal(accepted(approve('specification', { transcript: null })), true, 'delayed transcript');
    const handed = review('specification');
    const report = obey(handed.prompt, body('specification'));
    answer(handed.prompt, 'Returned through Handback.', { handback: report });
    assert.equal(accepted(handed.dispatchId), true, 'handback');

    // Cursor IDE: the literal end of the child decides, never the favourable summary.
    const cursor = path.join(home, '.cursor', 'projects', 'repo', 'agent-transcripts', CONVERSATION);
    mkdirSync(path.join(cursor, 'subagents'), { recursive: true });
    writeFileSync(path.join(cursor, `${CONVERSATION}.jsonl`), '');
    const cursorReview = (name, final) => {
      const reserved = reserve(['--scope', 'branch', '--phase', 'qa', '--role', 'quality-lens', '--implementer', implementation.dispatchId, '--plan', PLAN], 'cursor', CONVERSATION);
      const prompt = `${reserved.header}\n${template('quality-lens')}`;
      const child = path.join(cursor, 'subagents', `${name}.jsonl`);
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
    assert.equal(accepted(cursorReview('summary-only', false)), false, 'a summary is not a return');

    const receipts = path.join(bound, '.awm', 'evidence', 'cycles', runId, 'verdicts');
    assert.ok(existsSync(path.join(receipts, `${handed.dispatchId}.json`)), 'the receipt lands in the bound worktree');
    for (const [name, id] of Object.entries(negatives)) {
      const file = path.join(receipts, `${id}.json`);
      if (existsSync(file)) assert.equal(accepted(id), false, name);
    }

    const seal = () => {
      const result = awm(bound, ['cycle', 'seal', '--run', runId, '--plan', PLAN]);
      return JSON.parse(result.stdout);
    };
    /** The installed order: sensors on the commit, QA reviews of that commit, seal. */
    const certify = () => {
      assert.equal(git(bound, 'status', '--porcelain', '--untracked-files=no'), '');
      const run = ok(bound, ['sensors', 'run']);
      assert.equal(run.overall, 'pass');
      approve('fidelity');
      assert.equal(accepted(cursorReview(`final-${agents}`, true)), true);
      return seal();
    };
    const outOfOrder = certify();
    assert.equal(outOfOrder.status, 'rejected');
    assert.ok(outOfOrder.reasons.includes('verdict-order'), JSON.stringify(outOfOrder));
    assert.equal(accepted(approve('code-quality')), true);

    // A round without a result, or with an open finding in any track, never seals.
    const unanswered = review('specification');
    answer(unanswered.prompt, null, { transcript: null });
    const unansweredSeal = seal();
    assert.equal(unansweredSeal.status, 'rejected', 'presence without a result satisfies no review');
    assert.ok(unansweredSeal.reasons.includes('verdict-pending'), JSON.stringify(unansweredSeal));
    approve('specification');
    approve('code-quality');
    for (const [defect, role] of [['integration', 'code-quality'], ['security', 'quality-lens'], ['wrong behaviour required by the plan', 'fidelity']]) {
      const item = review(role);
      answer(item.prompt, obey(item.prompt, `issues:\n- ${defect}`).replace('"clean","findingIds":[]', '"changes-requested","findingIds":["F1"]'));
      assert.equal(accepted(item.dispatchId), true, defect);
      const blocked = seal();
      assert.equal(blocked.status, 'rejected', `${defect}: ${JSON.stringify(blocked)}`);
      approve(role);
      if (role === 'specification') approve('code-quality');
    }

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
    const final = certify();
    assert.equal(final.status, 'sealed', JSON.stringify(final));
    const tracked = git(bound, 'ls-tree', '-r', '--name-only', final.commit, '--', '.stitch/designs').split('\n');
    assert.deepEqual(tracked, ['.stitch/designs/next.html', '.stitch/designs/next.png'], 'completed pair retired before the seal, pending preserved');
    assert.ok(launches() >= 1, 'the applicable sensor really ran before the seal');

    // ---- After the seal: docs, retro, finishing. Sealed from here on.
    git(bound, 'add', '--', PLAN);
    git(bound, 'commit', '-q', '-m', 'docs: qa mark');
    const sealedRequests = requests().length;
    const sealedLaunches = launches();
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
        const result = ok(bound, vector.map(item => ({ PLAN_PATH: PLAN, TARGET: 'claude-code' })[item] ?? item));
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
    const narrative = readFileSync(path.join(bound, record), 'utf8')
      .replace(/^title: .*$/m, 'title: Feature').replace(/^summary_short: .*$/m, 'summary_short: Export the feature.')
      .replace(/^  - step: .*\n    expected: .*$/m, '  - step: import it\n    expected: one')
      .replace(/^risks:\n  - .*$/m, 'risks: []').replace(/^rollback: .*$/m, 'rollback: revert')
      .replace(/<!-- awm:pending -->/g, 'Done.');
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
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});
