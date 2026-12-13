# Gravity fields and walking on curved ground

Research of 2 Nov 2026. Owner request: "start each one on its own workflow" (knowledge gap 11). Topic: walking on round or odd-shaped worlds the way Super Mario Galaxy does, plus wall walking: which way is "up" for the character, how the camera follows, how fields mix, and how to move from one field to the next. Why now: engine v151 has gravity walking, and one bug is open: entering a field from below turns the player over 180 degrees in one frame.

Tags in every file: [read] the source page was opened this pass; [read 2 Nov] opened and checked in the 2 Nov source pass; [search] seen only in a search summary; [recall] prior knowledge; [inference] our own engineering reasoning. SmokinGames claims cite file:line at smokingames e0b704b, taken from a read-only survey; no tests were run for this research.

A "gravity field" here means an invisible object placed in a level that pulls things toward or away from a shape. "Up" for a character is the opposite of the pull it feels.

Files:
- 01-mario-galaxy.md: Super Mario Galaxy 1 and 2 (placed gravity shapes, priority rules) and the 2008 "Games Demystified" prototype
- 02-engines.md: Catlike Coding tutorials, Unreal 5.4+, Unity, Godot 4, CryEngine, Outer Wilds
- 03-methods-and-maths.md: adding fields, nearest-surface pull, turning up toward a new up (the 180-degree case), moving relative to the camera, camera, keeping feet on the ground, browser cost
- 04-engine-today.md: what our engine has, with file:line, compared with the tools above
- 05-build-plan.md: 11 ranked steps, each with what the player sees, the Studio control and default, and a check that must fail first
- sources.md: every URL, how it was checked, and its license

Owner rules for anything built from this: procedural maths only (no AI/ML), our own code (no GPL code copied; none of the sources found are GPL; Catlike code is MIT No Attribution, the unitycoder repo is MIT, three.js is MIT, all checked 2 Nov), no purchases, every option a Studio control with a default, drag-or-type numbers with no max, labels only, American spelling.

Main conclusions:
1. Every tool places gravity as separate shapes with strength, range, fade, priority and an invert switch; none computes it from the mesh by default.
2. The 180-degree flip is a known weak spot that no source fixes. The smallest-turn maths (three.js `setFromUnitVectors`, Unity `FromToRotation`) has no single answer when old and new up point opposite ways, so it picks an axis unrelated to the character.
3. Our bug has a second cause: entering a field resets the carried frame to world up and applies the whole turn in one frame (`public/lib/sg-player-controller.js:1374`, `:1401`).
4. Fix: keep the current up on entry, pick the turn axis on purpose (the character's right side, so it pitches over head first), limit the turn speed (default 360 degrees per second), and keep the chosen axis until the turn ends.
