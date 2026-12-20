# Engine v217 to v221 findings (19 Dec 2026)

Three faults traced to their cause, and one trap in the Studio's live co-editing. File and line references are to the SmokinGames repository root at engine release v221.

## Calm herd animals stood and walked inside each other

- **Seen:** on the farm levels, two sheep or two pigs overlapped. A herd row has a keep-apart size (the Studio's "Body size", a radius in meters); two animals nearer than their two sizes are pushed apart.
- **Not the cause:** the push itself. In a simulation of thirty farm animals, pairs where both animals were at rest were closer than 0.7 of their two sizes only 0.3 to 0.8 percent of the time.
- **Cause, part one:** only animals at rest were pushed. A walking animal passed straight through the others. Counting every pair, not only resting ones, the figure was 6 to 8 percent, with some pairs fully inside each other.
- **Cause, part two:** the point an animal walks to was picked without looking at the others. A sheep herd makes this worse: its walk points are pulled to within 1.2 m of the herd's middle, while each sheep's keep-apart size is 1.5 m, so nearly every walk ended inside another sheep.
- **Fix, walk points:** `nextWalk` tries up to six points and takes the first that is clear of where the others stand or are walking to, or else the clearest (`public/lib/sg-herd-rules.js:133`, `clearOf` at line 128). With no other animals given, it picks the same point as before, so old callers behave the same.
- **Fix, walking:** `apartStep` (`public/lib/sg-herd-rules.js:589`) gives a walking or trotting animal only the part of the push that is across its own step, and never more than the step's own length. It goes around the others without being slowed and without sliding sideways. An animal that has noticed the player keeps its own step, so a step back still reads as a step back.
- **Result:** 0.3 to 3.2 percent in the same simulation. Sheep stay highest because their herd is set tightest.
- **Both sides:** the browser and the game server run the same rules file and both hand over the list of other animals, built once a frame or tick.
- **Gate:** `tools/herd-apart-test.js`. Its five-minute farm check fails on the old callers (over 5 percent in every herd).
- **Trap:** a test that compares a rules-only run with a server run to within centimeters must build the list of others at the same moment the server does (when the first animal of the tick needs it), or the two runs drift.

## Memory grew with every level change

- **Seen:** on the real game, visiting three levels in turn took the page from about 100 MB to over 420 MB.
- **Cause:** objects of the level being left stayed reachable: rendered songs, the water's mirror target, sky shader programs, and loaded model files kept by the loader's cache.
- **Fix:** the scene manager marks the world it is leaving and frees it once the next level shows (`public/lib/sg-scene-manager.js:2465` and `:2473`). A module that must keep something across the change says so through `sgKeepBetweenLevels` (line 2462); the music player keeps songs for this scene and the last one.
- **Result:** the same three levels now settle near 190 to 240 MB and stay there on later visits.
- **Still open:** materials, textures and render targets made by the post-processing passes of a left level stay reachable in the page after they are disposed. They are off the graphics card, and the amount is small next to what was fixed.

## Many small props cost one draw each

- **Fix:** an option, Studio > Scene Options > Static batching, off by default. In play, a prop that never moves is drawn as part of one joined mesh per material, cut into a grid so that parts off screen are still left out (`public/lib/sg-scene-manager.js:2017`).
- **Trap:** a prop that can fall, break, swing or be picked up must stay out of the batch. The prop physics and breaking gates were run on the change and pass.

## Trap: a file written into a game folder behind an open Studio

- **Seen:** a test wrote `manifest.json` and `server.js` into a game's folder while a Studio had the game open. After a reload the Studio's file list still held only `index.html`, although the server handed it all four files.
- **Cause:** the Studio's live co-editing room holds the game's files as they were when the room was made. On joining, a Studio removes any file it loaded from disk that the room does not have, on the reasoning that a co-editor deleted it (`src/views/developer/studio.html:30527`). A save then replaces the whole folder, so the file would be lost on disk too.
- **Rule for tests:** add files through the Studio's own save, not by writing into the folder.
- **Rule for the platform:** when the platform itself rewrites a game file while Studios may be open, tell the room. `fileWritten` (`src/services/StudioCollabServer.js:102`) puts the new text into an open room, which sends it to every Studio in it. The Publish window's "Update engine" uses it for `manifest.json`.
- **Note:** a room lives 30 seconds after the last Studio leaves (`src/services/StudioCollabServer.js:40`).
