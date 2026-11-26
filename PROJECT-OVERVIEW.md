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

Their Bluetooth "dialects" could not be more different. This project reverse-engineered both from the ground up and joined them into a single interface with one shared command pad, log, and set of guided walkthroughs — with a visible "stitched seam" motif marking where the two halves are spliced together.

The reverse-engineering is the hard part and the real value: every command byte and decoder comes from decompiling the vendors' own Android apps and confirming the frames on real hardware.

---

## What you actually do with it

1. **Pick a device profile** — Hohem, NUU Buds, or Universal.
2. **Click a guided scenario** on the right (for example, *"Switch the earbuds to a new EQ preset"*). Each step's real command bytes are sent, and the decoded reply streams into the log on the left.
3. **Or type raw hex** into the command pad (e.g. `AA 55 07 00 00 66 02 6F FF`) and hit **SEND**. Invalid hex is caught inline and never sent.

The guided cards exist so a judge who has never seen a Bluetooth protocol can follow along — every scenario explains, in plain language, what the bytes mean. Underneath, the debugger surface is the real thing: raw hex in, decoded bytes out.

---

## How it works (no hardware needed)

Normally a tool like this needs the physical gadget connected. This one doesn't. Instead it uses **virtual peripherals** — small programs that faithfully replay how the real devices behave:

- They **validate real command frames** (the same structure the gadgets expect).
- They answer with **deterministic, captured notification traces** — the actual reply bytes the real devices sent, so a replay is byte-for-byte identical every time.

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

- ✅ Feature complete — 6 build tasks plus a review-fix pass.
- ✅ 24 automated tests passing; independent code review clean.
- ✅ Runs fully offline, no hardware, no build step.
- ⏳ **Remaining before submission:** genuinely use Kiro on the repo (for the judging criterion), then update the README's "How Kiro was used" honestly; push to a public GitHub repo, enable GitHub Pages for the live URL, record a short demo video (shot list in `docs/demo-script.md`), and fill out the Devpost form.
- ⏰ **Deadline:** Friday, December 4, 2026, 2:00 PM Pacific.
