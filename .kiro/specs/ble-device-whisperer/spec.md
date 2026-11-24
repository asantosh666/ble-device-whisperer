# Ble Device Whisperer — Spec

## Intent
A self-contained web dashboard that "speaks" two real reverse-engineered BLE protocols — the Hohem iSteady MT2 gimbal (AA55 frames) and NUU Buds (F7/FF commands on service A001) — plus a universal hex pad for unknown devices. Frankenstein theme: stitch two incompatible gadgets into one translator. The reverse-engineering work is the moat.

## Goals
- Validate real command frames (AA55 head + length + sum-of-bytes mod-256 checksum + FF terminator; F7/FF on A001) and replay captured notification traces.
- Debugger aesthetic (raw hex in, decoded notifications out, command pad, log) with guided clickable scenario cards narrating each flow for non-expert judges.
- Work fully offline, no physical hardware, instant browser load.

## Non-goals
- No backend, database, or accounts.
- No Web Bluetooth / real-device connection.
- No new reverse engineering; use the traces already captured.
- Not a general-purpose BLE tool.

## Constraints
- Plain HTML/CSS/JS, no build step, no runtime deps, single-page.
- Built with Kiro; `.kiro/` dir at repo root (specs, hooks, steering) — never gitignored.
- Public GitHub repo + MIT license; live URL via GitHub Pages.
- Demo video <3 min showing two scenarios end-to-end. Deadline Fri Dec 4 2026 2PM Pacific.
