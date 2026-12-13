# Level start time: shaders built one at a time under the loading cover (5-6 Dec 2026)

A shader is a small program the graphics card runs to draw a material. The browser must build each one before its first use. Read at SmokinGames 1f8cf6e (engine v203); measured on 5 Dec 2026 with FoxCraft 2.0.

## What was wrong

- A level took 9 to 10 s to start. For 6 to 7.4 s of that, the page was waiting on shader builds (`getProgramParameter` in a CPU profile).
- The engine already had a warm-up that builds all shaders together in the background before the cover lifts (technology/engine-v176-v177.md). But the scene was also being drawn under the cover while the level loaded. Each of those unseen frames built its new materials' shaders one at a time and held up the page.

## The fix

- Nothing is drawn under the loading cover until the warm-up starts (`public/lib/sg-scene-manager.js:8774-8780`). The warm-up is at `:2366-2405`.
- It applies when Studio > Game > Loading > Compile shaders is on, which is the default (`studio.html:4284`). No look or quality setting changed.

## Times

Seconds from pressing Start until the player can move, on a GeForce GTX 1050. "Cold" is a first visit; "warm" is a repeat.

| Level | Cold, before | Cold, after | Warm, before | Warm, after |
|---|---|---|---|---|
| 1-1 | 7.63 | 5.45 | 2.40 | 2.72 |
| 4-2 | 7.16 | 6.44 | 2.83 | 2.03 |
| 7-4 | 9.24 | 7.83 | 8.69 | 6.57 |

- Cold starts are 10 to 29 percent faster. The warm start of 1-1 was slightly slower.
- The 9 to 10 s starts above came from the first profile, on a Radeon RX 480: 9.8 s for 1-1 and 9.2 s for 4-2. The start test's 1-1 went from 9.8 s to 5.0 s.
- Shaders built under the cover before the warm-up went from 41 to 5.

## Still open

- The warm-up itself takes 3 to 4 s on a cold start. Fewer different materials and lights in a level would shorten it.
- On 7-4, the wait for smooth frames after the warm-up takes 2.8 to 5.9 s, because its frames are heavy.
- Not measured: phones, the desktop shells, and a real internet line (the files came from the same machine).

## How to check

- tools/fc2-start-test.js, check S3: under 10 shaders built before the warm-up.
- tools/fc2-level-start-profile.js shows where the time goes (`--levels`, `--runs`, `--cpu`). Both need a real graphics card.
- Trap: any new code that draws the scene during loading brings the problem back.
