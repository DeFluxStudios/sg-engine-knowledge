# Game feel physics: springs, shake, squash, trails, cloth and dice

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation, except where a line says it was read or checked on 19 Dec 2026.

"Game feel" is the small motion that makes an action feel solid: a card that settles when it lands, a screen that leans when something big hits. This page collects seven such effects, the building blocks behind them, what each costs on a phone, and how to give each one a calm path for players who are sensitive to motion. None of it was checked against the SmokinGames code; every "fit" below is a suggestion only.

The library sizes and licenses here overlap with [Physics and navigation meshes](physics-and-navmesh.md), which compares Rapier and cannon-es in more depth. Reduced-motion settings are covered in [Audio and accessibility](audio-and-accessibility.md).

## 1. One rule from the evidence

Two published studies (see section 6 for how firmly each was checked):

- **Feedback tied to success helped; feedback amplified on everything did not.** In a pre-registered online experiment with 1,699 players of one action role-playing game, making feedback depend on success raised every motive measured, including how competent players felt, while amplifying the feedback lowered them. The authors suggest the amplified version may have hurt players' sense of control. ([Kao and others, CHI 2024](https://doi.org/10.1145/3613904.3642656); abstract read 19 Dec 2026.)
- **Medium and high feedback beat none and extreme.** In a study of 3,018 players across four versions of one action role-playing game, both no feedback and extreme feedback lowered play time, player experience, motivation and performance compared with medium and high. ([Kao, Entertainment Computing 2020](https://doi.org/10.1016/j.entcom.2020.100359); abstract read 19 Dec 2026.)

Three design principles from the notes, with no outside source behind them:

- Respond to every action at three scales: at once, over the current phase, and over the whole session.
- Offer a reduced-motion switch for camera pans and flashes.
- Keep chance visible as chance, and do not suggest chance that is not there.

Together the studies and principles give one rule: **tie motion to outcomes, keep it medium, and give every effect a calm path.**

## 2. Shared building blocks

### 2.1 Damped spring

A spring pulls a value toward a target with force `-k * offset`, and damping `-c * velocity` slows it down. It is usually described by a frequency in hertz (Hz, how fast it wobbles) and a damping ratio (0 wobbles forever, 1 never overshoots). One trial used 2.5 Hz and a damping ratio of 0.45: one clear overshoot, then it settles.

There are two ways to run it:

- **Sampled into keyframes:** solve the spring once, write 10 to 20 keyframes (fixed poses at set times), then hand them to CSS or the Web Animations API. No script runs on each frame. Cheapest on phones.
- **Live loop:** a `requestAnimationFrame` loop (the browser's once-per-frame callback) stepping the spring with semi-implicit Euler (a simple, stable way to advance motion one small fixed step at a time). Needed only when the target moves while the spring runs, such as a dragged card. It costs script time every frame.

### 2.2 Decay and trauma (three shake models)

- **Jitter shake:** random offsets of a fixed size for a fixed time. Loud, and the same for every hit.
- **Trauma model** (verified against Squirrel Eiserloh, GDC 2016, "Math for Game Programmers: Juicing Your Cameras With Math", [slides](https://media.gdcvault.com/gdc2016/Presentations/Eiserloh_Squirrel_JuicingYourCameras.pdf); some details were read from an unofficial transcript, not linked here because its rights are unclear): each hit adds trauma (the talk uses +0.2 to +0.5) to a level clamped between 0 and 1. Trauma decays linearly over time. The shake size is trauma squared or trauma cubed, and the offsets come from Perlin noise (smooth noise) instead of random jumps. Small hits barely show, big hits stack, and it never jitters. The talk's own example of 3 %, 22 % and 73 % for trauma 0.3, 0.6 and 0.9 is the cubed curve. The talk also says: use translation plus rotation in 2D, rotation only in 3D, and tread carefully in VR.
- **Spring sway:** one push into a damped spring, so the screen leans and settles once. The calmest of the three.

### 2.3 Squash and stretch

Scale one axis up and the other down, keeping the area about the same (`sx * sy` near 1). On landing, squash a few percent (one trial used 6 %), then spring back. Stretch along the direction of travel while in flight. This is one of Disney's classic animation principles and works on any card, icon or button.

### 2.4 Particle trails

Emit short-lived particles along a path, each fading and shrinking. Cheapest as pooled sprites (small images reused instead of created and thrown away) in the page or on a canvas. A baked sprite sheet (frames drawn ahead of time into one image) costs almost nothing at run time. A live fluid (ink) simulation is a different thing: a GPU solve every frame.

### 2.5 Verlet cloth

A grid of points. Each frame, move each point by its last motion plus gravity, then pull pairs of points back to their rest distance a few times (constraint passes). Pin the top row for a banner. Stable and simple, but the cost grows with the number of points and passes, and it needs a live loop. Cheap stand-in: a CSS skew or a sine-wave vertex shader (a small GPU program that bends the shape's corners in a wave).

### 2.6 Rigid-body dice

A physics engine drops a die on a table, then reads the face that ends up on top. There are two honest approaches: let the engine decide the result, or choose the result first (from a seeded or server roll) and turn the die so that the simulated roll lands on it.

## 3. The seven effects

### 3.1 Screen shake tuned into a spring sway

- **How:** replace jitter with one decaying sway at half the size (section 2.1), or use the trauma model if hits stack.
- **Library:** none. **Phone cost:** one keyframe animation, the same as a jitter shake.
- **Accessibility:** no shake at all under a calm setting or reduced motion. Shake is the worst motion for motion-sick players. Every shake helper should respect that setting, so test any shake helper under reduced motion before using it.
- **Fit for a browser game engine like SmokinGames (not checked against the engine):** arcade and action games lean on shake most, so one shared trauma helper pays off across many games. Calmer games should keep it for rare big moments tied to outcomes. Editors, tools and landing pages should not shake.

### 3.2 Objects with weight on landing

- **How:** ease in, a small squash on contact, then a spring settle (260 ms in one trial, scaled by a game-speed option).
- **Library:** none. **Phone cost:** one extra short keyframe per object.
- **Accessibility:** under a calm setting, a plain move with no settle.
- **Fit (not checked against the engine):** cards, tiles, tokens; placing furniture or items, where a small settle makes placing feel solid; snapping a piece into place in an editor, where a very small settle (2 to 3 %) confirms the snap without slowing work; items dropped into an inventory; a card entering on scroll on a landing page, kept subtle.

### 3.3 Drag with a spring follow

- **How:** the dragged object chases the pointer through a live spring, so it lags and tilts slightly. On release it springs to the target or back home.
- **When not to:** in a game where things are clicked, not dragged. Drag is a new input scheme (touch targets, a way to cancel, an equal keyboard path) and needs a real problem to solve.
- **Library:** none needed, or one a project already uses:
  - react-spring (`@react-spring/web` 10.1.2, MIT, [repo](https://github.com/pmndrs/react-spring));
  - Motion (formerly Framer Motion; `motion` 15.0.3, MIT, [repo](https://github.com/motiondivision/motion));
  - popmotion (11.0.5, MIT per [npm](https://www.npmjs.com/package/popmotion); GitHub shows no license id; no push since March 2024, so prefer Motion for new work).
- **Phone cost:** a live loop, only while dragging.
- **Accessibility:** always keep a click or key path. Drag alone fails keyboard users and some players with motor needs.
- **Fit (not checked against the engine):** strongest in a building editor where dragging parts is the input, so a spring follow reads as weight. Also arranging items or a room, and card or puzzle games built around drag from the start. On a landing page, a small toy element at most.

### 3.4 Attack trails: sparks or ink

- **How:** a short trail of existing particles along the attack path, shown only on a hit (section 1). Use baked sprite sheets first. Keep a live WebGL ink simulation ([PavelDoGreat WebGL fluid simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation), MIT, verified 18 Dec 2026) for places where a whole screen is the effect.
- **When not to:** when no problem calls for it, and never a simulation per attack on a phone in the middle of a fight; that is the wrong cost.
- **Library:** none for page-element particles. The fluid simulation is MIT. **Phone cost:** low for pooled sprites, high for a second canvas with a GPU solve.
- **Accessibility:** under a calm setting, a single soft glow or nothing. Keep trails short and never flash the full screen.
- **Fit (not checked against the engine):** an ink or smoke simulation as a title or menu backdrop for a moody game, plus baked trails on hits; the ink simulation as a landing-page hero background, paused under reduced motion and when off-screen; trails on projectiles and hits in arcade games; magic or crafting moments.

### 3.5 Cloth or paper flutter (banners, a played card, plaques)

- **How:** Verlet cloth for real flutter, or a CSS skew keyframe or sine vertex shader as a cheap fake.
- **When not to:** when it is pure dressing that fixes nothing and adds one more thing to maintain.
- **Library:** a hand-rolled Verlet is short, and three.js has cloth examples. **Phone cost:** a real cloth simulation per element costs frames on low-end Android phones. The shader fake is near free.
- **Accessibility:** stop or freeze under a calm setting. It is ambient motion with no meaning.
- **Fit (not checked against the engine):** a waving banner or flag on a landing page, using the shader fake; flags, curtains and washing lines in a calm scene; tattered cloth or paper in the wind, where the fake is enough; menu dressing. Not in editors or tools.

### 3.6 Physically rolled dice

- **How:** a rigid-body engine roll, with the result read from the top face or chosen first (section 2.6).
- **When not to:** in a game whose rules have no dice. A roll would suggest chance that is not there. A keyframed coin flip covers a coin toss.
- **Libraries** (verified 18 Dec 2026; sizes are npm unpacked size, not the compressed download):
  - cannon-es 0.20.0, MIT, 0.77 MB ([repo](https://github.com/pmndrs/cannon-es), last push January 2024, a maintained fork of cannon.js);
  - Rapier `@dimforge/rapier3d-compat` 0.21.0, Apache-2.0, 15 MB with the WebAssembly inlined ([repo](https://github.com/dimforge/rapier.js); archived on GitHub, npm still published: check where development moved before adopting);
  - dice-box `@3d-dice/dice-box` 1.1.4, MIT, 11.4 MB with themes and its own engine ([repo](https://github.com/3d-dice/dice-box)).

  Rapier and dice-box are both heavy for a phone page: load them only on the screen that rolls. See [Physics and navigation meshes](physics-and-navmesh.md) for the smaller Rapier builds.
- **Phone cost:** a 3D scene for a second or two per roll. Fine on most phones, heavy on the oldest.
- **Accessibility:** show the result as text at once, and let a calm setting skip straight to the result.
- **Fit (not checked against the engine):** any dice game, where the roll is the fun; any check that really is a dice roll, where a physical roll makes chance visible and honest; a small tabletop minigame; a toy die as a landing-page demo at most.

### 3.7 Squash on its own

- The squash half of section 3.2, without the settle: a press squash on tap or hover for any card or button.
- **Fit:** anything with buttons or cards, kept to 2 to 6 %, and off under a calm setting.

## 4. Accessibility for all of the above

- Read `prefers-reduced-motion` (the browser setting that says the player wants less motion) and the game's own calm or reduced-motion switch. The calm setting wins over any trial or experimental switch.
- Calm path per effect: shake none, landing a plain move, trails a soft glow or nothing, cloth frozen, dice straight to the result.
- Never flash more than three times a second ([WCAG 2.3.1, Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html); WCAG is the Web Content Accessibility Guidelines. Checked 19 Dec 2026 from a stored copy of the page).
- VR or first-person 3D: Eiserloh advises rotation-only shake and caution in VR. Treat shake as off by default there.

## 5. Corrections made in the notes' 18 Dec 2026 check

- An earlier "100 KB to 1 MB" size range was **wrong** for Rapier (15 MB unpacked) and dice-box (11.4 MB unpacked). Licenses and sizes were then checked against GitHub and the npm registry.
- Trauma decay was made exact (linear) and the shake curve exact (trauma squared or cubed, both in the talk), checked against the GDC slides. The rotation-only advice for 3D and VR was added from the same talk.
- The Rapier.js repository is now archived; popmotion has had no push since 2024.

## 6. Not verified

- Compressed (gzip) download sizes: not measured. Unpacked npm size overstates what a page loads; a bundler check is needed.
- The two Kao studies (2020 and 2024): only the abstracts were read; the full papers were not.
- Phone frame costs are reasoning only (keyframes run on the compositor, the browser's separate drawing step, and a live loop does not). Nothing was measured.
- The fits are judgment from the effects, not from reading any game's code.
- The spring numbers passed simulated tests only. The motion has not been viewed in a browser.
- Disney's animation principles (section 2.3): no link recorded in the source notes.
- The three.js cloth examples (section 3.5): no link recorded in the source notes.
