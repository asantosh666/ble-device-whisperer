# Ble Device Whisperer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A self-contained static web dashboard that "speaks" two BLE protocols as documented in the project overview (Hohem gimbal AA55, NUU Buds F7/FF) via a virtual peripheral and simulated traces, demoable by judges with zero hardware.

**Architecture:** Pure ES modules for protocol codecs, virtual peripherals, and a scenario/trace library, unit-tested in Node with the built-in test runner (no dependencies). A thin DOM layer (`app.js`) wires the codecs into a debugger-style UI with a guided scenario rail. Everything is static HTML/CSS/JS — no build, no backend, hosted on GitHub Pages.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript ES modules, Node built-in `node --test` (dev only), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-23-ble-device-whisperer-design.md`

## Global Constraints

- **Kiro requirement:** the finished repo must include a `.kiro/` dir at repo root with `specs/`, `hooks/`, and `steering/`; it must NOT be gitignored (disqualification risk).
- **Public GitHub repo + open-source license** required; project must be new (started after Oct 30 2026).
- **Live working URL** via GitHub Pages; **demo video** <3 min, public YouTube, showing the project working end-to-end on its built-for platform (a browser).
- **Deadline:** Fri Dec 4 2026, 2:00 PM Pacific.
- **Self-contained demo:** no physical gimbal/buds; no backend; no Web Bluetooth; no accounts/DB.
- **Two protocols only:** Hohem AA55 frames and NUU Buds F7/FF on service A001, plus a universal hex pad.
- **Zero runtime dependencies; no build step.** ES modules must load from `file://` or any static host.
- Wire the RE's exact values (see spec): AA55 head, length byte, sum-of-bytes mod-256 checksum, FF terminator, 20-byte chunks; NUU service `0000A001-0000-1000-8000-00805f9b34fb`, chars `1001`/`1002`/`000B`.

## Review Focus

- **Malformed hex in the universal pad** → must show a clear error and make no write, never throw into the UI. Pinned in Task 2 (`hexToBytes` returns null) and Task 5 (UI shows error state).
- **Tampered AA55 frame (bad checksum / wrong terminator / short)** → must be rejected with a reason, never treated as valid. Pinned in Task 2 (`validateHohemFrame` reason tests).
- **Out-of-range EQ preset byte (e.g. 0x07)** → peripheral must refuse with an explicit "out of range" note, not emit a fake success. Pinned in Task 3 (Nuu peripheral range test).
- **Scenario replay must be deterministic** → running the same scenario twice yields byte-identical notification sequences. Pinned in Task 4 (deep-equal replay test).
- **Battery/status decoder correctness** → charging bit and masked percentages must decode exactly (charging bit `0x80`, value `& 0x7F`; ANC byte 3, game byte 5). Pinned in Task 2 (decode tests).

---

### Task 1: Project scaffold + Kiro artifacts

**Files:**
- Create: `package.json` ( `{ "type": "module", "private": true, "scripts": { "test": "node --test" } }` )
- Create: `index.html` (minimal shell: `<div id="app">` + `<script type="module" src="js/app.js">`)
- Create: `js/app.js` (placeholder that sets `document.getElementById('app').textContent = 'Ble Device Whisperer'`)
- Create: `.gitignore` (ignore `node_modules/`, OS junk — must NOT contain `.kiro`)
- Create: `LICENSE` (MIT)
- Create: `.kiro/specs/ble-device-whisperer/spec.md` (copy the approved design doc's intent/goals/constraints verbatim)
- Create: `.kiro/steering/project.md` (steering note: plain JS, no build, no runtime deps, self-contained demo, RE fidelity is the moat)
- Create: `.kiro/hooks/README.md` (placeholder describing the intended hooks: on-spec-change checklist, pre-commit verify)

**Interfaces:**
- Produces: runnable static skeleton; `node --test` entry point; Kiro directory structure.

- [ ] **Step 1: Initialize the repo and scaffold files**

```bash
cd /Users/santoshshakya/kiroween-ble-whisperer
git init -b ble-whisperer-build
# create all files listed above
```

- [ ] **Step 2: Verify scaffold**

Run: `node --test` and `git status --short`
Expected: test runner exits 0 with 0 tests; all files present; `.kiro/` visible in git status (not ignored).

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "chore: scaffold static app + Kiro artifacts"
```

---

### Task 2: Protocol codecs (pure, TDD)

**Files:**
- Create: `js/protocols.js`
- Test: `test/protocols.test.js`

**Interfaces:**
- Produces (all exported from `js/protocols.js`):
  - `hexToBytes(str: string): number[] | null`
  - `bytesToHex(bytes: number[]): string` (uppercase, space-separated)
  - `checksum8(bytes: number[]): number` (sum & 0xFF)
  - `buildHohemFrame(payload: number[]): number[]` (AA55 + length + payload + checksum + FF)
  - `validateHohemFrame(bytes: number[]): { valid: boolean, reason?: string, payload?: number[] }`
  - `parseNuuCommand(bytes: number[]): { char: string, op: string, preset?: number } | null`
  - `decodeBattery(bytes: number[]): { left: number, right: number, cases: number, charging: boolean } | null`
  - `decodeStatus(bytes: number[]): { anc: number, gameMode: boolean } | null`
  - Constants: `HO_HEM` frame bytes (`0xAA,0x55`, terminator `0xFF`), `NUU_SERVICE_UUID`, `NUU_CHARS`.

- [ ] **Step 1: Write failing tests**

```js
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
test('validateHohemFrame accepts the documented frame', () => {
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
```

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test test/protocols.test.js`
Expected: FAIL — module not found / exports undefined.

- [ ] **Step 3: Implement `js/protocols.js`**

All signatures and constants are fixed above. `validateHohemFrame`: require bytes[0]=0xAA, bytes[1]=0x55, length byte at index 2 with total = length+2, terminator 0xFF at last index, `checksum8(bytes.slice(2, -2)) === bytes[len-2]`; return `reason` strings `'head' | 'length' | 'terminator' | 'checksum'`. `decodeBattery`/`decodeStatus` return null when fewer than 6 bytes.

- [ ] **Step 4: Run tests to verify GREEN**

Run: `node --test test/protocols.test.js`
Expected: PASS (all 9 tests).

- [ ] **Step 5: Commit**

```bash
git add js/protocols.js test/protocols.test.js && git commit -m "feat: protocol codecs for AA55 and F7/FF"
```

---

### Task 3: Virtual peripherals (pure, TDD)

**Files:**
- Create: `js/peripherals.js`
- Test: `test/peripherals.test.js`

**Interfaces:**
- Consumes: `validateHohemFrame`, `parseNuuCommand`, `decodeStatus` from `js/protocols.js`.
- Produces (exported from `js/peripherals.js`):
  - `createHohemPeripheral(): Peripheral`
  - `createNuuPeripheral(): Peripheral`
  - `Peripheral` shape: `{ id: string, label: string, handle(commandBytes: number[]): { ok: boolean, note: string, notifications: number[][] } }`

- [ ] **Step 1: Write failing tests**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToBytes } from '../js/protocols.js';
import { createHohemPeripheral, createNuuPeripheral } from '../js/peripherals.js';

test('Hohem peripheral accepts a valid frame and emits a status notification', () => {
  const r = createHohemPeripheral().handle(hexToBytes('AA 55 07 00 00 66 02 6F FF'));
  assert.equal(r.ok, true);
  assert.equal(r.notifications.length, 1);
});
test('Hohem peripheral rejects a bad-checksum frame with a reason', () => {
  const r = createHohemPeripheral().handle(hexToBytes('AA 55 07 00 00 66 02 6E FF'));
  assert.equal(r.ok, false);
  assert.match(r.note, /checksum/i);
  assert.equal(r.notifications.length, 0);
});
test('Nuu peripheral answers handshake with an ack notification', () => {
  const r = createNuuPeripheral().handle(hexToBytes('FF 02 01 00'));
  assert.equal(r.ok, true);
  assert.equal(r.notifications.length, 1);
});
test('Nuu peripheral applies an in-range EQ preset', () => {
  const r = createNuuPeripheral().handle(hexToBytes('F7 02 02 00'));
  assert.equal(r.ok, true);
  assert.equal(r.notifications.length, 1);
});
test('Nuu peripheral refuses an out-of-range EQ preset', () => {
  const r = createNuuPeripheral().handle(hexToBytes('F7 02 07 00'));
  assert.equal(r.ok, false);
  assert.match(r.note, /range/i);
});
```

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test test/peripherals.test.js`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `js/peripherals.js`**

Both factories return objects with the fixed `Peripheral` shape. Hohem: delegate to `validateHohemFrame`; on valid return one deterministic status notification (a fixed byte array). Nuu: `parseNuuCommand`; `handshake` → ack notification; `eq` → require `preset` in 0..4 else `{ok:false, note:'EQ preset out of range (0-4)'}`, on valid return one status notification carrying the preset. Unknown command → `{ok:false, note:'Unknown command'}`. Keep notification bytes deterministic constants.

- [ ] **Step 4: Run tests to verify GREEN**

Run: `node --test test/peripherals.test.js`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add js/peripherals.js test/peripherals.test.js && git commit -m "feat: virtual peripheral simulators"
```

---

### Task 4: Scenario / trace library (pure, TDD)

**Files:**
- Create: `js/traces.js`
- Test: `test/traces.test.js`

**Interfaces:**
- Consumes: `createHohemPeripheral`, `createNuuPeripheral` from `js/peripherals.js`; `hexToBytes` from `js/protocols.js`.
- Produces (exported from `js/traces.js`):
  - `SCENARIOS: Scenario[]` where `Scenario = { id: string, device: 'hohem'|'nuu', title: string, blurb: string, steps: Array<{ commandHex: string, expectedNote: string }> }`
  - `runScenario(scenario: Scenario): Array<{ commandHex: string, note: string, ok: boolean, notifications: number[][] }>`
  - `peripheralFor(device: 'hohem'|'nuu'): Peripheral`

- [ ] **Step 1: Write failing tests**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
```

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test test/traces.test.js`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `js/traces.js`**

Define at least two scenarios (one Hohem, one Nuu) with 2–3 steps each using the exact command bytes from the spec (Hohem `AA 55 07 00 00 66 02 6F FF`; Nuu `FF 02 01 00` handshake then `F7 02 02 00` EQ). `blurb` explains the flow in plain language for non-expert judges. `runScenario` creates a fresh peripheral, runs each step, and returns the recorded result objects in order. Import `hexToBytes` in the test.

- [ ] **Step 4: Run tests to verify GREEN**

Run: `node --test test/traces.test.js`
Expected: PASS (4 tests).

- [ ] **Step 5: Run full suite**

Run: `node --test`
Expected: PASS (all tests from Tasks 2–4).

- [ ] **Step 6: Commit**

```bash
git add js/traces.js test/traces.test.js && git commit -m "feat: guided scenario and trace library"
```

---

### Task 5: Debugger UI wiring

**Files:**
- Create: `index.html` (replace placeholder with full layout)
- Create: `css/styles.css`
- Modify: `js/app.js` (replace placeholder with DOM wiring)
- Test: manual browser verification (no unit tests — pure DOM)

**Interfaces:**
- Consumes: `hexToBytes`, `bytesToHex`, `decodeBattery`, `decodeStatus` from `js/protocols.js`; `peripheralFor`, `SCENARIOS`, `runScenario` from `js/traces.js`.

- [ ] **Step 1: Build the layout**

`index.html`: a Frankenstein-styled header ("BLE DEVICE WHISPERER — two gadgets, one translator"), a device-profile selector (Hohem / NUU Buds / Universal), a left column with the command pad (hex input + SEND) and a scrollable decoded log, a right column with clickable scenario cards (title + blurb + RUN), and a footer crediting the RE work. Link `css/styles.css` and `<script type="module" src="js/app.js">`.

- [ ] **Step 2: Style the debugger aesthetic**

`css/styles.css`: dark terminal palette, monospace hex, subtle "stitched" seam motif between the two protocol halves, responsive two-column grid that stacks on narrow screens. No external fonts/assets (fully offline).

- [ ] **Step 3: Wire interactions in `js/app.js`**

- Populate scenario cards from `SCENARIOS`; clicking RUN calls `runScenario` and streams each step into the log.
- Command pad: on SEND, `hexToBytes` the input; if null, show an inline error and do not call the peripheral; else call the active profile's peripheral `handle()` and append command + decoded notifications to the log (use `decodeBattery`/`decodeStatus` when bytes are long enough).
- Device profile selector swaps the active peripheral.

- [ ] **Step 4: Verify in browser**

Run: in the in-app browser, open `file:///Users/santoshshakya/kiroween-ble-whisperer/index.html` (or preview the file); check console has no errors; click a scenario card and confirm log entries stream; type an invalid hex string and confirm an inline error with no write.
Expected: no console errors; run produces log lines; invalid hex shows error.

- [ ] **Step 5: Syntax-check and commit**

Run: `node --check js/app.js`
Expected: no output, exit 0.

```bash
git add index.html css/styles.css js/app.js && git commit -m "feat: debugger UI with guided scenario rail"
```

---

### Task 6: Kiro write-up, demo script, final verification

**Files:**
- Create: `README.md` (overview, run instructions, Frankenstein theme explanation, Kiro usage write-up)
- Create: `docs/demo-script.md` (<3-min shot list for the two-scenario demo video)
- Modify: `LICENSE` (confirm MIT present)

**Interfaces:**
- Consumes: everything from Tasks 1–5.

- [ ] **Step 1: Write the write-up and demo script**

`README.md` must state: what the project is, how to run it locally (`open index.html`), the two protocols and their RE provenance, how the Frankenstein theme is honored (two incompatible gadgets into one translator), and a Kiro usage section describing spec-driven development with the `.kiro/` dir (specs, hooks, steering). `docs/demo-script.md` lists the two scenarios to film, timing, and what to narrate for each.

- [ ] **Step 2: Final verification**

Run: `node --test`, `node --check js/app.js`, `git check-ignore .kiro/specs/ble-device-whisperer/spec.md; echo exit=$?`, `git status --short`
Expected: all tests pass; syntax OK; `exit=1` (the `.kiro` file is NOT ignored); working tree clean after commit.

- [ ] **Step 3: Commit and report handoff**

```bash
git add README.md docs/demo-script.md && git commit -m "docs: Kiro write-up and demo script"
```

Report to user: repo path, branch, live-URL setup steps (enable GitHub Pages on `main`/publish branch), demo video script location, and the remaining manual submission steps (YouTube upload, Devpost form, credentials if any).
