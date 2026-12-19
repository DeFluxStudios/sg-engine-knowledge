# Play Together: one body per animal

Written 11 Dec 2026. Fixed in engine v210 (`public/lib/sg-scene-manager.js`, `sgServerNpcs`, the set `_npcAsked`). Check: `tools/server-npc-one-body-test.js` N1 to N5.

See also [networking-and-multiplayer.md](networking-and-multiplayer.md) for how the game server sends state to players (both pages use 10 snapshots a second).

## What players saw

In two-player games some cows, sheep or wolves drew as striped, stretched, blocky shapes. It came and went between runs. It looked like one animal drawn wrongly.

## What it was

Many extra copies of the same animal standing in a row along the path it had walked.

- The game server names every animal in every snapshot, 10 a second, and the animal's model rides each snapshot until the page has made it (`sg-server-client.js`).
- `sgServerNpcs` asked for the model whenever the registry had no entry for the animal. The registry is filled only when the file has finished loading.
- So every snapshot that arrived during the download queued another copy. When the file landed, every copy was built. The last one took the registry entry and moved; the rest stayed in the scene, unowned, where the server had reported the animal.

Measured on v209 code, Versus: Wolf Pack: 1,759 bodies in the scene for 11 animals. With the fix: 11.

## Why it was hard to find

- A check that looks inside each registry entry finds one body per animal. The extra bodies are outside the registry. Count the skinned bodies in the scene and compare with the animals.
- The number of copies is about 10 per second of download per animal, so a warm cache hides it.
- v207 put the first level behind the start screen, which loads the cow model before Play Together starts. That hid the fault for cows on level 1-1 and made v209 look like a fix.
- The first suspect, blends of Lie or Eat with Walk, was wrong: bones never left the body in 200 samples per cow, and the same blends appear in clean runs.

## Rules that follow

- Anything that asks for a model from a repeating message must remember that it has asked.
- A model still downloading when the scene changes lands in the next scene. Clearing the "asked" marks at a scene change gave two bodies per animal; only marks of bodies already made are dropped there.
- A model that fails to load is asked for once and not retried until the page reloads.
- To confirm live: `F:/sg-temp/coop-cows/live-count.cjs` and `live-count-versus.cjs` (two guest browsers, nothing saved) print bodies, registered bodies, animals and crowd bodies.
