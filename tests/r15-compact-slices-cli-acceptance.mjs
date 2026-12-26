import { requireCompatibleRuntime } from './compatible-cli-runtime.mjs';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = path.join(root, 'tests/fixtures/compact-slices-v1/valid-plan.md');
const awm = process.env.AWM_R4A_BIN || 'awm';

function validate(planPath) {
  return spawnSync(awm, ['plan', 'validate', planPath, '--cwd', root, '--json'], { cwd: root, encoding: 'utf8' });
}

function assertBoundedFailure(result) {
  assert.notEqual(result.status, 0, 'invalid compact plan must fail');
  assert.ok((result.stdout + result.stderr).length < 10_000, 'invalid compact-plan result must remain bounded');
}

test('published R4a CLI accepts the portable compact fixture and rejects partial/future manifests', () => {
  requireCompatibleRuntime(awm, root);
  const valid = validate(fixture);
  assert.equal(valid.status, 0, valid.stdout + valid.stderr);
  const report = JSON.parse(valid.stdout);
  assert.deepEqual(
    { state: report.state, schema: report.schema, requirements: report.requirements, sources: report.sources, commands: report.commands, slices: report.slices, completeOwnership: report.completeOwnership },
    { state: 'valid', schema: 'compact-slices/v1', requirements: 14, sources: 12, commands: 14, slices: 3, completeOwnership: true },
  );

  const sandbox = mkdtempSync(path.join(os.tmpdir(), 'awm-r15-'));
  try {
    const source = readFileSync(fixture, 'utf8');
    const partial = path.join(sandbox, 'partial.md');
    const future = path.join(sandbox, 'future.md');
    writeFileSync(partial, source.replace('"reviewEvidence":["specification","code-quality"]', '"reviewEvidence":["specification"]'));
    writeFileSync(future, source.replace('"schema": "compact-slices/v1"', '"schema": "compact-slices/v2"'));
    assertBoundedFailure(validate(partial));
    assertBoundedFailure(validate(future));
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

// The authoring lines are written whatever CLI is installed, so the installed one must accept them.
test('the installed CLI accepts the authoring examples in both compact schemas', () => {
  requireCompatibleRuntime(awm, root);
  // A plan must sit inside the validated directory, so the declared sources travel with the copies.
  const sandbox = mkdtempSync(path.join(os.tmpdir(), 'awm-r15-authoring-'));
  try {
    mkdirSync(path.join(sandbox, 'scripts'));
    for (const source of ['scripts/semver.mjs', 'cli-certification.json']) copyFileSync(path.join(root, source), path.join(sandbox, source));
    for (const [name, profile] of [['private-transformation', 'mechanical'], ['shared-contract', 'judgment']]) {
      const historical = readFileSync(path.join(root, `tests/fixtures/authoring-v1/${name}.md`), 'utf8');
      const routed = historical
        .replace('COMPACT-SLICES:START v1', 'COMPACT-SLICES:START v2').replace('COMPACT-SLICES:END v1', 'COMPACT-SLICES:END v2')
        .replace('compact-slices/v1', 'compact-slices/v2').replace('proveedor-nativo', 'awm-routed')
        .replace('"risk":', `"implementerProfile":"${profile}","risk":`);
      for (const [text, schema] of [[historical, 'compact-slices/v1'], [routed, 'compact-slices/v2']]) {
        writeFileSync(path.join(sandbox, 'plan.md'), text);
        const result = spawnSync(awm, ['plan', 'validate', 'plan.md', '--cwd', sandbox, '--require-dispatch-mode', '--json'], { cwd: sandbox, encoding: 'utf8' });
        assert.equal(result.status, 0, result.stdout + result.stderr);
        const report = JSON.parse(result.stdout);
        assert.deepEqual([report.state, report.schema], ['valid', schema]);
      }
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});
