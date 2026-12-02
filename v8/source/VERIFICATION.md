# Verification — in-place visual revision

`START-HERE.html` SHA-256: `2c3f736b6ee42903fa21d67aadad8cebe704c9d0e51f16147b2338daf2aa72e7`. The numerical `model.js` is byte-for-byte identical to the prior graph-and-preset ZIP. Earlier ZIPs and uploaded files were not changed. No software, fonts, or image assets were downloaded or installed.

- `node --check app.js`, `node build.cjs`, `node tests.cjs`, `node preview-fallback.test.cjs`, `node visual-integrity.test.cjs`: passed. The numeric regression reports 92.97272739458714% bottom water mass fraction at 120 min and maximum integrated component residual 6.298250809777528e-11 kg.
- The original seven page sections remain seven. Both old cartoon illustrations and the yellow banner are removed; the existing process and phase sections remain, with offline SVG replacements.
- Chromium with JavaScript: initial base run shows 20 simulated minutes and populated charts. Changing the feed input to 12 kg/min updates the process label to 12.00 kg/min, preserves the tank history and marks the preset custom; Reset restores 10.00 kg/min and time zero. The protein-rich preset changed skim to 1.033 kg/min and the bottom annotation to 9.00 kg/min / 84.20% water at 20 min; advancing 10 min moved time to 30 min.
- Chromium with scripts disabled reproduced the supplied symptom (indefinite “Loading model…”, empty inputs and blank charts) on the prior page. This revision instead shows the 20-minute example, input 87% water, 12 chart paths and a clear static-preview status. At 390 px, each mobile static chart renders three traces with legible axes and no horizontal document overflow. The interactive mobile page also has no overflow and hides the static duplicate after initialization.
- The new DAF illustration was inspected at 958 px layout width and at 390 px phone width. At 958 px it switches to the legible narrow composition instead of shrinking a 1040-unit figure to illegible labels; at 390 px the SVG fits within the card. The phase illustration stacks at phone width.

This is illustrative teaching material. Preset performance, the recycle path, and the cool/warm structural comparison are not measurements or a validated treatment design.

## Arrow-clearance follow-up

`node arrow-clearance.test.cjs`: passed. Mobile and wide-screen diagrams were inspected in a real Chromium browser after the edit (390 px and 1600 px viewports, no document overflow). The skim arrow no longer sits on the trough, the bottom arrow clears the recirculation tee, the pressure-release arrow stops before its first bubble, and recycle direction is shown along open pipe instead of pointing into the pump or saturator. Model, graph logic and page section count remain unchanged.

## Version 4 verification (December 2026)

- New `heat-model.test.cjs`: FTCS and Crank–Nicolson converge toward the same fixed-end linear steady profile; constant-profile invariant; unstable FTCS grows at q=0.75 while CN stays bounded; invalid grid/scheme rejected. Passed.
- Existing v3 numerical, arrow-clearance, static-preview and visual-integrity tests passed against the copied v4 source.
- A real Chrome `file://` run of the **extracted ZIP** opened page 1, followed its header link to page 2, loaded `heat-model.js`, showed five homework questions and two SVG plot traces. FTCS advanced, the unstable preset grew at q=0.75, and CN stayed bounded at that q. At 390 px viewport width, document scrollWidth matched viewport width.
- Scope: existing page 1 remains the same simulation. Page 2 is axial-bar heat diffusion only; no radial pipe-wall equation or coupling to flotation. The source used was the locally archived HW2 prompt and Lecture 11–12 material; a separate Carlos HW2 recording was not provided.

## Version 5 follow-up

The attached notebook’s embedded Plotly output was inspected without executing its external setup cell. Six profile vectors were extracted from the stored output, and the JS solver matched all 50 nodes at the five nonzero sampled steps to within 5e-12 °C (test threshold 1e-9 °C). The 10,000-step browser run reached t=1000 s and displayed six snapshots. The exact reference for the named packed-bed reactor page was not supplied, so visual format parity with that page is not verified.

## Version 6 layout verification

Chrome `file://` page 2 showed the matched header/actions/KPI/process-picture/plot arrangement. One time step changed the calculated pipe colors and elapsed-time KPI; the 10,000-step notebook preset updated 49 pipe bands, six saved profiles, center temperature and q. At 390 px viewport width document scrollWidth matched innerWidth. All six numerical and legacy site tests passed.

## Version 7 graph verification

A real Chrome file-page run generated 501 SVG temperature profiles on load, with the notebook panel containing neither a rendered code listing nor a notebook download link. The plotted last step is 9981 (998.1 s) as in the notebook, while the interactive preset integrates all 10,000 steps (1000 s). Numerical parity with five vectors saved in the original notebook passed to <5e-12 °C maximum deviation.

## Version 8 diagram review

Two subagents reviewed implementation and scientific comprehension. The first spec review rejected gray endpoint rims and a hidden phone axis; implementation was revised to use node-centered wall temperatures, rim colors driven from exact endpoint nodes, and a visible mobile x-axis label. Regression `node heat-diagram-v8.test.cjs` exercises geometry and source contracts; browser reset/20-step/reversed/equal endpoint cases were captured at desktop and 390px. Independent spec re-review passed after endpoint and uniform-legend corrections; code-quality review is pending.
