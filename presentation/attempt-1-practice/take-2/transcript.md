# Practice take 2: transcript (Crank-Nicolson heat conduction)

- **Source:** audio recording uploaded by Connor ("Recording (3).m4a"), 5:07 long, 2026-12-01.
- **How it was made:** machine-transcribed by Claude with OpenAI Whisper small.en (int8 ONNX via sherpa-onnx), with the audio split at pauses. Timestamps are the start of each segment in the audio file. The text is unedited model output, except for items marked [unclear].

| Time | Speech |
|---|---|
| 0:00 | This is my first take of my AI project for process dynamics and controls. |
| 0:10 | We're going to be looking at... |
| 0:17 | the Crank-Nickelson equation which displays heat moving through a metal. |
| 0:26 | This is one dimensional middle bar and we're going to get a temperature profile. |
| 0:33 | with respect to distance, time, and temperature. |
| 0:43 | So. |
| 0:50 | We see these constraints modeled in our website. |
| 0:56 | The center middle temperature is going to be 70 over a thousand seconds. |
| 1:04 | So we have a visual showing us |
| 1:10 | where the heat actually is in the heated cylinder. |
| 1:19 | This temperature profile over a thousand seconds |
| 1:27 | shows us the temperature |
| 1:33 | the current temperature at the distance and |
| 1:41 | The heat spread along the metal is what we're really most concerned with. |
| 1:48 | that we see with respect to time. |
| 1:55 | there are different temperatures along this heating curve before it |
| 2:03 | flattens out. So we can see the temperature of a location on the pole. |
| 2:11 | at a certain time. This is driven from a time-dependent heat diffusion equation. |
| 2:22 | and we're assuming constant thermal diffusivity. |
| 2:32 | TJN+1 |
| 2:40 | is going to equal the temperature at that point. |
| 2:46 | and we're going to average that out with the temperatures around and on that point and it should give us the next temperature. |
| 2:57 | [unclear: transcribed as "Out that box!"] |
| 3:04 | at that time j. We were at that position j at the next step in time. |
| 3:13 | So all right hand values are the old time level. This is exactly what we want to use in the graph. |
| 3:22 | So, a von Neumann stability analysis explains why results would be unstable when R is larger than 0.5. |
| 3:35 | Crank Nicholson allows us to express heat diffusion. |
| 3:43 | From number one is an algebraic equation via Crank-Nicholson differencing. |
| 3:50 | So. |
| 3:58 | We can prove that |
| 4:06 | This is stable regardless of our choice for R. |
| 4:12 | with regard to my use of AI on this project. |
| 4:20 | I started with Astra and then moved to Opus. |
| 4:26 | and most of the iterations are done in ChetGPT. |
| 4:33 | But smaller and more aesthetic things were done |
| 4:39 | in Claude. So I have all of this hosted on a GitHub account. |
| 4:46 | And this is about the seventh iteration that I was happy enough with utilizing. |
| 4:54 | my notes from the prior semester and the coding along with it. |
| 5:03 | So this is my presentation. |
