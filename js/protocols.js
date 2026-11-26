// Protocol codecs for the two BLE gadgets, following the documented protocol tables.
// Hohem gimbal uses AA55-framed commands; NUU Buds uses F7/FF commands on A001.

export const HO_HEM = Object.freeze({ head: [0xAA, 0x55], terminator: 0xFF });
export const NUU_SERVICE_UUID = '0000A001-0000-1000-8000-00805f9b34fb';
export const NUU_CHARS = Object.freeze({
  command: '1001',
  status: '1002',
  eq: '000B',
  touch: '000D',
  extra: '0008',
});

export function hexToBytes(str) {
  if (typeof str !== 'string') return null;
  const compact = str.replace(/\s+/g, '');
  if (compact.length === 0 || compact.length % 2 !== 0) return null;
  if (!/^[0-9a-fA-F]+$/.test(compact)) return null;
  const out = [];
  for (let i = 0; i < compact.length; i += 2) {
    out.push(parseInt(compact.slice(i, i + 2), 16));
  }
  return out;
}

export function bytesToHex(bytes) {
  return bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

export function checksum8(bytes) {
  return bytes.reduce((sum, b) => sum + b, 0) & 0xFF;
}

export function buildHohemFrame(payload) {
  const lengthByte = payload.length + 3; // length byte + payload + checksum + terminator, minus 2-byte head
  const body = [lengthByte, ...payload];
  return [...HO_HEM.head, ...body, checksum8(body), HO_HEM.terminator];
}

export function validateHohemFrame(bytes) {
  if (!Array.isArray(bytes) || bytes.length < 5) return { valid: false, reason: 'length' };
  if (bytes[0] !== HO_HEM.head[0] || bytes[1] !== HO_HEM.head[1]) return { valid: false, reason: 'head' };
  const len = bytes.length;
  if (bytes[2] + 2 !== len) return { valid: false, reason: 'length' };
  if (bytes[len - 1] !== HO_HEM.terminator) return { valid: false, reason: 'terminator' };
  if (checksum8(bytes.slice(2, -2)) !== bytes[len - 2]) return { valid: false, reason: 'checksum' };
  return { valid: true, payload: bytes.slice(3, -2) };
}

export function parseNuuCommand(bytes) {
  if (!Array.isArray(bytes) || bytes.length < 4) return null;
  const [b0, b1, b2, b3] = bytes;
  if (b0 === 0xFF && b1 === 0x02 && b2 === 0x01 && b3 === 0x00) {
    return { char: NUU_CHARS.command, op: 'handshake' };
  }
  if (b0 === 0xF7 && b1 === 0x02 && b3 === 0x00) {
    return { char: NUU_CHARS.eq, op: 'eq', preset: b2 };
  }
  return null;
}

export function decodeBattery(bytes) {
  if (!Array.isArray(bytes) || bytes.length < 6) return null;
  return {
    left: bytes[0] & 0x7F,
    right: bytes[1] & 0x7F,
    cases: bytes[2] & 0x7F,
    charging: (bytes[0] & 0x80) !== 0,
  };
}

export function decodeStatus(bytes) {
  if (!Array.isArray(bytes) || bytes.length < 6) return null;
  return { anc: bytes[3], gameMode: bytes[5] === 1 };
}
