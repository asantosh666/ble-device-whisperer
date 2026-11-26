# BLE DEVICE WHISPERER

> Two gadgets, one translator.

A self-contained web dashboard that "speaks" the proprietary Bluetooth Low Energy languages of two unrelated gadgets, as described in the project overview, and lets you fire hand-built command frames and watch decoded notifications stream back. The device replies are **simulated**; see [Honest status](#honest-status) below.

Built for **Kiroween 2026** (Frankenstein category): stitch incompatible technologies into something that shouldn't work, but does.

## What it is

Most BLE tools can talk to a device only if you have the vendor app and the physical hardware. This tool removes both. It is a pure front-end, no backend, no accounts, no Web Bluetooth, and **no physical device required**. It drives *virtual peripherals* that implement the protocols as written up in `PROJECT-OVERVIEW.md`. Those protocol details have **not** been confirmed on real hardware:

- **Hohem iSteady MT2 gimbal** — frames begin `AA 55`, carry a length byte, a sum-of-bytes mod-256 checksum, and an `FF` terminator (written in 20-byte chunks). A valid status request gets a deterministic gimbal-status notification back.
- **NUU Buds** — commands live on GATT service `A001`. Handshake is `FF 02 01 00` on characteristic `1001`; EQ presets are `F7 02 {0..4} 00` on characteristic `000B`. Notifications decode into battery level (bytes 0–2 masked `0x7F`, charging bit `0x80`) and status (ANC at byte 3, game mode at byte 5).
- **Universal hex pad** — a raw command pad for poking any byte string at the active peripheral, with inline validation errors.

## Honest status
- **Protocol source:** the frame formats and command bytes come from the project overview. Nobody decompiled the vendors' apps for this project, and no frames were confirmed on real hardware.
- **Replies are simulated:** the virtual peripherals return fixed placeholder bytes. They are not captured traces from a real device.
- **Hardware confirmation is pending:** the Hohem iSteady MT2 gimbal is bricked (Error 01) and the NUU Buds were never tested. Until one of them is tested, treat every byte here as unverified.
- **Tests:** 25 automated tests pass. They check that the code is self-consistent (checksums, parsing, deterministic replay). They do not prove the protocols match real devices.
- **Repo:** public on GitHub at https://github.com/asantosh666/ble-device-whisperer.

## Run it locally

No build step, no dependencies, works offline — but it uses JavaScript ES modules, so it must be served over HTTP (opening `index.html` directly via `file://` is blocked by the browser's CORS rules and leaves a blank page). From this directory:

```
python3 -m http.server 8000
```

Then open **http://localhost:8000**. Any static host works the same way. To get the free live URL for judging: push this repo to GitHub and enable **GitHub Pages** (repo Settings → Pages → source: your publish branch). The site is plain `index.html` + `css/` + `js/` with ES modules, so it deploys as-is.

## How it's used

1. Pick a device profile: **Hohem**, **NUU Buds**, or **Universal**.
2. On the right, click a guided scenario card (e.g. *"Wake the gimbal & check its mode"* or *"Switch the earbuds to a new EQ preset"*). Each step's real command bytes are sent to the virtual peripheral and the decoded notifications stream into the log on the left.
3. Or use the command pad: type a hex string such as `AA 55 07 00 00 66 02 6F FF` and hit **SEND**. Invalid hex shows an inline error and is never sent.

The guided rail exists so a judge who has never seen a BLE protocol can follow along: every scenario narrates what the bytes mean in plain language. The debugger surface underneath is the real thing — raw hex in, decoded bytes out.

## Frankenstein theme

Two gadgets that have nothing to do with each other — a camera gimbal and a pair of earbuds — are stitched into a single translator. Their protocols could not be more different (length-prefixed checksummed frames vs. fixed opcodes on named characteristics), yet the tool speaks both through one interface, with visible "stitched seam" styling marking where the two halves are joined.

## How Kiro was used

The project is **spec-driven**. The `.kiro/` directory at the repo root is intentionally committed (not gitignored) and contains:

- `.kiro/specs/ble-device-whisperer/spec.md` — intent, goals, non-goals, constraints, and approach. It is the contract every feature is built against.
- `.kiro/steering/project.md` — project-wide steering rules (plain HTML/CSS/JS, no build step, no external assets, deterministic replay, real RE byte values only).
- `.kiro/hooks/README.md` — hooks documentation for the workflow.

The initial scaffold was built task-by-task against that spec, with tests written before code (TDD): protocol codecs → virtual peripherals → scenario/trace library → debugger UI → write-up.

**Genuine Kiro agent work:** a Kiro agent was given the task of adding a third Hohem scenario. It read the committed spec and steering first, and — importantly — **refused to invent a motor-torque opcode** that wasn't among the frames the project already uses, because the steering rule asks for frames that match the documented protocol and not invented ones. It proposed options and, once directed, reused the existing `0x66` status frame (`AA 55 07 00 00 66 02 6F FF`) to add a truthful "Check motor torque" scenario to `js/traces.js` plus a matching test in `test/traces.test.js`. It ran `node --test` (all passing) and committed the change as `7a6dcd9`. A follow-up commit, `d531cde`, added this README section. The scenario's blurb says the reply is a status frame and does not claim a torque value. The agent followed the spec and steering and did not fabricate protocol data.

## Tests

```
node --test          # all unit tests (25)
node --check js/app.js  # syntax check for the browser entry point
```

## License

MIT — see `LICENSE`.
