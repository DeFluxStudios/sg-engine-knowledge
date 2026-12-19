# Look and nature plan (checked 10 Oct 2026, engine v109)

> **Out of date (13 Dec 2026):** this plan was built under other release numbers: color grading and corner shadows in v111, ground and plants in v113, fog from the sky in v116 (not v110 to v112 as planned below), and the r186 upgrade in step 0 is not recorded as done. See [ranked.md](ranked.md), status of 11 Oct.

Drafted against the code, critiqued by four lenses, corrected, then reviewed a second time against the three.js r184 source.

## Second review changes

- Step 0: upgrade three.js to r186 on its own release first, with a frame-time baseline for Autumn Wood (computer and phone) at v109. The newest three.js is now r187, so an upgrade today would target r187 after checking the r186 to r187 notes in [three-r184-to-r186.md](../technology/three-r184-to-r186.md) section 11 [checked 13 Dec 2026: https://registry.npmjs.org/three/latest].
- Corner shadows: GTAOPass draws normals with MeshNormalMaterial (GTAOPass.js:161) with no alphaTest, so foliage and impostors would be solid boxes. Put foliage on its own camera layer and exclude it from the normal pass, or use a cut-out normal material. Gate: grass patch no darker with AO on. Half resolution via setSize; add an edge-fringe check.
- Device check needs a fallback when WEBGL_debug_renderer_info is hidden.
- Snow on flat tops moves into the shared ground hook, per pixel.
- Large patches: rotate the second sample by an odd angle with an offset.
- LUTPass keeps alpha (LUTPass.js:49); keep the test, drop the claim.
- All costs measured; v111 phone budget with grading and AO both on.

## Corrected plan

Is the draft rational: mostly yes, but it had wrong assumptions, and I fixed them. (1) The Clumping and Steepness selects could not hold the values the built-in presets use, so they now have a Custom choice that keeps exact values. The Based-on bug at studio.html:20545 is real. The preset is pine_woodland ('Pine Forest' does not exist). (2) Tests must run on the served three r184. node_modules has 0.182. (3) The cost numbers assumed pixel ratio 1. The effects chain uses up to 2, and turning on any new effect starts the whole chain. (4) Snow-on-slopes and season tint as defaults would have changed existing worlds, so the old look stays the default. (5) A re-scatter can make baked collision.json disagree with the browser, so there is a bake check. (6) Several gates were loose picture or clock-time checks. They are now fixed-seed, shader-level or set-directly checks.

Build order: 8 (Studio only, fixes the bug), 6, 2, 1 with the one device check, 9, 7+5 together (one shared ground hook, tested with cascaded shadows), 10 (default Off), 3 (stylized sky only).

Dropped or merged:
- 4 Automatic exposure: dropped. It overlaps the 'auto' tone mapping and the realistic sky's fixed exposure (sg-scene-manager.js:118-122), it would undo the storm gloom, and WebGL2 cannot read pixels back without stalling phones. Brightness stays manual. Raise it again only as a separate decision.
- 7 and 5: merged into one step. They edit the same ground shader hook and share the cascaded-shadow risk.
- Item 3 height tint and realistic-sky fog color: cut. They mean recompiling every fogged material and guessing a color the realistic sky only has in its shader, and they could undo the v101 haze fix.

### 8 Clumping and Steepness controls (plus the Based-on bug fix)

- What: The engine already reads propDef.cluster {size,radius} and propDef.maxSlope. Only the Studio is missing. There is also a real bug: the biome maker's 'Based on' copy keeps only type, density and scale, so a custom biome based on pine_woodland (or spring_grove, jacaranda_wood) silently loses its groves and its cliff rule today. Step one: the copy carries every propDef key (cluster, maxSlope, minY, maxY, minCount and any key added later). Step two: add the two controls per prop row and two keys to sgBiomeDraftPropSet.
- Studio: Scene > Biomes > New/Edit biome > What grows here, per prop row: 'Clumping' select (Spread out / Small groups / Groves / Custom) with 'Group size' and 'Group radius' numbers shown under Custom; 'Steepness' select (Any / Gentle slopes / Flat only / Custom) with a 'Max slope' number under Custom. Next to the list: a 'Re-scatter' button (label only).
- Default: The based-on preset's exact values. When they match no named choice (for example size 1 radius 10 to 16, or slopes 0.4 to 0.55), the select shows Custom with the exact numbers, and they are kept unless the owner picks another choice. A newly added prop gets Spread out and Any (today's behavior).
- Phones: The selects and numbers go in the existing wrapping .biome-prop-row; studio-mobile-test must find them inside the phone panel with no sideways scroll.
- Cost: None at run time; placement already does this work.
- Proof: tools/custom-biome-test.js: (1) base a draft on pine_woodland, save, and deep-compare every saved propDef with the preset's. This fails at HEAD because of line 20545. (2) Open a preset whose cluster is size 1 radius 12, save without touching anything, and assert the values are unchanged (Custom keeps them). (3) Fixed seed and region, set Groves: assert the saved prop has cluster {size:6,radius:9} and at least 80 percent of placements lie within 2 x radius of a group center. (4) Bake check: bake a zone, re-scatter, and assert collision.json blockers match the browser's placedProps (or prove scattered props never become blockers).
- Risks: Saved regions rebuild exactly from placedProps (sg-terrain-manager.js:2279, :2314), so a change shows only after a fresh paint or a Re-scatter. A re-scatter means a world package must be baked again, because the server reads baked collision.json (packages/game-server/terrain.js:82). This is a Studio-only change with no engine release; older pinned engines already read these keys. Changed: added Custom choices so preset values are never rounded off; gate uses pine_woodland, not a made-up 'Pine Forest', and deep-compares every key; the clumping statistic is replaced by a fixed seed and a firm threshold; added the bake check.

### 6 Snow only on flat tops

- What: In the vertex color loop, multiply the snow blend by a flatness factor from the vertex normal: smoothstep(snowSlope-0.1, snowSlope+0.1, normal.y). Normals are ready because computeVertexNormals runs just before. Steep faces above the snow line keep the rock color. A missing snowSlope means all high ground (today's behavior).
- Studio: Biome maker > Ground: 'Snow on' select (All high ground / Flat tops only).
- Default: Built-in presets and saved regions keep All high ground (key missing). A new custom biome in the maker starts on Flat tops only, the recommended choice.
- Phones: Same as on a computer; one more select.
- Cost: CPU only, one multiply per vertex at build. No GPU cost.
- Proof: tools/biome-props-test.js: (1) build mountain with snowSlope 0.7, take a vertex above snowAbove with normal.y below 0.5, assert its color is rock. Fails at HEAD. (2) A region saved at HEAD with no snowSlope gives a vertex color array identical to HEAD's. tools/biome-baseline.json stays unchanged.
- Risks: Color is per vertex, so on 64-segment biomes the snow edge on cliffs looks blocky; acceptable. Changed: the old look stays the default for built-in presets and saved worlds (a missing key means the old rule), so the baseline is not re-recorded; two presets named; an added gate for saved regions.

### 2 Color grading

- What: Add a LUTPass to the Look chain directly after OutputPass and before SMAA (LUTPass expects display color). Ship 4 to 6 small .cube files made by us from neutral (CC0) under public/sg-assets/luts and load them with LUTCubeLoader from /cdn/three (r184). LOOK_DEFAULTS gets grade:{name:'none',strength:1}; _lookSettings clamps it; the switch-on rule (wantsComposer) includes grade only when name is not none. The pass forces alpha to 1 like the patched OutputPass.
- Studio: Scene > Lighting > Look, placed directly under Tone mapping: 'Color' select (None / Warm / Cool / Faded film / Vivid / Night) and 'Color strength' number 0 to 1. The section heading reads 'Look (Game mode)'.
- Default: None; the existing look is unchanged. The owner can switch to Warm to see it.
- Phones: Allowed. With None the effects chain does not start for it.
- Cost: The lookup itself is about 0.2 ms at 1080p plus a 32x32x32 3D texture. If it is the only effect switched on, it also starts the whole effects chain: full-screen render targets at the renderer's pixel ratio (up to 2, :92, :204) and an output pass every frame. No CPU per frame.
- Proof: tools/post-look-test.js on the served page (not node_modules three 0.182): set grade Warm, assert sgLookState().passes contains 'grade' and a gray test pixel comes out warmer than with None. Fails at HEAD. Plus: bloom on and grading on, assert the frame has no transparent pixels.
- Risks: Like every Look pass it shows only in Game mode (v94 rule, :190-196). Color sits on top of the tone mapper and does not replace it: Tone mapping owns the curve, Color owns the tint. Changed: pass placed right after OutputPass with alpha forced to 1; 'Game mode' goes in the heading, not a sentence; placed next to Tone mapping; cost includes the chain itself; gates run on the served r184 build.

### 1 Corner shadows (ambient occlusion)

- What: Add GTAOPass (ships in /cdn/three r184, no new download) after RenderPass and before bloom, at half resolution and pixel ratio 1 whatever the screen. LOOK_DEFAULTS gains ao:{enabled:'auto',strength:1,radius:0.5} with radius in meters. Add one owner for 'what kind of device is this': window.sgDeviceClass() in sg-scene-manager.js (phone, slow computer, computer) from touch, screen size and the reported graphics card. The sky dome is kept out on purpose, and the dome's alpha 0 (used by bloom) is restored after GTAO's blend.
- Studio: Scene > Lighting > Look (Game mode): 'Corner shadows' select (Auto / On / Off) and 'Corner shadow strength' number 0 to 2.
- Default: Auto: on for computers, off for phones and slow computers.
- Phones: Off under Auto; On forces it and is allowed.
- Cost: GPU high for this batch: a second scene pass for normals and depth (doubles draw calls, heavy with instanced foliage) plus the AO pass, next to the existing 2048 soft shadow map (:96, :901-902). The real number is measured in Autumn Wood with cascaded shadows on, not guessed.
- Proof: tools/post-look-test.js on the served page: (1) Auto on a desktop viewport lists 'ao' in passes; with a phone user agent and size it does not. Fails at HEAD. (2) Average brightness over a patch under a placed box, AO on versus off in the same run, at least 5 percent darker. (3) Bloom on and AO on: the sky dome still adds no glow. (4) Frame time in Autumn Wood with cascaded shadows, AO on versus off, recorded in the gate output.
- Risks: GTAO's normal pass uses an override material, so swaying leaves (sg-terrain-manager.js:818-850) and impostor cut-outs (:992-1010) are shaded from their resting shape; AO can sit beside a moving leaf. Games published with Auto see it only when they move to a new release (pinned). Changed: half resolution and pixel ratio 1 by default; Auto also off on slow computers; dome alpha restored and tested; patch average instead of one pixel; measured cost instead of a guess; device check made one owner for later items.

### 9 Minimum gap between plants

- What: In the placement loop, after the slope check and before scale and rotation, reject a candidate closer than minGap meters to any placed prop of the same kind in the region, using a grid (cell = gap) so it stays linear. With minGap unset the loop is exactly as today. When a gap is set, the attempt budget grows by a bounded 4x.
- Studio: Biome maker > prop row: 'Gap' number in meters, and a 'Placed' label showing placed versus asked after a scatter.
- Default: 0 (off) for every existing preset and for small plants. Newly added tree props prefill 2.
- Phones: One more field and a label in the wrapping row.
- Cost: Build-time CPU only: one grid lookup per candidate and up to 4x attempts when a gap is set; timed on a full Autumn Wood re-scatter before and after. No GPU cost.
- Proof: tools/biome-props-test.js: (1) paint with high density and minGap 3, assert no two same-kind placements are closer than 3 m. Fails at HEAD. (2) With minGap unset, placements match tools/biome-baseline.json exactly. (3) Re-scatter timing for Autumn Wood recorded.
- Risks: Dense props (fern 0.22, grass 0.20) can still come out thinner; the Placed label shows it. A gap bigger than half the clump radius fights Groves; the Studio limits the gap to half the radius when clumping is on. Gaps between different species are out of scope. Re-scatter means re-bake (same bake check as item 8). Changed: dropped the wrong 'same random stream' claim; added the 4x budget and the Placed label; added the gap limit with clumping; the baseline stays unchanged.

### 7 + 5 Wet ground and large patches (one shared ground shader hook)

- What: One chained onBeforeCompile on each biome ground material that keeps any existing hook (cascaded shadows replace onBeforeCompile, sg-terrain-manager.js:1072-1078). Wet ground: a wetness uniform 0 to 1 darkens color (about 0.6x at full) and lowers roughness towards 0.3. The weather manager writes the number from the rain amount only; the terrain only reads it. Large patches: sample the same ground texture again at about a tenth of the repeat and blend it in. No extra noise.
- Studio: Scene > Weather: 'Wet ground' select (Off / When it rains / Always). Biome maker > Ground: 'Large patches' select (Off / On) and 'Patch strength' number 0 to 1.
- Default: Wet ground: When it rains. Large patches: On at 0.35 for textured (realistic) presets, Off for flat-tinted stylized presets.
- Phones: Same; one extra texture read and a few shader steps.
- Cost: GPU: one extra texture fetch and a few steps per ground pixel, under 0.3 ms at 1080p; extra shader variants for shadows and cascades. CPU: one uniform per frame.
- Proof: tools/weather-test.js: set the rain amount directly (no waiting on the clock), assert the wetness uniform rises and roughness drops; snow weather and dry storms leave it unchanged; Off leaves it unchanged. tools/biome-props-test.js: the compiled ground material has the patch uniform; strength 0 gives pixels identical to HEAD; on a flat unlit ground with fog off, two tile centers one repeat apart differ by more than a stated amount (fails at HEAD). Both with cascaded shadows on. Check that the KTX2 side-car used has mip levels.
- Risks: Shader patch text depends on r184 chunk names; gates run on the served page. A side-car without mip levels would make patches shimmer. Changed: items 7 and 5 merged into one step with one hook; patches per biome and off for stylized ones; noise removed; wet ground follows rain only; picture check replaced by shader-level and flat-ground checks; no wall-clock waits.

### 10 Season color on plants

- What: One shared uniform in the sway patch, driven smoothly by sgGetCalendar().yearProgress, tints swaying foliage. Impostors get the same tint so far trees do not change color at the switch. Only layers in _SWAY_FROM are touched, so bark is not.
- Studio: Scene > Sky > Calendar: 'Plant colors follow season' select (Off / On). Biome maker > prop row: 'Seasons' select (Change / Evergreen / Fixed color).
- Default: Off. When switched on: conifers Evergreen, and species already colored for autumn (the Autumn Wood maple) Fixed color.
- Phones: Same.
- Cost: GPU: one mix in the foliage fragment. CPU: one uniform per frame.
- Proof: tools/biome-models-test.js: set the calendar day to autumn directly with the option On, assert the oak leaf uniform is non-zero, the spruce's is zero and the Autumn Wood maple's is zero; with Off all are zero. Fails at HEAD.
- Risks: With a 365-day calendar the change is slow in a play session; the gate sets the day directly. Changed: default Off so existing biomes keep their look; added Fixed color so it does not fight the autumn maple; uses yearProgress instead of the season name; moved after the ground items.

### 3 Fog colored by the sky (stylized sky only)

- What: New fog color choice 'From the sky': each frame the stylized sky writes its _horizonC into scene.fog.color. Only the color changes; density and far stay as they are. No height tint in this version. The realistic sky is not included, since its horizon color exists only in its shader. Writer order written down and tested: the author's Fixed color wins in Fixed mode; weather fog wins while weather is active; the sky writes only in From the sky mode with no active weather fog.
- Studio: Scene > Environment > Fog: 'Fog color' select (Fixed / From the sky). From the sky is offered only when the sky is stylized.
- Default: From the sky when the stylized sky is on; Fixed otherwise.
- Phones: Same; no shader change.
- Cost: CPU: one color copy per frame. No GPU cost and no shader recompile.
- Proof: tools/sky-test.js: (1) stylized sky, From the sky, sunset versus noon: fog color changes and equals _horizonC. Fails at HEAD. (2) Weather storm plus From the sky gives the weather's color. (3) Fixed gives the author's color. (4) Horizon land distance is unchanged. (5) Realistic sky scene renders identical to HEAD (protects the v101 haze fix, c001eb9).
- Risks: Three writers to one value; the order above is the contract and has its own checks. Changed: cut to the stylized sky only; height tint removed (it meant recompiling every fogged material, including the dome); color-only so horizon land is safe; writer-order gates added; default depends on sky type.

## Releases

Current is v109 (public/lib/releases/manifest.json). Cut each release before its engine deploy and check hashes after CRLF normalization. Published games stay pinned, with no compatibility code. Item 8 is Studio only and needs no release: the saved biome gets cluster and maxSlope, which older pinned engines already read, and the published copy in data/published carries them at the next Publish. v110 is the effects chain (sg-scene-manager.js): items 2 and 1 plus sgDeviceClass. It adds the post-look-test.js cases to tools/run-gates.js, adds GPU renders to the nightly (expected run time noted in reports/nightly/latest.md, within the 3-agent limit), and goes in the platform changelog. v111 is ground and plants (sg-terrain-manager.js, sg-weather-manager.js): items 6, 9, 7+5 and 10. New keys (snowSlope, minGap, patches, seasons) must survive Publish into data/published. tools/biome-baseline.json stays unchanged, because every new key defaults to the old behavior; if it does change, that is a bug. Wire the biome-props, weather and biome-models cases into run-gates.js, write a changelog entry, and add the note that a re-scatter needs a re-bake. v112 is the sky (sg-sky-manager.js plus fog order in sg-scene-manager.js): item 3 with its writer-order and horizon-land checks, and a changelog entry. Every release passes its failing-first checks (each shown failing once at HEAD) and studio-mobile-test. Game-specific notes go under docs/games/<slug>/, not the platform changelog.
