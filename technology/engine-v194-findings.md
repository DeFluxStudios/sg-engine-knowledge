# Engine v194 findings (26 Nov 2026)

Four gate failures traced to their cause. Each fix was shown failing first and passing after.

## A joined head tipped straight back in the walk

- **Seen:** forge-seam S3. The arm collar seam opened by 0.0147 under the shared walk; the limit is 0.1 of the footprint. Pictures showed the whole head lying back about 85 degrees.
- **Not the cause:** the blend. Arm and torso had the same skeleton, bone objects, inverses and weights (Neck 0.57, Chest 0.43).
- **Cause:** the head part brings its own Head joint, but the body's Neck joint is reused. The Head joint landed 1.7 cm behind the Neck joint, level with it. `orientBones` aims a bone at its next joint, so Neck and Head pointed backwards.
- **Why it shows in the walk:** three.js `SkeletonUtils.retarget` copies the library's world rotation onto each bone, with no rest correction unless `localOffsets` is given. So a bone's error at rest becomes a turn in every frame of every clip.
- **Fix:** in `character-rig.js`, a bone shorter than 15% of its parent carries on the parent's direction.
  - For a bone with no aim joint, "parent length" means the grandparent stretch.
  - Toes are about 25% of the shin, so they are not affected.
- **Gates:**
  - `tools/rig-orient-test.js`: R2 is red on the old code (81 degrees).
  - forge-seam: the opening drops to 0.0006.
  - The animal path (fox tables) gives identical numbers.

## The horizon ring drew 1.5x bright for a moment after each rebuild

- **The mechanism:** with cascaded shadows, the sun is split into three cascade lights.
  - A material the sky manager has hooked takes light from one cascade only.
  - An unhooked material is lit by all three.
- **Cause:** the ring rebuild makes new materials (`_mats = new Map()`). The sky manager only hooks new materials every 30 frames. The gate photographed inside that window: 0 of 12 ring materials were hooked at noon, all 12 by night.
- **Fix:** `window.sgSetupShadowMaterials()` in the sky manager. Any builder that makes lit materials calls it right away.
- **Trap:** reading the state from inside the gate can shift the timing and hide the race. One run with extra code passed for that reason. Count the hooked materials at the moment of the picture.

## A grass clump cost 17 draws per tier

- **Cause:** `flora:grass_clump` is 17 glTF nodes on one material. Every part becomes an instanced mesh per region and again per far tier, so 34 of the grove's 61 draws came from it.
- **Fix:** `_componentsFromGltf` merges parts that share an opaque or cut-out material and have the same attribute layout. Blended materials are left alone, because their draw order matters.
- **Result:** grove 61 to 28 draws.
- **Not chunking:** the biome-models grove is not chunked at all. Automatic chunking needs a region at least 3 cells (144 m) across.
- **Trap:** tree-swap-frame's pine figure moved between 1.3% and 2.46% with or without the change, even when the screen box changed size between runs. Compare old and new code back to back on one card before blaming a change.

## L14 compared against a frame from before sky brightness

- The realistic-look L14 frame was measured on 17 Oct.
- Sky brightness (default 0.3) arrived on 18 Oct in 85b279d. Bisecting the engine (`git archive` of public/lib into scratch, gate pointed there) found the step: 88d264e gives 131.5, and 85b279d gives 119.4.
- The gate now sets sky brightness to 1 for that frame, as it already turns off the later leaf under-light.

## Still open

- **desert-surface K3:**
  - The own-work sand height picture (0a2977b) has weaker coarse grain than the photo it replaced.
  - The old picture passes (3.00 against a bar of 1.5); the new one gives 0.61.
  - It needs a stronger remake. Do not lower the gate.
- **horizon-land G7 (build time):** passes at normal load (31-37 ms) and fails only while other gates load the machine (45.8 ms at 66% CPU).
