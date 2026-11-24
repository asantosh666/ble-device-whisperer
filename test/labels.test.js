import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeNotification } from '../js/labels.js';

test('Hohem gimbal status is not mislabeled as battery/ANC', () => {
  const bytes = [0xAA, 0x55, 0x06, 0x00, 0x01, 0x00, 0x02, 0x00, 0xFF];
  const out = describeNotification(bytes, 'hohem', 'gimbal-status');
  assert.doesNotMatch(out, /battery/i);
  assert.doesNotMatch(out, /ANC/i);
  assert.match(out, /gimbal/i);
});

test('NUU handshake ack is not shown as a bogus battery reading', () => {
  const bytes = [0xFB, 0x04, 0x0C, 0x00, 0x0D, 0x00];
  const out = describeNotification(bytes, 'nuu', 'handshake-ack');
  assert.doesNotMatch(out, /battery/i);
  assert.match(out, /handshake/i);
});

test('NUU EQ status labels byte 3 as an EQ preset, not ANC', () => {
  const bytes = [0xFB, 0x04, 0x0C, 0x02, 0x0D, 0x00];
  const out = describeNotification(bytes, 'nuu', 'eq-status');
  assert.match(out, /EQ preset 2/);
  assert.doesNotMatch(out, /ANC/i);
});

test('generic NUU status still decodes battery and charging correctly', () => {
  // byte0 = 0x88 -> left 8 + charging; byte1 = 0x2A -> right 42; byte2 = 0x0A -> case 10
  const bytes = [0x88, 0x2A, 0x0A, 0x03, 0x00, 0x01];
  const out = describeNotification(bytes, 'nuu', 'status');
  assert.match(out, /battery/i);
  assert.match(out, /L8%/);
  assert.match(out, /R42%/);
  assert.match(out, /case10%/);
  assert.match(out, /charging/i);
  assert.match(out, /ANC=3/);
  assert.match(out, /gameMode=true/);
});

test('unknown device with no kind yields raw-reply label', () => {
  assert.match(describeNotification([0x01, 0x02], null, null), /raw/i);
});

test('empty input yields empty label', () => {
  assert.equal(describeNotification([], 'nuu', 'status'), '');
});
