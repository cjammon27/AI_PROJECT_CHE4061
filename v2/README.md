# Meat Process Lab v2

Open **Meat-Process-Lab-v2.html** directly in Microsoft Edge, Chrome, or another modern browser. It is a complete offline application: CSS, model, controls, charts and notes are embedded; no server, installation or network is needed to use it. External source links are optional reading only.

## What's connected

One operating console combines 4061 separations and 4071 dynamics/control:

`prepared feed + freshwater + reuse + condensing steam → heated inventory → fat/protein separation → DAF → clarified-water purge + reuse tank → heater`

Fat-rich product, protein-rich solids, DAF fat/protein skim and reuse-tank excess bleed leave the boundary. Steam adds both enthalpy and water mass. Temperature drives assumed fat melting and lumped protein denaturation/coagulation; the resulting populations affect separator recovery. Soluble/native protein is not removed by the DAF sink. Returned water carries residual fat/protein upstream and displaces an assumed mixed process-water demand; freshwater supplies the remainder. The reuse tank drains/bleeds excess rather than accumulating without bound.

**This is a hypothetical educational process, not an approved food-processing practice. Recovered water is not potable or food-contact validated.** No engineering-design, equipment-control, biological treatment, food-safety or discharge-compliance validation is claimed.

## Use the console

- **Engineering PFD:** live stream IDs S01–S14, actual H-101 / S-101 / S-102 / DAF-201 / TK-301 equipment, steam valve TCV-101, dashed TT/TIC temperature feedback, product/skim/purge branches and the full lower water-reuse loop. Color legend distinguishes process, steam, fat, protein, water and reuse. Values show actual model rates, temperature, steam gross enthalpy, purity and residual recycled contaminants. The diagram is not a generic equipment-card strip.
- **Diagram zoom/pan:** +/− change scale, Fit shows the whole sheet. At readable default scale, narrow screens scroll inside the diagram rather than stretching the document. Pan to the right-hand DAF/reuse equipment; pinch/standard browser zoom can also be used. No air-saturator equipment or unmodeled internal DAF recycle is drawn; the air-effectiveness controller is explicitly a signal.

- **Run/Pause:** 0.1 simulated min per nominal 100 ms tick; browser timing is not a real-time guarantee.
- **Step:** one 0.1-minute advance. **Advance 10 min:** 100 nominal integration steps, each reduced if needed.
- **Feed +25%:** changes feed rate without resetting inventory or controllers.
- **Reset:** restores initial inventories, time, history, controller state and inputs.
- **Temperature PI / DAF PI:** uncheck to use manual actuator fractions. PI gains and integral times are under Controller tuning.
- **Export CSV:** exports time series, parameter snapshots, all compartment/ledger states, every stream's five mass classes, mass closure and solver diagnostics. Parameter changes are recorded at their event time; duplicate timestamps represent input events, not duplicate simulation steps.
- **Model & course notes:** full equations, defaults, limitations, primary-source reading and separate 4061/4071 experiment ideas.

At startup the heater is at 55 °C with a 72 °C target. This is an assumed warm-start transient, not a steady state. All flows are kg/min; concentration is **mg/kg**, not mg/L. Water, total fat and total protein close over heater + DAF + reuse-tank storage, including condensed steam. A transient in/out difference is accumulation, not automatically a balance error.

The process-water recycle is separate from a real DAF's internal air-saturation recycle: no saturator hydraulics are resolved here. DAF air is a normalized removal-effectiveness actuator. The UI reports saturation and temperatures outside the assumed 20–95 °C regime.

## Actual numerical method

For every coupled state, solve the implicit trapezoid equation:

```
y[n+1] - y[n] = h/2 * (f(y[n], p) + f(y[n+1], p))
```

Fixed-point iteration recomputes the entire endpoint RHS until the maximum scaled endpoint residual is below 1e-11; it is not a one-pass Heun predictor/corrector. The nominal maximum step is 0.1 min. Nonconverged, negative-inventory or out-of-bounds actuator trials are rejected and halved; the solver stops rather than silently clipping material if h would fall below 1e-6 min. CN is second-order for smooth dynamics, not unconditionally positivity-preserving. Control/recycle switches can lower observed order. The UI reports the last requested advance's total substeps/rejections and worst accepted residual/iteration count.

Assumed thermal constants use a 0 °C sensible-energy reference: effective cp=3.5 kJ/(kg K), steam enthalpy=2676 kJ/kg, fat melting term=60 kJ/kg and UA=0.2 kJ/(min K). These are teaching constants, not steam-table/property-package predictions. Complete steam condensation is assumed; no boiling/flashing/pressure model. Downstream streams are idealized as cooled to 25 °C on return; downstream energy inventories and cooling duty are outside the heater thermal boundary. See notes for every split and kinetic coefficient.

## Sources and build

| File | Purpose |
|---|---|
| `Meat-Process-Lab-v2.html` | Standalone deliverable; open this |
| `model.js` | UMD-compatible numerical model, usable in Node and browser |
| `app.js` | Controls, histories, CSV and SVG plotting |
| `console.template.html` | HTML/CSS and equations/source notes |
| `pfd.html` | Inline SVG engineering PFD, legend, stream IDs and zoom/pan controls, embedded at build time |
| `build.cjs` | Embeds the exact model/app sources into the standalone HTML |
| `tests.cjs` | Core CN, conservation, transformations, control and recycle tests |
| `extended-tests.cjs` | 18 corner scenarios, independent RK4 reference/order test, full endpoint residual, disturbance tests |
| `verification.cjs` | Embedded-source identity, script syntax and offline/static checks |
| `browser_check.py` | Real headless Edge interaction, CSV and responsive tests/screenshots |
| `verify_all.py` | Rebuilds and runs v2 plus all applicable v1 regression suites; checks v1 source hashes |
| `package_and_verify.py` | Confirms tested source hashes, creates sibling ZIP, CRC-checks and byte-compares every archive member |
| `VERIFICATION.md` | Actual results and limitations |
| `numerical-results.json`, `browser-results.json`, `verification-results.json` | Machine-readable evidence |
| `desktop.png`, `operating.png`, `steady-state.png`, `mobile.png`, `notes.png` | Real browser screenshots |
| `pfd-desktop.png`, `pfd-steady-state.png`, `pfd-mobile-pan.png`, `pfd-mobile-fit.png` | Diagram-specific actual browser captures |
| `browser-export.csv` | Actual CSV downloaded during browser verification |

Build / run model tests (Node.js, no npm dependencies):

```
node build.cjs
node tests.cjs
node extended-tests.cjs
node verification.cjs
```

Browser verification on this Windows machine (uv resolves isolated Playwright; system Edge is used, no browser download):

```
uv run --with playwright python browser_check.py
```

Full reproducible verification, including sibling v1 tests when that directory exists:

```
python verify_all.py
python package_and_verify.py
```

`browser_check.py` uses `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`. Adjust that executable path on a different machine. The browser package is a development-only dependency; the HTML itself needs none. A `UV_NATIVE_TLS` deprecation warning may be printed by this environment; it is not a test failure.

## Model API / state map

`MeatModel.defaults()`, `initial(p)`, `rates(y,p)`, `derivative(y,p)`, `step(state,p,dt)`, `metrics(state,p)`, `validate(p)`, `groups(fiveClassVector)`, `cn(y,f,h)`.

State vector (`state_0` etc. in CSV):

- 0–4: heater W, Fsolid, Fliquid, Pnative, Pcoagulated, kg.
- 5: heater sensible energy, kJ.
- 6–10: DAF five-class inventories, kg.
- 11–15: reuse-tank five-class inventories, kg.
- 16/17: steam valve fraction / temperature integral fraction.
- 18/19: DAF air fraction / suspended-load integral fraction.
- 20–22: cumulative external in, W / total F / total P, kg.
- 23–25: cumulative external out, W / total F / total P, kg.

Initial H=[65,12,12,7,4] kg at 55 °C; D=[90,1,2,3,4] kg; R=[28,.2,.5,1,.3] kg. Initial total inventory=230 kg, explicitly separate from cumulative feed. `state.initial` stores initial component totals for closure. `step` returns a new state without mutating its input. Parameter validation throws on invalid fractions, nonfinite numeric inputs and invalid physical/controller times. `dt` must be >0 and <=10 min; it is internally subdivided.

The `window.Lab` read-only getters/testing interface exposes current state, parameter copy and history, plus metrics/reset/advance/historyCSV for browser verification. Source code is intentionally inspectable for classroom use.

## Design / provenance

Monitor surface, not a marketing landing page. v1's paper/forest-green palette, Georgia headings, Segoe UI body and Consolas numeric vocabulary are retained. One material-connected process flow replaces independent experiment tabs; only explanatory notes remain separate. Visual audit: no gradients, decorative icon tiles, glass effects, oversized hero statistics, or wrong-surface hero composition; retained type is intentional source fidelity. Tables scroll internally on narrow screens; the document itself is checked at 390 and 768 px.

Built with Hermes Agent (Nous Research), session-reported gpt-6.1-sol via openai-codex. Primary sources in the in-app notes support general process context and the integration method, not the assumed coefficients. No independent experimental or second-model validation is claimed. The sibling `Meat-Process-Lab` v1 application sources are preserved.
