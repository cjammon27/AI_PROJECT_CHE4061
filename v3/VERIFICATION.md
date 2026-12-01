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
