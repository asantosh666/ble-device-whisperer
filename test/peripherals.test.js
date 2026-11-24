import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToBytes } from '../js/protocols.js';
import { createHohemPeripheral, createNuuPeripheral } from '../js/peripherals.js';

test('Hohem peripheral accepts a valid frame and emits a status notification', () => {
  const r = createHohemPeripheral().handle(hexToBytes('AA 55 07 00 00 66 02 6F FF'));
  assert.equal(r.ok, true); assert.equal(r.notifications.length, 1);
});
test('Hohem peripheral rejects a bad-checksum frame with a reason', () => {
  const r = createHohemPeripheral().handle(hexToBytes('AA 55 07 00 00 66 02 6E FF'));
  assert.equal(r.ok, false); assert.match(r.note, /checksum/i); assert.equal(r.notifications.length, 0);
});
test('Nuu peripheral answers handshake with an ack notification', () => {
  const r = createNuuPeripheral().handle(hexToBytes('FF 02 01 00'));
  assert.equal(r.ok, true); assert.equal(r.notifications.length, 1);
});
test('Nuu peripheral applies an in-range EQ preset', () => {
  const r = createNuuPeripheral().handle(hexToBytes('F7 02 02 00'));
  assert.equal(r.ok, true); assert.equal(r.notifications.length, 1);
});
test('Nuu peripheral refuses an out-of-range EQ preset', () => {
  const r = createNuuPeripheral().handle(hexToBytes('F7 02 07 00'));
  assert.equal(r.ok, false); assert.match(r.note, /range/i);
});
