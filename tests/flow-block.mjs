// Reads the `AWM:FLOW v1` block and its routing table from a SKILL.md, for the contracts.
// The CLI owns the grammar and the decision (cli/src/core/process/flow-index.ts); this only
// checks that instructions and index say the same thing.
import assert from 'node:assert/strict';

export function flowBlock(text) {
  const blocks = [...text.matchAll(/^<!-- AWM:FLOW v1 -->\n```json\n([\s\S]*?)\n```\n<!-- \/AWM:FLOW -->$/gm)];
  assert.equal(blocks.length, 1, 'exactly one AWM:FLOW v1 block');
  return JSON.parse(blocks[0][1]);
}

const ids = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]);

/** Rows of the table whose header has `Step` and `After` columns. */
export function routeRows(text) {
  const lines = text.split('\n');
  const head = lines.findIndex((line) => /^\|.*\|\s*Step\s*\|\s*After\s*\|$/.test(line));
  assert.ok(head >= 0, 'routing table with Step and After columns');
  const rows = [];
  for (let i = head + 2; i < lines.length && lines[i].startsWith('|'); i += 1) {
    const cells = lines[i].split('|').slice(1, -1).map((cell) => cell.trim());
    rows.push({ cells, step: ids(cells.at(-2))[0], after: ids(cells.at(-1)) });
  }
  return rows;
}

export function assertTableMatchesFlow(text) {
  const flow = flowBlock(text);
  const declared = new Map(flow.steps.map((step) => [step.id, step]));
  const rows = routeRows(text);
  assert.deepEqual([...new Set(rows.map((row) => row.step))].sort(), [...declared.keys()].sort(), 'table and index name the same steps');
  for (const row of rows) assert.deepEqual([...row.after].sort(), [...declared.get(row.step).after].sort(), `edges of ${row.step}`);
  for (const step of flow.steps) {
    for (const ref of step.after) assert.ok(declared.has(ref), `${step.id} after undeclared ${ref}`);
    for (const next of step.alternatives) assert.ok(declared.get(next)?.after.includes(step.id), `${step.id} offers ${next}`);
  }
}

/** Three-valued reading of one `when`, as the plan's grammar states it. */
export function truth(when, facts) {
  if (typeof when === 'string') return when === 'always' ? true : facts[when] ?? 'unknown';
  if (when.not !== undefined) {
    const operand = truth(when.not, facts);
    return operand === 'unknown' ? 'unknown' : !operand;
  }
  const dominant = when.any !== undefined;
  const results = (when.all ?? when.any).map((operand) => truth(operand, facts));
  if (results.includes(dominant)) return dominant;
  return results.includes('unknown') ? 'unknown' : !dominant;
}

export const stepsWith = (flow, facts, value) => flow.steps.filter((step) => truth(step.when, facts) === value).map((step) => step.id);

/** Non-blank lines under `heading`, up to the next heading of the same or a higher level outside a fence. */
export function statements(text, heading) {
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.ok(start >= 0, `missing section ${heading}`);
  const level = heading.match(/^#+/)[0].length;
  const body = [];
  let fenced = false;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('```')) fenced = !fenced;
    else if (!fenced && /^#+ /.test(line) && line.match(/^#+/)[0].length <= level) break;
    if (line.trim()) body.push(line);
  }
  return body;
}

/** One compact row per step: id, phase, after, alternatives, repeat, when, kind. */
export const stepRows = (flow) => flow.steps.map((step) =>
  [step.id, step.phase, step.after.join('+'), step.alternatives.join('+'), step.repeat, JSON.stringify(step.when), step.kind].join(' | '));
