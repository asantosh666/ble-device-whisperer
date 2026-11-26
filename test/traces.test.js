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

test('motor torque scenario reuses the verified 0x66 status frame and gets a status reply', () => {
  const s = SCENARIOS.find(x => x.id === 'hohem-motor-torque-check');
  assert.ok(s);
  assert.equal(s.device, 'hohem');
  assert.equal(s.steps[0].commandHex, 'AA 55 07 00 00 66 02 6F FF');
  assert.ok(!/reports? (a )?torque value/i.test(s.blurb) || /not a labelled torque/.test(s.blurb));
  const [r] = runScenario(s);
  assert.equal(r.ok, true);
  assert.equal(r.notifyKind, 'gimbal-status');
  assert.equal(r.notifications.length, 1);
});
