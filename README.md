# Atomica Lab
An original, dependency-free prototype for secondary-school chemistry. Explore a 118-element periodic atlas and construct atoms and ions with a manipulable 3D-coordinate shell model.

## Run
From the project folder, run `python -m http.server 8000`, then open http://localhost:8000. No installation or API keys are required. On Windows, `py -m http.server 8000` also works. Run `npm test` with Node.js 20+ for the model checks.

## Scope
All 118 elements have names, symbols, numbers and grid locations. Only the first 20 elements have introductory atom models. Neutrons default to a selected integer isotope mass number, not average atomic weight. Shell populations use an introductory 2/8/8/2 filling convention; arbitrary particle configurations are hypothetical, not claims of physical stability or accurate excited-state/ion configurations. The renderer projects 3D coordinates onto Canvas 2D and is not a quantum simulation. Orbit paths, sizes and distances are schematic. Broad table families are illustrative, not a definitive classification of superheavy elements.

## Architecture
`src/elements.js` element catalogue; `src/atom.js` pure science state and missions; `src/scene.js` projection and interaction; `src/app.js` UI orchestration. Tests use the built-in Node test runner.

See `docs/benchmark.md` for the research and roadmap. No code or graphics from Zperiod are incorporated.
