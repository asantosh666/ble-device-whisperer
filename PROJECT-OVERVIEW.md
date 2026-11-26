# BLE Device Whisperer — Project Overview

> Two gadgets, one translator.

A plain, complete picture of what this project is, why it exists, and how it works.

---

## The idea in one sentence

A website that acts as a **universal translator for two unrelated Bluetooth gadgets** — a camera gimbal and a pair of earbuds — so you can speak their private command languages and watch their replies, all from a browser, with **no physical hardware required**.

---

## Why it exists (the Kiroween angle)

This was built for the **Kiroween 2026** hackathon, specifically the **Frankenstein** category: *stitch incompatible technologies into something new.*

The two gadgets chosen have nothing in common:

- a **Hohem iSteady MT2 camera gimbal**, and
- a pair of **NUU Buds** wireless earbuds.

Their Bluetooth "dialects" could not be more different. This project joins both into a single interface with one shared command pad, log, and set of guided walkthroughs — with a visible "stitched seam" motif marking where the two halves are spliced together.

**Honesty note:** the protocol details below are taken from this project overview. Nobody decompiled the vendors' apps for this project, and no frames were confirmed on real hardware. The Hohem MT2 gimbal is bricked (Error 01) and the NUU Buds were never tested. Hardware confirmation is still pending.

---

## What you actually do with it

1. **Pick a device profile** — Hohem, NUU Buds, or Universal.
2. **Click a guided scenario** on the right (for example, *"Switch the earbuds to a new EQ preset"*). Each step's command bytes are sent, and the decoded reply streams into the log on the left.
3. **Or type raw hex** into the command pad (e.g. `AA 55 07 00 00 66 02 6F FF`) and hit **SEND**. Invalid hex is caught inline and never sent.

The guided cards exist so a judge who has never seen a Bluetooth protocol can follow along — every scenario explains, in plain language, what the bytes mean. Underneath, the debugger surface is the real thing: raw hex in, decoded bytes out.

---

## How it works (no hardware needed)

Normally a tool like this needs the physical gadget connected. This one doesn't. Instead it uses **virtual peripherals** — small programs that imitate how the devices are described to behave:

- They **validate command frames** against the structure described in this overview (header, length, checksum, terminator).
- They answer with **deterministic, simulated notifications**. The reply bytes are placeholders, not captured from a real device. Replay is byte-for-byte identical every time.

That makes the demo reliable and instant: no Bluetooth pairing, no drivers, no risk of a flaky connection in front of judges. It works fully offline in a browser.

---

## The two protocols

### Hohem gimbal — "AA55 frames"
- Every command starts with the marker bytes `AA 55`.
- A **length byte** follows, then the payload, then a **checksum** (the sum of the bytes, truncated to one byte), then the terminator `FF`.
- Long commands are split into 20-byte chunks.
- Get any byte wrong and the frame is rejected — the tool shows exactly why.

### NUU Buds — "F7/FF commands on service A001"
- Commands live on a specific Bluetooth service (`A001`).
- A **handshake** is `FF 02 01 00`.
- **EQ presets** are `F7 02 {0–4} 00` — five hidden curves the app never documents.
- Reply notifications decode into **battery level** (with a charging flag) and **status** (ANC mode and game mode).

---

## The code, briefly

| Piece | File | Role |
|---|---|---|
| Protocol codecs | `js/protocols.js` | Build/validate frames, parse commands, decode battery & status |
| Virtual peripherals | `js/peripherals.js` | Simulate each device's replies |
| Guided scenarios | `js/traces.js` | Scripted walkthroughs and deterministic replay |
| Notification labels | `js/labels.js` | Device-aware, human-readable decoding of replies |
| Interface | `index.html`, `css/styles.css`, `js/app.js` | The debugger dashboard |
| Kiro artifacts | `.kiro/` | Spec, steering, and hooks used to drive development |

Plain HTML, CSS, and JavaScript modules — **no build step, no dependencies, no backend**.

---

## How to run it

Because the interface uses JavaScript modules, it must be served over `http://` (opening the file directly by double-clicking will show a blank page):

```
cd /Users/santoshshakya/kiroween-ble-whisperer
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

---

## Status

- ✅ Feature complete: 6 build tasks, a review-fix pass, and a third scenario ("Check motor torque").
- ✅ 25 automated tests pass. They check internal consistency, not agreement with real devices.
- ✅ Runs fully offline, no hardware, no build step.
- ✅ Repo is public on GitHub: https://github.com/asantosh666/ble-device-whisperer
- ✅ Kiro has genuinely worked on the repo: it added the third scenario and test (commit `7a6dcd9`) and the README "How Kiro was used" section (commit `d531cde`).
- ⚠️ **Replies are simulated** and **hardware confirmation is pending** (gimbal bricked with Error 01, buds never tested).
- ⏳ **Remaining before submission:** enable GitHub Pages for the live URL, record a short demo video (shot list in `docs/demo-script.md`; it must be public on YouTube and show Kiro on screen), and fill out the Devpost form.
- ⏰ **Deadline:** Friday, December 4, 2026, 2:00 PM Pacific.
