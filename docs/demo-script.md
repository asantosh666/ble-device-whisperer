# Demo video script (< 3 minutes)

Goal: show the project working end-to-end, with the two unrelated protocols visibly stitched into one tool. Judges watch the video to understand the project and (often) open the live URL afterward. Keep it under 3 minutes — nothing after 3:00 is watched.

## Setup (before recording)
- Open the live app URL (GitHub Pages) in Chrome — a clean tab, zoom ~100%.
- Have the command pad and scenario rail both visible.
- Record at 1080p, browser chrome visible, with system audio or a clear voiceover.

## Shot list

### 0:00–0:15 — Hook
Show the masthead: **BLE DEVICE WHISPERER — two gadgets, one translator**.
Narrate: *"This tool speaks the private Bluetooth languages of two gadgets that have nothing in common — a camera gimbal and a pair of earbuds. The protocols come from my project notes, and the device replies are simulated. No hardware needed."*

### 0:15–1:15 — Scenario 1: Hohem gimbal (AA55 frames)
Click the **"Wake the gimbal & check its mode"** card. Let the log stream.
Narrate: *"The gimbal talks in frames that start with AA55, carry a length, a checksum, and an FF terminator. We send a valid status request — and it answers with its current mode. Watch the raw bytes go out and the decoded notification come back."*
Point at the checksum in the outgoing hex: *"Get one byte of that checksum wrong and it rejects the frame."*

### 1:15–2:15 — Scenario 2: NUU Buds (F7/FF on service A001)
Click the **"Switch the earbuds to a new EQ preset"** card. Let the handshake, then the EQ command, stream.
Narrate: *"The earbuds are a completely different dialect — fixed opcodes on GATT service A001. First a handshake, then a command to switch EQ preset. The status notification reports what actually changed. Five hidden curves the app never tells you about."*

### 2:15–2:45 — Command pad + error path
Type a valid hex frame in the pad and hit **SEND** — show it decoded. Then type deliberately invalid hex (e.g. `ZZ 12`) and hit **SEND**.
Narrate: *"You can also hand-type raw frames. Invalid bytes are caught inline and never sent."*

### 2:45–3:00 — Close
Narrate: *"Two incompatible protocols, one translator — and it all runs in the browser. Built with Kiro using spec-driven development."* Hold on the final frame.

## Notes
- Each scenario runs deterministically from simulated replies (not captured from real hardware), so the replay is identical every time, so the video always matches what a judge sees at the live URL.
- **Show Kiro on screen** at some point: open `.kiro/specs/ble-device-whisperer/spec.md`, a hook, or `.kiro/steering/project.md` in Kiro.
- Say plainly in the video that replies are simulated and hardware confirmation is pending.
- Don't exceed 3:00. If anything, cut the command-pad segment before trimming the two scenario walkthroughs — those are the core of the story.
- Upload to YouTube as **public** (not unlisted), then paste the URL into the Devpost "demo video" field.
