import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToBytes, bytesToHex, checksum8, validateHohemFrame, buildHohemFrame, parseNuuCommand, decodeBattery, decodeStatus } from '../js/protocols.js';

test('hexToBytes parses spaced and compact hex', () => {
  assert.deepEqual(hexToBytes('AA 55 07'), [0xAA, 0x55, 0x07]);
  assert.deepEqual(hexToBytes('AA5507'), [0xAA, 0x55, 0x07]);
});
test('hexToBytes rejects odd length and non-hex', () => {
  assert.equal(hexToBytes('AA 5'), null);
  assert.equal(hexToBytes('GG'), null);
});
test('checksum8 sums mod 256', () => {
  assert.equal(checksum8([0x07, 0x00, 0x00, 0x66, 0x02]), 111);
});
test('validateHohemFrame accepts the recorded frame', () => {
  const r = validateHohemFrame(hexToBytes('AA 55 07 00 00 66 02 6F FF'));
  assert.equal(r.valid, true);
});
test('validateHohemFrame rejects bad checksum / terminator / short', () => {
  assert.equal(validateHohemFrame(hexToBytes('AA 55 07 00 00 66 02 6E FF')).valid, false);
  assert.equal(validateHohemFrame(hexToBytes('AA 55 07 00 00 66 02 6F 00')).valid, false);
  assert.equal(validateHohemFrame(hexToBytes('AA 55 07')).valid, false);
});
test('buildHohemFrame round-trips through validation', () => {
  const f = buildHohemFrame([0x00, 0x00, 0x66, 0x02]);
  assert.equal(validateHohemFrame(f).valid, true);
});
test('parseNuuCommand maps handshake and EQ writes', () => {
  assert.deepEqual(parseNuuCommand(hexToBytes('FF 02 01 00')), { char: '1001', op: 'handshake' });
  assert.deepEqual(parseNuuCommand(hexToBytes('F7 02 04 00')), { char: '000B', op: 'eq', preset: 4 });
  assert.equal(parseNuuCommand(hexToBytes('DE AD BE EF')), null);
});
test('decodeBattery masks values and reads charging bit', () => {
  assert.deepEqual(decodeBattery([100, 80, 0, 0, 0, 0]), { left: 100, right: 80, cases: 0, charging: false });
  assert.deepEqual(decodeBattery([0x85, 0x50, 0x20, 0, 0, 0]), { left: 5, right: 80, cases: 32, charging: true });
});
test('decodeStatus reads ANC and game mode', () => {
  const s = [0, 0, 0, 2, 0, 1];
  assert.deepEqual(decodeStatus(s), { anc: 2, gameMode: true });
});
