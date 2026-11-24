import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToBytes } from '../js/protocols.js';
import { SCENARIOS, runScenario, peripheralFor } from '../js/traces.js';

test('there is at least one scenario per device', () => {
  assert.ok(SCENARIOS.some(s => s.device === 'hohem'));
  assert.ok(SCENARIOS.some(s => s.device === 'nuu'));
});
test('scenario cards carry judge-facing narration', () => {
  for (const s of SCENARIOS) {
    assert.ok(s.title.length > 0);
    assert.ok(s.blurb.length > 0);
  }
});
test('every scenario step is a valid command its peripheral accepts', () => {
  for (const s of SCENARIOS) {
    const p = peripheralFor(s.device);
    for (const step of s.steps) {
      assert.equal(p.handle(hexToBytes(step.commandHex)).ok, true, `${s.id}: ${step.commandHex}`);
    }
  }
});
test('replaying a scenario is deterministic', () => {
  const s = SCENARIOS[0];
  assert.deepEqual(runScenario(s), runScenario(s));
});
