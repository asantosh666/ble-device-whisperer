// Device-aware notification labeling. The raw hex is always correct, but the
// human-readable decoded line must match the protocol that produced the reply:
// applying NUU battery/ANC decoders to a Hohem gimbal frame (or to a handshake
// ack, or treating an EQ-preset byte as ANC) produces confident nonsense.
// Pure module so it is unit-testable; the DOM layer (app.js) only renders it.

import { decodeBattery, decodeStatus } from './protocols.js';

export function describeNotification(bytes, device = null, kind = null) {
  if (!Array.isArray(bytes) || bytes.length === 0) return '';

  // Hohem gimbal frames speak AA55 — no battery/ANC semantics apply.
  if (device === 'hohem' || kind === 'gimbal-status') {
    return 'gimbal status frame — raw bytes (AA55 protocol)';
  }

  if (device === 'nuu' || kind === 'handshake-ack' || kind === 'eq-status') {
    if (kind === 'handshake-ack') {
      return 'handshake acknowledgement on 0x1001';
    }
    if (kind === 'eq-status') {
      return `EQ preset ${bytes[3]} active (0x000B)`;
    }
    // Generic NUU status notification: real battery + ANC/game decoding.
    const battery = decodeBattery(bytes);
    const status = decodeStatus(bytes);
    const parts = [];
    if (battery) {
      parts.push(
        `battery L${battery.left}% R${battery.right}% case${battery.cases}%${battery.charging ? ' [charging]' : ''}`,
      );
    }
    if (status) {
      parts.push(`ANC=${status.anc} gameMode=${status.gameMode}`);
    }
    return parts.length ? parts.join(' · ') : 'raw reply (no decoder matched)';
  }

  return 'raw reply (no decoder matched)';
}
