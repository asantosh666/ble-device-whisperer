# Project steering

- Plain JavaScript (ES modules), no build step, no runtime dependencies.
- Self-contained demo: must run from any static HTTP host (e.g. `python3 -m http.server`) with zero hardware. ES modules do not work over file://, so never instruct users to open index.html directly.
- Protocol fidelity: command frames and decoded notifications must match the documented protocol tables (Hohem AA55, NUU Buds F7/FF). Never invent frames, and never describe simulated replies as captured from hardware.
- Keep protocols, peripherals, traces, and UI in separate focused modules.
- Never gitignore the `.kiro/` directory — it is required for Kiroween judging.
