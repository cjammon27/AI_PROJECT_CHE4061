# Practice take 2: AI critique (presenting order and audience understanding)

**Reviewer:** Claude (Anthropic), via Claude Code. **Material:** [transcript.md](transcript.md) (5:07 audio). The focus Connor asked for: the order things are presented in, and how well a classmate or the instructor will follow.

## Verdict

There's a big step up from the first take. Real course content (heat diffusion, explicit vs Crank-Nicolson, von Neumann stability) now fills about 4 of the 5 minutes, and that's what graders want. The main problem is **order**. The talk shows *results* (0:50 to 2:11) before it says *what problem is being solved*. It states the governing equation only at 2:11, then switches between two numerical schemes without naming the switch. A listener sees curves before they know the bar's length, boundary conditions or starting temperature, so the graphs don't mean much yet. The AI part, which the rubric centers on, gets only the last 50 seconds.

## Order: what happens now vs what an audience needs

| Now | Time | Problem |
|---|---|---|
| Title / topic | 0:00 to 0:33 | Fine, but it calls the method "the Crank-Nicolson *equation*" (it's a numerical *method* for the heat equation) |
| Results on the website | 0:50 to 2:11 | Shown before the setup, so viewers don't know what the curves mean |
| Governing equation + assumption | 2:11 to 2:22 | This is the foundation and should come first |
| Explicit update formula | 2:32 to 3:13 | Never named as "explicit / FTCS", so it sounds like you're describing Crank-Nicolson |
| Stability r > 0.5 | 3:22 | The listener doesn't know what r is |
| Crank-Nicolson, unconditionally stable | 3:35 to 4:06 | The payoff, but it isn't tied back to the graphs |
| AI process | 4:12 to 5:03 | Rushed, and the rubric's main focus |
| Close | 5:03 | Abrupt, with no summary |

**Recommended order** (each step answers the question the previous one raises):

1. **Hook and framing (20 s):** "This is an AI project exploring what AI can build for a numerical-methods problem from CHE 4061: transient heat conduction in a metal bar."
2. **Physical problem (30 s):** bar length, material (or α value), initial temperature, boundary temperatures, and how long you simulate (1000 s). Show the setup inputs on the site.
3. **Governing equation (20 s):** ∂T/∂t = α ∂²T/∂x², with constant α as the key assumption.
4. **Explicit method first (40 s):** name it ("forward-time, centered-space"), say the new temperature is a weighted average of the old neighbours, and define **r = αΔt/Δx²**.
5. **Why it fails (30 s):** von Neumann analysis says it's unstable when r > 0.5. If the site can show the blow-up, show it here. That one visual makes the point instantly.
6. **Crank-Nicolson as the fix (40 s):** it averages the explicit and implicit forms, which gives a tridiagonal system, and it's stable for any r. Show the same run staying smooth.
7. **Results, now meaningful (60 s):** the profile over 1000 s, the center reaching about 70°, the curve flattening toward steady state. Point at one location and one time and read the temperature aloud.
8. **AI process (90 s+):** see below.
9. **Close (20 s):** one sentence on the engineering takeaway and one on the AI takeaway.

## How well the audience will understand you

- **Undefined symbols.** "TJN+1", "R", "time j" and "position j" are spoken without definitions. Say "T sub j superscript n+1, the temperature at node j at the next time step", and define r out loud. At 3:04 you say "time j" and "position j". Keep **n = time step** and **j = position** consistent.
- **Inconsistent object name.** You say "middle bar" (0:26), "cylinder" (1:10), "pole" (2:03) and "metal" (0:17, 1:41). Pick one ("the rod") and stick with it.
- **Unclear numbers.** "The center middle temperature is going to be 70 over a thousand seconds" (0:56). 70 what (°C, °F)? Does it *reach* 70, or *stay at* 70? Say the units and what the number means.
- **"Profile with respect to distance, time, and temperature" (0:33).** Temperature is the output, not an axis. Say "temperature as a function of distance and time".
- **Results narration trails off.** From 1:19 to 2:11 the sentences break up ("shows us the temperature / the current temperature at the distance and"). Script two sentences for what the plot shows, and say them while pointing.
- **Course link.** You open with "process dynamics and controls", but nothing ties heat conduction to control. Add one line: for example, the step response of a distributed-parameter system, or why stability limits matter for real-time simulators. Or relabel it as numerical methods if that's the course content.
- **Filler and long pauses.** Silent gaps around 0:43 ("So."), 2:57 and 3:50 ("So."). Each is about 7 seconds of dead air. Fill them by describing what's on screen.

## AI process section (needs the most expansion)

At 4:20 to 4:39 the model story is confusing as said: "Astra, then Opus, most iterations in ChatGPT, aesthetics in Claude". **Opus *is* a Claude model**, so a listener will wonder whether that's three tools or four. Say it as one clear sentence per tool, with its role. Then cover what the rubric asks for:

- Which model wrote the **plan**, which model **critiqued** it, and one suggestion you **accepted** and one you **rejected**, with your reason.
- What changed across the **~7 iterations** (4:46). Name two concrete fixes you had to steer the AI toward, such as getting the stability condition right or fixing the boundary conditions.
- **Comparison:** how the two implementations differed in correctness, looks and how many prompts they needed.
- That your **prior-semester notes** (4:54) were the reference you checked the AI against. That's a strong point, so give it a sentence of its own.
- Attribution, and what you learned / want to learn next.

## Paste-ready summary

> Big improvement: real numerical-methods content (heat equation, explicit vs Crank-Nicolson, von Neumann stability). To make it easy to follow: state the problem and the governing equation before showing results, name the explicit method and define r before the stability limit, use one name for the rod and consistent j/n indices, give units for the 70° result, and expand the AI section (plan, critique, accept/reject, iteration changes, model comparison) from 50 seconds to about 90.
