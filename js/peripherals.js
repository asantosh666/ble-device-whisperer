import { validateHohemFrame, parseNuuCommand } from './protocols.js';

// Deterministic status notifications standing in for real device replies.
// Each is >= 6 bytes so decodeStatus() can read ANC (byte 3) / game mode (byte 5).
const HOHEM_STATUS = [0xAA, 0x55, 0x06, 0x00, 0x01, 0x00, 0x02, 0x00, 0xFF];
const NUU_ACK = [0xFB, 0x04, 0x0C, 0x00, 0x0D, 0x00];
const NUU_EQ_STATUS = [0xFB, 0x04, 0x0C, 0x00, 0x0D, 0x00];

export function createHohemPeripheral() {
  return {
    id: 'hohem',
    label: 'Hohem iSteady MT2',
    handle(commandBytes) {
      const result = validateHohemFrame(commandBytes);
      if (!result.valid) {
        return { ok: false, note: `Rejected: ${result.reason}`, notifications: [] };
      }
      return {
        ok: true,
        note: `Accepted AA55 frame (cmd 0x66) — gimbal status returned`,
        notifications: [HOHEM_STATUS.slice()],
        notifyKind: 'gimbal-status',
      };
    },
  };
}

export function createNuuPeripheral() {
  return {
    id: 'nuu',
    label: 'NUU Buds B',
    handle(commandBytes) {
      const cmd = parseNuuCommand(commandBytes);
      if (!cmd) {
        return { ok: false, note: 'Unknown command', notifications: [] };
      }
      if (cmd.op === 'handshake') {
        return {
          ok: true,
          note: 'Handshake acknowledged on 0x1001',
          notifications: [NUU_ACK.slice()],
          notifyKind: 'handshake-ack',
        };
      }
      if (cmd.op === 'eq') {
        if (cmd.preset < 0 || cmd.preset > 4) {
          return {
            ok: false,
            note: 'EQ preset out of range (0-4)',
            notifications: [],
          };
        }
        const note = NUU_EQ_STATUS.slice();
        note[3] = cmd.preset;
        return {
          ok: true,
          note: `EQ preset ${cmd.preset} applied on 0x000B`,
          notifications: [note],
          notifyKind: 'eq-status',
        };
      }
      return { ok: false, note: 'Unknown command', notifications: [] };
    },
  };
}
