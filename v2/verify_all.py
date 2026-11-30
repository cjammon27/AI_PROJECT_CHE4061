"""Build and exercise the actual artifact; keep exact output as evidence."""
from pathlib import Path
import subprocess,json,hashlib,datetime,sys
root=Path(__file__).resolve().parent
legacy=root.parent/'Meat-Process-Lab'
source_names=['Meat-Process-Lab.html','model.js','tests.cjs','verification.cjs','browser_check.py','README.md']
def hashes():return {n:hashlib.sha256((legacy/n).read_bytes()).hexdigest() for n in source_names if (legacy/n).exists()}
before=hashes()
commands=[['node','build.cjs'],['node','tests.cjs'],['node','extended-tests.cjs'],['node','verification.cjs'],['uv','run','--with','playwright','python','browser_check.py']]
if legacy.exists():commands += [['node',str(legacy/'tests.cjs')],['node',str(legacy/'verification.cjs')],['uv','run','--with','playwright','python',str(legacy/'browser_check.py')]]
results=[]
for command in commands:
 r=subprocess.run(command,cwd=root,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
 row={'command':command,'returncode':r.returncode,'stdout':r.stdout.strip(),'stderr':r.stderr.strip()};results.append(row)
 print(('PASS' if r.returncode==0 else 'FAIL')+' '+' '.join(command),flush=True)
 if r.returncode:
  print(r.stdout,r.stderr);(root/'verification-results.json').write_text(json.dumps({'passed':False,'results':results},indent=2),encoding='utf-8');sys.exit(r.returncode)
after=hashes();assert before==after,'v1 source changed during verification'
numeric=json.loads((root/'numerical-results.json').read_text());browser=json.loads((root/'browser-results.json').read_text())
result={'verified_at_local':datetime.datetime.now().astimezone().isoformat(),'passed':True,'suite_count':len(results),'legacy_sources_unchanged':before==after,'legacy_source_SHA256':after,'v2_source_SHA256':{name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in ['Meat-Process-Lab-v2.html','model.js','app.js','pfd.html','console.template.html','build.cjs','tests.cjs','extended-tests.cjs','verification.cjs','browser_check.py','verify_all.py','README.md']},'results':results}
(root/'verification-results.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
text=f'''# Verification — Meat Process Lab v2

Verified by real execution at `{result['verified_at_local']}`. All **{len(results)} build/test commands passed**. No fabricated API data, test results or screenshots are used.

## Numerical evidence

- The scalar decay identity matches implicit trapezoid exactly (not explicit Heun); scalar refinement demonstrates second order.
- The full coupled process has an independently recomputed endpoint residual of **{numeric['direct_endpoint_residual']:.3e}** (scaled), below 1e-11.
- Coupled process error reduction at h=0.1 → 0.05 min against an independent fine-step RK4 reference: **{numeric['coupled_CN_order_ratio']:.6f}** (second order ≈4; RK4 exists only in tests).
- **{numeric['scenario_count']} corner scenarios × {numeric['scenario_minutes']} simulated minutes**: recycle 0/.35/.85, manual-off/manual-full/PI actuation, lean/fat-rich feeds. Finite states, nonnegative inventories, actuator bounds, exact demand split and instantaneous/integrated component balances checked each step.
- Worst water/fat/protein integrated closure across the scenario grid: **{numeric['worst_component_closure_kg']:.3e} kg**.
- Worst accepted scaled implicit residual across the grid: **{numeric['worst_scaled_residual']:.3e}**.
- Separate 120-minute default checks verify temperature and DAF PI convergence, true contaminant recycle, freshwater displacement, overflow bleed, steam/no-steam and recycle/no-recycle counterfactuals.
- A deliberately stiff DAF residence time causes rejected trials and step reduction; accepted inventories stay positive without mass clipping.
- A +25% feed step at 120 min retains inventories; at 240 min temperature is **{numeric['temperature_after_feed_step']:.8f} °C**, against a 72 °C PI target.
- Invalid composition, nonfinite/out-of-range parameters, zero feed/demand and saturated targets are covered.

## Actual browser verification

Headless Microsoft Edge loads the standalone file through `file://`, with **zero HTTP runtime requests** and **zero uncaught page errors**.

**{len(browser['checks'])} named browser checks passed:**

'''+''.join('- '+c+'\n' for c in browser['checks'])+f'''
The browser actually downloaded `browser-export.csv` with **{browser['csv_rows']} data rows** in this run. Run/pause wall-clock scheduling can change that row count slightly on reruns. The test asserts a real CSV download and more than 100 rows, not a fabricated exact count.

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
'''
(root/'VERIFICATION.md').write_text(text,encoding='utf-8')
print(json.dumps({'passed':True,'suites':len(results),'browser_checks':len(browser['checks']),'corner_scenarios':numeric['scenario_count'],'worst_closure_kg':numeric['worst_component_closure_kg'],'CN_order_ratio':numeric['coupled_CN_order_ratio'],'legacy_sources_unchanged':before==after}))
