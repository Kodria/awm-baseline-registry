// Every reviewer template teaches the one terminal line of the native verdict contract; the implementer none.
import assert from 'node:assert/strict';

export const reviewerTemplates = [
  'skills/subagent-driven-development/spec-reviewer-prompt.md',
  'skills/subagent-driven-development/code-quality-reviewer-prompt.md',
  'skills/requesting-code-review/code-reviewer.md',
  'skills/post-implementation-qa/SKILL.md',
  'skills/post-implementation-qa/deep-review-prompt.md',
];
export const implementerTemplate = 'skills/subagent-driven-development/implementer-prompt.md';

export function assertEnvelope(text, file) {
  const lines = [...text.matchAll(/^`?(AWM-VERDICT\/1 \{.*?\})`?$/gm)].map(match => match[1]);
  assert.equal(lines.length, 1, `${file}: exactly one terminal example`);
  const value = JSON.parse(lines[0].slice('AWM-VERDICT/1 '.length));
  assert.deepEqual(Object.keys(value), ['dispatchId', 'result', 'findingIds'], file);
  assert.match(value.dispatchId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, `${file}: UUID v4`);
  assert.deepEqual([value.result, value.findingIds], ['clean', []], file);
  assert.match(text, /AWM-DISPATCH\/1 <dispatchId>/, `${file}: applies only to a reserved dispatch`);
}

export function assertEnvelopeContract(read) {
  for (const file of reviewerTemplates) {
    const text = read(file);
    assertEnvelope(text, file);
    const removed = text.replace(/^`?AWM-VERDICT\/1 \{.*$/m, '');
    assert.throws(() => assertEnvelope(removed, file), /exactly one terminal example/, file);
    assert.throws(() => assertEnvelope(text.replace('4aea672b-b36a-40fc-9c95-9af44685a201', '<uuid>'), file), /UUID v4|AssertionError|SyntaxError/, file);
  }
  assert.doesNotMatch(read(implementerTemplate), /^`?AWM-VERDICT\/1 \{/m, 'the implementer emits no verdict');
  assert.match(read(implementerTemplate), /emit no\s+`AWM-VERDICT\/1` line/);
}
