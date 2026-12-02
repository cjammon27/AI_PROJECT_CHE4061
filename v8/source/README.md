# Water reclamation from fat and solids separation · v3

**Open `START-HERE.html`** in Chrome or Edge. It is fully self-contained and works offline with JavaScript enabled; when a preview blocks scripts, a static sample view remains visible. No install, server, account, or network is required. The external links inside the explanations are optional reference reading.

## What changed from the supplied v2

This focused v3 is a **new standalone teaching demonstration**, not a reskin of the large v2 heat/separator/reuse simulation. It narrows to the fat/protein top skim and the water-rich bottom outlet of a DAF storage/flotation tank. First controls are editable water/fat/protein feed mass percentages, automatically normalized to 100%. A vessel cutaway depicts bubbles, surface skimmer, clarified outlet, and a conceptual air saturator/recycle. It includes tank concentration histories, outlet trends, top/bottom component ledger, temperature and air inputs, a cool-feed comparison control, and 4061/4071 explanations.

## Run / reproduce

- Open `START-HERE.html` directly. It loads the base teaching example and calculates its first 20 simulated minutes so the graphs are populated. Choose another **Example data** preset to start a fresh 20-minute run, or edit a composition input and press **Advance 10 min**. Feed changes instantly, but tank inventory responds over time. **Reset** returns to time zero and the base inputs.
- If Node is available: `node tests.cjs` checks conservation, dynamic response, limits, and counterfactuals.
- Rebuild the standalone page after editing model/app/template: `node build.cjs`.
- Browser interaction was checked on desktop and phone viewport with the offline file; no browser dependency at runtime.

## Engineering basis and warnings

Feed basis kg/min; composition is **mass %**. Tank concentrations and outlet contaminant concentrations are **mg/kg**, not mg/L. State inventories: water, fat, floatable protein/solids and soluble protein (kg); one tank temperature (°C). Initial state [87, 8, 2.75, 2.25] kg and 24 °C; inputs default to 10 kg/min and 87/8/5 mass %, heated feed 55 °C, air effectiveness 0.8, floatable protein 0.55 and drain time scale 10 min. The initial condition is an assumed transient, not steady state. Values and rate constants are teaching assumptions, not experimental validation. The equations are shown in the page and source `model.js`.

The mass model has external feed, top skim and bottom drain. A pressurized air-water recycle is drawn for physical explanation **but deliberately omitted from the mass balance** because it would be internal and need its own hydraulics, gas dissolution and bubble distribution. The heating estimate uses an assumed 3.5 kJ/(kg K) sensible heat capacity and excludes heat loss, fat phase change and saturator duty. Air effectiveness is not pressure; top soluble protein capture is zero. Water purity is only water/total bottom mass and does not prove safe reuse. Actual treatment design needs measured feed characterization, coagulation/temperature trials, air-solubility and bubble sizing, controls, microbiology, discharge criteria and safety review. Heating can reduce gas solubility, so the illustration does **not** prescribe a hot DAF.

### Class connection

CHE 4061: component mass balances, phase behavior, Henry-law gas solubility, selectivity and bubble attachment. Relative volatility belongs to vapor-liquid separation, **not** direct DAF fat flotation. CHE 4071: accumulation, dynamic state versus input, feed and temperature disturbances, limiting cases. These are generic course-topic mappings; Conner's/Carlos's specific lecture notes were not in the uploaded archive. No claim of instructor approval or assignment rubric compliance is made.

### Technical references consulted (optional links, not imported assets)

1. US EPA, *Guidance for NPDES Compliance Inspectors: Inspection of Sludge Treatment Unit Processes*, section “Dissolved Air Flotation Thickening”, https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=91019GP7.TXT — pressure release, bubble attachment, flotation and skimming.
2. OpenStax, *Chemistry 2e*, §11.3, https://openstax.org/books/chemistry-2e/pages/11-3-solubility — Henry's law and temperature dependence of gas solubility.
3. MIT OpenCourseWare, 2.43 Lecture 16 (2024), https://ocw.mit.edu/courses/2-43-advanced-thermodynamics-spring-2024/resources/mit2_43_s24_lec16_pdf/ — relative volatility in vapor–liquid equilibrium/distillation.
4. *Development of Plant-Based Adipose Tissue Analogs: Freeze-Thaw and Cooking Stability of High Internal Phase Emulsions*, experimental research, https://pmc.ncbi.nlm.nih.gov/articles/PMC9777884/ — beef adipose tissue softening on heating as fat crystals melt (an example, not measurement of Conner's feed).

## Contents

- `START-HERE.html`: tested offline deliverable, embedded model/app.
- `index.template.html`, `model.js`, `app.js`, `build.cjs`: editable source.
- `tests.cjs`: Node numerical regression checks.
- `preview-fallback.test.cjs`, `visual-integrity.test.cjs`: static-preview and layout-source checks.
- `VERIFICATION.md`: actual test evidence and limitations.

Generated for Conner's v3 request, using the supplied v2 archive as background only. It does not include v2 reports/screenshots/old ZIP duplicates, private course materials or invented measurements.

## Small UI revision

The v3 UI revision keeps the same model and layout style. It removes the CSV button, shortens the on-screen text, makes the process and cooling illustrations fit phone widths, and separates the tank chart axes so the smaller fat/protein concentrations are readable alongside water. The JavaScript charts remain self-contained and work offline; no new library or Java runtime is needed.

## Graphs and example data

The chart panels now use the available width, draw every recorded intermediate sample as a measured-in-the-model line (no decorative smoothing), label separate axes and units, and show exact values when you hover or use Left/Right arrow keys on a focused graph. The right axis shows water concentration in the tank plot and bottom water mass purity in the outlet plot. The plotting code is plain JavaScript/SVG embedded in the standalone HTML; no Java runtime, CDN, or downloaded chart library is required.

| Preset | Feed water / fat / protein (mass %) | Heated feed |
|---|---:|---:|
| Base example | 87 / 8 / 5 | 55 °C |
| More fat | 75 / 20 / 5 | 55 °C |
| More protein | 75 / 7 / 18 | 55 °C |
| Room-temperature feed | 87 / 8 / 5 | 22 °C |

These are **assumed teaching cases**, not measured data from Conner's process. Preset selection resets the tank to the same assumed initial state before calculating 20 minutes. A later manual input change keeps the current tank inventory and marks the scenario custom.

## This visual revision

Only the two existing illustrations were replaced: a more detailed, responsive flotation-tank cross-section and a more carefully drawn cool-versus-conditioned comparison. The first shows a feed, inlet baffle, bubble release, surface scraper/skim, water-rich outlet and an explicitly **unmodeled** internal recycle. Its feed/skim/bottom flow annotations update with the live simulation. The second remains a conceptual comparison, not a micrograph or a measured phase diagram. No new section was added. The yellow disclaimer box was removed; a short mass-basis clarification remains next to the purity metric.

If a document preview disables JavaScript, `START-HERE.html` now displays the precomputed **base-example at 20 min** in its inputs, KPIs, both charts and diagram labels instead of empty fields and a permanent loading message. Mobile gets a separately scaled static chart. These are static until opened in a normal browser with JavaScript enabled; the file still works offline.

## Arrow clearance refinement

The process drawing keeps the same content and two responsive SVG compositions. Fixed-size, compact arrowheads replace stroke-scaled markers; arrows adjacent to the recycle pump and saturator were moved onto unobstructed pipe segments. The skim arrow clears its trough, the outlet arrow clears the recycle tee, and the bubble-release arrow stops before the bubbles. `node arrow-clearance.test.cjs` checks those placements.

## Version 4: two-page site

Open `START-HERE.html` for the existing water-reclamation demonstration. Its header opens `HEAT-DIFFUSION.html`, the new independent CHE 4071 1-D axial-metal heat-equation page. The second page uses `heat-model.js` (included), with a reproducible `node heat-model.test.cjs` regression. Keep these files together when sharing; the second page is not a standalone single HTML. Both pages work offline except for optional lecture links. The second page incorporates the five HW2 questions supplied by Carlos and is grounded in local course Lecture 11–12 study materials; it does not reproduce or claim to have watched a separate Carlos homework video. The pipe depiction is a bar/axial-strip analogy, not radial conduction or a coupled DAF thermal model. Original v3 source files are retained in this new copy; no existing download was overwritten.

## Version 5 follow-up

The project-description page now links directly to the heat-diffusion exercise. The visible "Source and scope" card was removed as requested; scientific limits remain documented here rather than concealed. The original supplied `HeatDiffusion_CrankNicolson.ipynb` is preserved unaltered. Page 2 displays its numerical/plotting cells and has a one-click preset that uses N=50, dx=0.01 m, alpha=1e-4 m²/s, dt=0.1 s, left/right 40/100 °C, interior 20 °C, and 10,000 Crank–Nicolson steps. It graphs six selected profiles; the original notebook graphs every 20 steps. `notebook-fixture.json` contains sampled output vectors extracted from the notebook’s saved Plotly figure, and `notebook-parity.test.cjs` compares every spatial node against the browser solver at 1, 21, 201, 2001 and 9981 steps (tolerance 1e-9 °C). No notebook cell was executed: its first code cell downloads and runs remote content. The example packed-bed reactor page was not supplied, so its exact format could not be matched; this revision keeps the established two-page layout pending that reference.

## Version 6: matching the other site (part 1)

The example format is **page 1 of this same Conner water-reclamation site**, not an external packed-bed site. Page 2 now shares its brand/course header, governing title, typography, top action row, status, sticky left inputs, three KPI tiles, process-picture panel and chart-card rhythm. Its process picture is a color-encoded axial metal strip driven by the numerical state. The earlier README statement about a missing packed-bed example is superseded by this clarification. The original notebook reference, five worked questions and independent model tests remain.

## Version 7: graph, not code listing

Conner clarified that the notebook code should **calculate a graph**, not appear verbatim. The original .ipynb remains available only as an editable source file in this project, not as a page-2 code panel or page download. Page 2 now precomputes the notebook case on load with the same tridiagonal Crank–Nicolson update and its exact plotting cadence: initial curve plus one curve at steps 1, 21, …, 9981 (501 in total). The page highlights five of them so the history remains readable. `Apply notebook example` loads the same parameters into the interactive model and advances it through 10,000 steps. The source-level numerical parity test matches saved notebook output to within 1e-9 °C at five sampled steps. Standalone v7 exports are self-contained HTML; no external notebook setup cell is executed. Earlier version descriptions of a visible code panel are historical and superseded.

## Version 8: clear pipe cutaway

Conner’s feedback showed the former green rectangle was not recognizable as a pipe. Page 2 now depicts a hollow metal pipe in longitudinal cutaway; the metal wall uses computed node temperatures, left/right annular rims show their exact imposed endpoint temperatures, and an x-position ruler replaces the misleading right-pointing arrow. Blue means cooler metal and orange hotter metal, with numeric legend and endpoint labels. The empty bore has no modeled fluid flow; the numerical equation is 1-D axial conduction, not a radial wall or fluid model. A phone-width axis label sits below the drawing. The notebook-driven history graph and five homework questions remain intact. The original v7 files remain untouched.
