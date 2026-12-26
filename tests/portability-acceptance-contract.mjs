// The mandatory installed acceptance in `jobs.portability` of validate.yml, isolated from the other jobs.
// Shared by R15 and R16 so that either one turns red when the step stops being a real gate.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const RUN = 'npm run test:compact-cli';
const INSTALLS = ['- name: Install the certified CLI under test', '- name: Prepare the old CLI negative control',
  '- name: Build the prerelease CLI from pinned source (not a certified pair)'];
const SOURCE_PIN = 'AWM_QE_SOURCE_COMMIT: 09c951cff5ebc3b1219a4ad265fd9f7c92fa6fc5';

const live = text => text.split('\n').filter(line => !/^\s*#/.test(line)).join('\n');
function job(workflow, name) {
  const lines = live(workflow).split('\n');
  const start = lines.indexOf(`  ${name}:`);
  assert.ok(start >= 0, `job ${name}`);
  const end = lines.findIndex((line, index) => index > start && /^ {0,2}\S/.test(line));
  return lines.slice(start, end < 0 ? lines.length : end).join('\n');
}

export function assertPortabilityAcceptance(workflow) {
  const [header, ...steps] = job(workflow, 'portability').split(/^ {6}(?=- )/m);
  assert.doesNotMatch(header, /^ {4}(?:if|continue-on-error):/m, 'the portability job is mandatory');
  const runs = steps.filter(step => step.includes(RUN));
  assert.equal(runs.length, 1, 'the installed acceptance runs exactly once in portability');
  const at = steps.indexOf(runs[0]);
  assert.ok(runs[0].split('\n').some(line => line.trim() === RUN), 'the command cannot be chained or forgiven');
  for (const value of ['AWM_R16_INSTALLED_ACCEPTANCE: "1"', 'AWM_QE_ACCEPTANCE: "1"', 'export AWM_R16_OLD_CLI_BIN=']) assert.ok(runs[0].includes(value), value);
  for (const install of INSTALLS) {
    const index = steps.findIndex(step => step.startsWith(install));
    assert.ok(index >= 0 && index < at, `${install} must precede the acceptance`);
    assert.doesNotMatch(steps[index], /^ {8}(?:if|continue-on-error):/m, `${install} cannot be disabled`);
  }
  assert.doesNotMatch(runs[0], /^ {8}(?:if|continue-on-error):|^(?:- )(?:if|continue-on-error):/m, 'the acceptance cannot be disabled or allowed to fail');
  assert.ok(steps.some(step => step.includes(SOURCE_PIN) && step.includes('npm run native:build')), 'the unpublished CLI is built from the pinned source commit');
  assert.doesNotMatch(steps.join(''), /node tests\/r1[56]-[a-z-]+-cli-acceptance\.mjs/, 'R15 and R16 do not run twice in the job');
  const script = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts['test:compact-cli'];
  for (const file of ['r15-compact-slices-cli-acceptance.mjs', 'r16-compact-only-cli-acceptance.mjs', 'quality-cycle-installed-acceptance.mjs']) assert.ok(script.includes(`tests/${file}`), file);
}

export function assertPortabilityNegatives(workflow) {
  const name = '      - name: Installed acceptance of admission, review and seal\n';
  const start = workflow.indexOf(name);
  const end = workflow.indexOf('      - run: node --test tests/r2b-routing-consumer-contract.test.mjs\n');
  assert.ok(start >= 0 && end > start, 'mutation anchors');
  const step = workflow.slice(start, end);
  const without = workflow.slice(0, start) + workflow.slice(end);
  const install = without.indexOf('      - name: Install the certified CLI under test\n');
  const variants = {
    'command only in the advisory smoke job': `${without}          ${RUN}\n`,
    'moved before the CLI install': without.slice(0, install) + step + without.slice(install),
    'allowed to fail': workflow.replace(name, `${name}        continue-on-error: true\n`),
    'disabled': workflow.replace(name, `${name}        if: false\n`),
    'forgiven': workflow.replace(`          ${RUN}\n`, `          ${RUN} || true\n`),
    'commented out': workflow.replace(`          ${RUN}\n`, `          # ${RUN}\n`),
  };
  for (const [variant, text] of Object.entries(variants)) {
    assert.notEqual(text, workflow, `${variant}: the mutation applies`);
    assert.throws(() => assertPortabilityAcceptance(text), assert.AssertionError, variant);
  }
}
