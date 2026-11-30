# Verification — Meat Process Lab v2

Verified by real execution at `2026-11-30T14:24:15.603627-05:00`. All **8 build/test commands passed**. No fabricated API data, test results or screenshots are used.

## Numerical evidence

- The scalar decay identity matches implicit trapezoid exactly (not explicit Heun); scalar refinement demonstrates second order.
- The full coupled process has an independently recomputed endpoint residual of **1.197e-12** (scaled), below 1e-11.
- Coupled process error reduction at h=0.1 → 0.05 min against an independent fine-step RK4 reference: **4.006681** (second order ≈4; RK4 exists only in tests).
- **18 corner scenarios × 60 simulated minutes**: recycle 0/.35/.85, manual-off/manual-full/PI actuation, lean/fat-rich feeds. Finite states, nonnegative inventories, actuator bounds, exact demand split and instantaneous/integrated component balances checked each step.
- Worst water/fat/protein integrated closure across the scenario grid: **1.057e-11 kg**.
- Worst accepted scaled implicit residual across the grid: **9.992e-12**.
- Separate 120-minute default checks verify temperature and DAF PI convergence, true contaminant recycle, freshwater displacement, overflow bleed, steam/no-steam and recycle/no-recycle counterfactuals.
- A deliberately stiff DAF residence time causes rejected trials and step reduction; accepted inventories stay positive without mass clipping.
- A +25% feed step at 120 min retains inventories; at 240 min temperature is **72.00000000 °C**, against a 72 °C PI target.
- Invalid composition, nonfinite/out-of-range parameters, zero feed/demand and saturated targets are covered.

## Actual browser verification

Headless Microsoft Edge loads the standalone file through `file://`, with **zero HTTP runtime requests** and **zero uncaught page errors**.

**28 named browser checks passed:**

- offline local-file startup
- integrated console
- engineering PFD / 14 live streams
- unique IDs / visible product and recycle labels
- equipment tags / dashed temperature-control instrumentation
- PFD zoom and fit controls
- PFD text inside drawing sheet
- PFD live feed-rate updates
- mobile PFD internal pan and fit
- initial chart state markers
- step
- advance
- aggregate CN diagnostics
- disturbance
- manual steam dynamics
- PI mode and setpoint
- recycle shutdown/freshwater replacement
- mass balance
- run/pause
- CSV download
- notes
- reset
- manual DAF air dynamics
- 120-minute dual PI tracking
- invalid composition guard
- 390px/768px overflow
- no page errors
- zero network requests

The browser actually downloaded `browser-export.csv` with **815 data rows** in this run. Run/pause wall-clock scheduling can change that row count slightly on reruns. The test asserts a real CSV download and more than 100 rows, not a fabricated exact count.

Responsive console and notes were checked at 390×844 and 768×844: no horizontal document overflow. Wide stream tables scroll inside their own container. Desktop screenshots are 1440 px wide; mobile is 390 px wide.

Screenshots produced by the test:

- `desktop.png` — initial console, warm-start states visible on charts.
- `operating.png` — post-disturbance/manual/PI/recycle-shutdown experiment.
- `steady-state.png` — default connected loop after 120 model minutes; both PI targets verified.
- `mobile.png` — responsive 390 px console.
- `notes.png` — actual in-app equations and assumptions.
- `pfd-desktop.png`, `pfd-steady-state.png` — engineering PFD at warm start and 120 minutes, with all live rates and directional arrowheads.
- `pfd-mobile-pan.png`, `pfd-mobile-fit.png` — readable-scale internal mobile pan and whole-sheet overview.

The SVG PFD has 14 numbered material streams, model-consistent H-101/S-101/S-102/DAF-201/TK-301 symbols, a drawn TCV-101 valve, TT/TIC dashed temperature feedback, and separate dashed DAF air-effectiveness control. No unmodeled internal pressurized DAF air-recycle loop or cooler is invented. Browser checks cover equipment tags, live product/recycle/feed rates, unique DOM IDs, text bounds within the drawing sheet, functional zoom/Fit and mobile internal scrolling without document overflow. Screenshots were visually inspected for diagram readability, rates and arrowheads.

## Source and regression checks

- Standalone HTML embeds `model.js` and `app.js` byte-for-byte; both embedded scripts compile.
- No remote CSS/JS/runtime dependencies; external hyperlinks are source reading only.
- Original v1 model tests, 198-case separation/PI verification and legacy browser tests all pass.
- Original v1 application/test/README source SHA-256 values match before and after the full regression run; see `verification-results.json`. The legacy browser test refreshes only its own generated screenshots, not application sources.
- `tests.cjs`, `extended-tests.cjs`, `verification.cjs` and both browser scripts produced their actual outputs in `verification-results.json`.

## Test-first history and design audit

Observed failing checks preceded implementation of: the implicit CN solver; connected heating/separation/DAF material model; bounded process stepping/control/recycle; physical reuse overflow; feasible default DAF target; standalone console; initial chart-state markers; and aggregate 10-minute solver diagnostics. New PFD checks were also observed failing before adding the engineering diagram and zoom controls; a duplicate SVG marker/text-ID defect was reproduced by a failing browser test and fixed before final screenshots. Every slice was rerun to green. Independent legacy tests remained green. Extended existing-behavior tests were then added to broaden coverage.

The Monitor composition preserves v1's restrained paper/forest-green palette and typography; it does not use a marketing hero. Visual screenshot review found no clipping or page overflow. The initial single-point chart display was improved to show visible markers. Anti-slop audit: 0/10 active tells; the inherited body type is intentional source fidelity, not an unconsidered default.

## Limitations — not claimed as verified

This is numerical and interface verification, **not experimental validation**. Coefficients are assumed. Complete condensation, effective properties, lumped protein denaturation/coagulation and cooled return water are idealizations. Only the heater has an energy state; downstream cooling duty is outside the thermal boundary. Air-saturation internals and actual DAF sizing are not modeled. Recovered water is not potable or food-contact validated. Physical operation outside the assumed thermal domain, production deployment, browser/accessibility certification and compliance are not claimed.

Environment emitted a `UV_NATIVE_TLS` deprecation warning; it did not prevent any test. Playwright was provided through uv because it is not installed in the base Python environment. The app itself remains dependency-free.
