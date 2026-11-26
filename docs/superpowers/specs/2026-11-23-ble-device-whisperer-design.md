# Ble Device Whisperer — Design

**Kiroween 2026 · Frankenstein category · solo · self-contained demo**
**Date:** 2026-11-23 · **Deadline:** Fri Dec 4 2026, 2:00 PM Pacific

## Intent & why

The project overview documents two unrelated Bluetooth Low Energy devices: a Hohem iSteady MT2 camera gimbal (AA55 framing) and NUU Buds earbuds (F7/FF commands on service A001). The protocol details come from that overview. They were not confirmed on real hardware (the MT2 is bricked, Error 01; the NUU Buds were never tested), and no vendor app was decompiled. This project turns those protocol details into a polished, self-contained web app: **one dashboard that speaks the proprietary languages of two incompatible gadgets**, letting anyone pick a device, fire hand-built hex commands, and watch decoded notifications stream back. That is the Frankenstein theme made literal — two creatures stitched into one translator — and its strength for the Innovation and Technological Implementation judging criteria is the documented protocol tables (frame structure, checksum, opcodes) implemented as tested codecs, plus a deterministic simulation that replays identically every time. It is not backed by hardware-confirmed reverse engineering.

The demo must work **entirely on its own, with no physical hardware connected**. Judges will never have the gimbal or the buds; they evaluate from the demo video, the live app URL in a browser, the GitHub repo, and the write-up. Nothing in the rules requires third-party hardware (verified from the Devpost page and Devpost's judging guides).

## Goals

- A single-page web app that demos with zero setup: open a URL, click a scenario, watch raw hex commands go out and decoded notifications come back.
- Model the documented protocol tables from the project overview (unverified on hardware): Hohem AA55 frames and NUU Buds A001 commands, validated and decoded with the documented framing rules.
- Make the documented protocol depth visible and legible to non-expert judges through a guided layer of clickable scenario cards that narrate each flow in plain language.
- Demonstrate spec-driven Kiro usage (`.kiro/` directory at repo root) for the Technological Implementation criterion.
- Produce the submission artifacts: public GitHub repo + OSS license, live GitHub Pages URL, <3-min demo video, write-up.

## Non-goals

- No backend server, database, or accounts.
- No Web Bluetooth / no live connection to physical devices in the primary path.
- No new protocol research during the build; only the two protocols already documented are in scope.
- Not a general-purpose BLE tool — it is a curated, deterministic demo of scripted simulated exchanges.

## Constraints

- Must be built with Kiro and include a `.kiro/` directory at repo root (specs, hooks, steering). **Do not gitignore `.kiro/`** — disqualification risk.
- Public GitHub repo with an open-source license; project started after Oct 30 2026.
- Live app URL required at submission; demo video <3 min, public on YouTube, showing the project working on the platform it was built for (a browser).
- Deadline Fri Dec 4 2026, 2:00 PM Pacific.

## Approaches

- **A — Pure static app with simulated device (chosen).** No backend. A "virtual peripheral" module holds device state and answers commands from scripted, simulated traces: it validates Hohem AA55 frames (length byte, sum-of-bytes mod-256 checksum, FF terminator, 20-byte chunks) and NUU Buds F7/FF commands on A001, then streams back simulated notification bytes, decoding them live. Runs from any static host; no hardware, HTTPS, or Web Bluetooth friction; deterministic and instant-loading. Best fit for a judge-facing demo.
- **B — Same + optional live Web Bluetooth mode.** Adds a real-device path (Chrome/Edge + HTTPS, device must be nearby). More code and failure surface; judges won't have the hardware, so it adds little to scoring. Rejected for v1; could be a stretch goal.
- **C — Backend relay.** Server performs protocol work, thin browser client. Overkill for a static demo, harder to host, adds moving parts. Rejected.

**A was chosen** because the primary risk in a judged demo is "does it work when they open it" — A removes every external dependency and makes the experience deterministic, while still exercising the documented framing rules in command validation and trace playback. Replies are simulated placeholders.

## The build (as decided)

**Experience / UI.** A debugger aesthetic: a command pad where you compose/send hex, a live stream showing raw request bytes and response bytes, a decoded view (battery %, ANC mode, gimbal status), and a running log. Layered on top, a **guided scenario rail** of clickable cards — e.g. "Switch EQ preset 2 → battery notification", "Pan-follow command → gimbal status" — each narrating in plain language what the command does and why it matters, so a non-expert judge can follow the story in seconds. A "Frankenstein" framing (stitched-together gadgets, one translator) on the shell/visuals.

**Virtual peripheral.** For each profile, a stateful simulator that:
- validates incoming commands against the documented framing rules (AA55 header, length, checksum, FF terminator for Hohem; F7/FF opcodes on A001 for NUU Buds);
- on a valid command, emits the corresponding simulated notification trace with realistic timing;
- supports a universal hex-pad mode that accepts arbitrary hex and responds for known opcodes.

**Trace library.** A small data module of scripted, simulated command→notification exchanges for both devices, curated into the clickable scenarios.

**Stack.** Plain HTML/CSS/JS, no build step, single-page; hosted on GitHub Pages for a free live URL. Kiro usage is shown through spec-driven development: a `.kiro/` folder containing specs, hooks, and steering docs, plus the write-up describing how Kiro was used. The absence of a framework is intentional — it keeps the demo instantly runnable.

**Demo video.** A <3-min scripted recording walking two scenarios end-to-end (one per device), showing command → validation → streamed + decoded notification, and briefly the universal hex pad.

## What's left to the builder

Turn this into an implementation plan (writing-plans), then build: the static app (shell, debugger UI, guided scenario rail), the two protocol simulators + trace library, the `.kiro/` artifacts and OSS/license/GitHub Pages setup, and the demo-video script. No new protocol research; use the protocol facts in the project overview.
