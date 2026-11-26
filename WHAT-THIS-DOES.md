# What this project does — the short version

**BLE Device Whisperer** is a small website for a hackathon (Kiroween 2026, Frankenstein category). Think of it as a "universal translator" for Bluetooth gadgets.

## The one-sentence idea
It imitates the Bluetooth "dialects" of two totally unrelated gadgets — a camera gimbal and a pair of earbuds — and lets you send them commands and watch their replies, all from a web page. No physical device needed.

## Why it's a "Frankenstein"
The two gadgets have nothing in common and speak completely different protocols:
- The **Hohem gimbal** talks in frames that start `AA 55`, with a length, a checksum, and an `FF` end byte.
- The **NUU Buds** use fixed command codes (like `FF 02 01 00` to say hello, `F7 02 ...` to change the equalizer).

The project stitches both into one tool. Visually it even has a "stitched seam" between the two halves. That's the Frankenstein theme: two incompatible things joined into one working creature.

## What you actually see / do
1. Pick a device: **Hohem**, **NUU Buds**, or **Universal** (raw hex).
2. Click a guided "scenario" card, like *"Switch the earbuds to a new EQ preset"*. It plays out step by step in a log: the command bytes go out, and the gadget's decoded reply comes back.
3. Or type raw hex yourself in the command pad and hit SEND. Bad input shows a clear error.

The left side is a debugger-style log (raw hex in, decoded meaning out). The right side is the guided scenario list. The guided cards exist so a judge who has never seen a Bluetooth protocol can follow along in plain language.

## Why it needs no hardware
Instead of connecting to a real gimbal or earbuds, the site uses "virtual peripherals" — little programs that imitate the devices using the protocol details in `PROJECT-OVERVIEW.md`. Nobody decompiled the vendors' apps and no frames were confirmed on real hardware: the gimbal is bricked (Error 01) and the earbuds were never tested. The replies are simulated placeholder bytes, not captured traces, and hardware confirmation is still pending. They are deterministic, so the demo looks identical every time and works on any laptop with just a browser.

## How to run it
```
cd /Users/santoshshakya/kiroween-ble-whisperer
python3 -m http.server 8000
```
Then open **http://localhost:8000**. (Don't double-click `index.html` — the page uses JavaScript modules that need a local server.)

## Status
- Finished and tested: 25 automated tests pass. They check internal consistency, not agreement with real devices.
- The repo is public on GitHub: https://github.com/asantosh666/ble-device-whisperer
- Kiro has genuinely worked on it: a third scenario and test (commit `7a6dcd9`) and a README section (commit `d531cde`).
- Replies are simulated and hardware confirmation is pending.
- Still to do before the Dec 4 deadline: turn on GitHub Pages for a live link, record a <3-minute demo video (shot list in `docs/demo-script.md`; public on YouTube, with Kiro on screen), and fill in the Devpost submission.
