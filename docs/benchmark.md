# Benchmark and roadmap

Research snapshot: 2026-11-30. Live website: https://zperiod.app/; publicly indexed page content reviewed, not hands-on browser testing. The current release advertises spectra, orbital views, molecular shapes and flame tests. Public legacy source: https://github.com/Zhilips/Zperiod (MIT); README explicitly distinguishes it from the current app. No third-party source executed or copied.

The legacy package uses Vite, ESLint, Playwright, driver.js and marked; the repo contains a local Three.js copy and separate render/UI/tool modules. Its equation balancer builds an element-by-compound matrix, solves using Gaussian elimination and verifies conservation. The new app should eventually use exact rational arithmetic plus conservation tests for balancing; do not infer current production architecture from legacy sources.

## Build order
1. Independent atlas, particle state, interactive schematic renderer, atom-building missions (prototype).
2. Validate datasets against IUPAC and NIST; add exact electron configurations for all supported elements, isotope and ion constraints, keyboard 3D controls, low-end Android performance and browser tests.
3. GPU-backed renderer with Three.js, optional orbital probability-density view, guided bonding interactions and misconception checks.
4. SS1–SS3 curriculum mapping with teachers; molecule and reaction challenges; optional teacher dashboard and saved progress.

No account system or external service in prototype. Deploy as static assets; no secrets. Do not imply curriculum approval or scientific fidelity beyond the documented model.
