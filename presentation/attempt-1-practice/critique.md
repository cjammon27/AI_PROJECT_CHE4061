# Attempt 1 (practice): AI critique

**Reviewer:** Claude (Anthropic), via Claude Code.
**Material reviewed:** the practice audio ([transcript.md](transcript.md), 1:47), the live project site (https://cjammon27.github.io/AI_PROJECT_CHE4061/, with v1, v2, v3 and the final page), and the CHE 4061/504X AI-project submission requirements:

> Overview. Demo what you/AI created. Make it clear that it is an AI project exploring AI capabilities. Explain the process, i.e., AI models, local/cloud services, prompts, etc., used to create it. Focus on the planning, iteration steps where you provided guidance and your reasoning. Explain key technical details of content related to this course and what you learned and what you want to learn more of in the future. Attribution/references. ... After generating a plan from one model, have a different AI model critique and suggest improvements. Justify your decisions on what to accept/reject. Implement the plan using at least 2 different AI models and compare.

## Verdict

The practice run is a good first take. It opens by framing the work as an AI project and names two models (ASTRA and Opus). At **1:47**, though, it covers about a fifth of what the rubric asks for. It never shows or explains the chemical engineering, never explains the plan-and-critique step, never compares the models in concrete terms, and has no "what I learned" or attribution section. Right now it describes the *workflow of making the presentation* more than the *project itself*. The final should flip that.

## Scorecard against the requirements

| Requirement | Practice run | Rating |
|---|---|---|
| Clear that it's an AI project exploring AI capabilities | Said in the opening line (0:00 to 0:38) | ✅ Met |
| Demo what you/AI created | "I am showing the different iterations now" (1:01), but nothing in the simulator is named or narrated: no streams, units, controls or results | ⚠️ Weak |
| Process: models, local/cloud services, prompts | Names ASTRA and Opus, GitHub hosting and GitHub connection (0:14, 1:15). No prompts are shown, and nothing is said about which tool did what | ⚠️ Partial |
| Planning and iteration steps where *you* guided the AI, and your reasoning | Not covered | ❌ Missing |
| Plan by model A, critique by model B, accept/reject with justification | Not covered | ❌ Missing |
| Implementation by 2+ models, compared | "different outcomes I got from using the different models" (1:01), with no specifics | ⚠️ Weak |
| Course-related technical content (separations, process control) | Not covered | ❌ Missing |
| What you learned / want to learn more of | Not covered | ❌ Missing |
| Attribution/references, member contributions | Not covered | ❌ Missing |

## What worked

- **Strong, honest opening.** "This is my practice recording ... for CHE 4061. I used Astra and Opus" sets the context in the first 15 seconds. Keep that.
- **The tool chain gets mentioned:** the AI built the site, it's hosted on GitHub, the AI was connected to the repo, and YouTube supplies the transcript. Those are real points about AI capability. Give each one a sentence of *why it mattered*.
- **The idea of showing iterations side by side** (v1 → v2 → v3) is exactly the comparison the rubric wants. It just needs narration.

## What to fix, in priority order

1. **Explain the engineering (biggest gap).** This is a chemical engineering course, and the grader will listen for course content. Spend 2 to 3 minutes on what the simulator models:
   - **v1:** component balances for the prepared beef-fat feed, a DAF (dissolved air flotation) separation surrogate, and **PI feedback control**.
   - **v2:** the integrated operating console with a live PFD and steam-heated temperature control.
   - **v3:** the Water Reclamation version.
   Pick *one* control loop and walk through it live. Name the controlled variable, the manipulated variable and the setpoint, then change Kc or τI and show the response (overshoot, offset, oscillation). Say which equations or assumptions the AI used, and where you checked or corrected them.
2. **Tell the plan → critique → decision story.** Say which model wrote the plan and which model critiqued it. Give two or three suggestions from the critique, and say which you **accepted** and which you **rejected**, and *why*. The rubric names this step explicitly, and it's currently absent.
3. **Make the model comparison concrete.** Don't stop at "different outcomes." Compare ASTRA and Opus on things a listener can picture: physics accuracy, UI, bugs you had to fix, number of prompts or iterations, time taken, and how well each followed instructions. A small on-screen table would carry this well.
4. **Show at least one real prompt** and the result it produced, plus one where the AI got something wrong and how you steered it. "Iteration steps where you provided guidance" is a scored item.
5. **Add closing sections:** what you learned (about the chemical engineering and about using AI), what you want to learn next, then references/attribution (models, sites, any course material) and who did what.
6. **Delivery.** There are long pauses and restarts around 0:07, 0:31, 0:46 to 1:01 and 1:42 (a trailing "Um" with no close). A short outline on a second monitor would fix most of it. Talk while you click, so the screen never sits silent.
7. **Accuracy.** At 1:23 the practice says the site posts "a live transcription". The site shows YouTube's auto-generated transcript *after* the video is published. Say it that way so a grader doesn't mark it as a false claim.

## Suggested outline for the final (about 8 to 10 minutes)

| Time | Section | Say / show |
|---|---|---|
| 0:00 | Intro | Name, course, "an AI project exploring AI capabilities", one sentence on what the simulator is |
| 0:45 | Process overview | Models (ASTRA 6.2, Claude Opus), where they ran (cloud), GitHub Pages hosting, YouTube for the transcript |
| 1:45 | Plan and critique | Which model planned and which critiqued; accepted vs rejected suggestions and why |
| 3:00 | Live demo and engineering | v1 → v2 → v3: mass balances, DAF separation, a PI loop tuning demo, steam heating, water reclamation |
| 6:00 | Model comparison | Side-by-side table: accuracy, UI, bugs, iterations, instruction following |
| 7:30 | Lessons and next steps | What you learned in ChemE and AI; what you'd explore next |
| 8:30 | Attribution | Models, tools, references, member contributions; point to the site for the transcript |

## One-line summary for the comments section

> Practice run (1:47) clearly frames the work as an AI project and names the models, but it needs the actual chemical engineering (mass balances, DAF separation, PI control), the plan-critique-accept/reject story, a concrete ASTRA vs Opus comparison, lessons learned and attribution before it meets the rubric.
