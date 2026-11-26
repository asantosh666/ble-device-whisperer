// Guided scenario / trace library.
// Each scenario is a scripted walkthrough a judge can click through. Steps use
// the documented command bytes; the virtual peripherals answer
// with deterministic simulated notifications, so replay is identical every time.

import { createHohemPeripheral, createNuuPeripheral } from './peripherals.js';

export const SCENARIOS = [
  {
    id: 'hohem-pan-follow',
    device: 'hohem',
    title: 'Wake the gimbal & check its mode',
    blurb: 'A Hohem stabilizer speaks in AA55 frames with a checksum. We send a valid status request and the gimbal answers with its current mode — no app, no cloud, just bytes on a wire.',
    steps: [
      { commandHex: 'AA 55 07 00 00 66 02 6F FF', expectedNote: 'valid status request' },
      { commandHex: 'AA 55 07 00 00 66 02 6F FF', expectedNote: 'status arrives again' },
    ],
  },
  {
    id: 'nuu-eq-switch',
    device: 'nuu',
    title: 'Switch the earbuds to a new EQ preset',
    blurb: 'These earbuds hide five EQ curves behind F7 commands on service A001. We shake hands, then switch to preset 2 — and watch the status characteristic report what actually changed.',
    steps: [
      { commandHex: 'FF 02 01 00', expectedNote: 'handshake with the buds' },
      { commandHex: 'F7 02 02 00', expectedNote: 'apply EQ preset 2' },
    ],
  },
  {
    id: 'hohem-motor-torque-check',
    device: 'hohem',
    title: 'Check motor torque',
    blurb: 'Before trusting a gimbal with your camera, you want to know its motors are alive. We send the same documented status request (command 0x66) and read the simulated status frame that comes back. The reply is a status frame, not a labelled torque number, so this confirms the gimbal is responding rather than reporting a torque value.',
    steps: [
      { commandHex: 'AA 55 07 00 00 66 02 6F FF', expectedNote: 'status request, used to check the motors respond' },
    ],
  },
];

export function peripheralFor(device) {
  if (device === 'hohem') return createHohemPeripheral();
  if (device === 'nuu') return createNuuPeripheral();
  throw new Error(`Unknown device: ${device}`);
}

export function runScenario(scenario) {
  const peripheral = peripheralFor(scenario.device);
  return scenario.steps.map((step) => {
    const commandBytes = hexToBytesLocal(step.commandHex);
    const result = peripheral.handle(commandBytes);
    return {
      commandHex: step.commandHex,
      note: step.expectedNote,
      ok: result.ok,
      notifications: result.notifications,
      notifyKind: result.notifyKind || null,
    };
  });
}

// Local hex parser kept independent of the UI layer; mirrors protocols.hexToBytes.
function hexToBytesLocal(str) {
  const clean = String(str).replace(/0x/gi, '').replace(/[^0-9a-f]/gi, '');
  if (!clean || clean.length % 2 !== 0) return [];
  const out = [];
  for (let i = 0; i < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
  return out;
}
