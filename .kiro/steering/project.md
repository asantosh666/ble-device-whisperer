# Project steering

- Plain JavaScript (ES modules), no build step, no runtime dependencies.
- Self-contained demo: must run from file:// or any static host with zero hardware.
- Reverse-engineering fidelity is the moat: command frames and decoded notifications must match the real captured traces (Hohem AA55, NUU Buds F7/FF).
- Keep protocols, peripherals, traces, and UI in separate focused modules.
- Never gitignore the `.kiro/` directory — it is required for Kiroween judging.
