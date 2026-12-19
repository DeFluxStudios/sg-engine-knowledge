# Living creatures: research for tooling plan step 2

Written 6 Nov 2026 for CrumbWorld's tooling plan step 2 (Gap 2 moves between poses, Gap 1 Pet, Play and Follow me, Gap 8 effects and sounds).
Sections 1 to 7 are the research of that day. What has been built since is in the dated sections at the end.
Every outside source was read on 6 Nov 2026 from search results; where only a search summary could be read, the claim is marked **unconfirmed**.

## 1. What the engine already has

- Held poses Sit, Lie and Stand up exist for four-legged creatures, with breathing, kneading and a tail swish on top, and a sit-down move that holds its end pose so the loop has no jump (`public/creators/creature/creature-moves.js:1-20`, `:115-141`). There is no blend time between moves yet, and no "From pose / To pose" move. (Update 13 Dec 2026: move blending is now built. Changing moves cross-fades the old clip into the new one, set by Studio > Player > Animation > Pose blend, default 0.3 s; waypoint walkers still cut without a blend. See [rigging/animals/04-engine-today.md](../rigging/animals/04-engine-today.md), Move changes row.)
- Smooth move changes are already planned as rigging/animals/05-build-plan.md item 5 (Blend time, default 0.25 s, replacing `stopAllAction` in `_swapClip`) and item 11 (four legs to two legs).
- Follow the player exists for befriended cats in `public/lib/sg-friends.js:3-41`: modes `follow` and `home`, `followDistance` 2.5 m, `warpDistance` 60 m (a cat farther than that is moved near the player), `pickReach` 2.5 m. There is no give-up timer and no Bond number.
- Story rules already have "Stop following" for herd animals (`public/lib/sg-story-rules.js:194-196`). No Pet or Play with action.
- Sound effects: the Music Creator has a Sound effect tab (`public/creators/music/mf-sfx.js:1-40`) with tone, noise color, pitch slide, brightness sweep, hits, wobble, overtone and echo, all no-cap numbers, and starting points Paw pat, Pounce, Bell, Warm hum and others. No purr, meow or chirp starting point yet.
- Effects: the Effect builder in the Texture Creator (`public/creators/texture/effect-builder.js:1-25`) saves named effects; the library already has `sparkle_trail`, `steam_puff`, `crumb_scatter`, `sprinkle_burst`, `box_dust` and `warm_glow` (`public/sg-assets/effects/`). The particle manager supports textures and sprite sheets (`public/lib/sg-particle-manager.js:61-81`). No heart shape and no ring (purr wave) shape.
- A neck bell model exists (`public/creators/creature/creature-bell.js`); a bell one-shot sound would pair with it.

So step 2 is mostly adding to existing parts, not new systems.

## 2. Petting, play, bond, follow and give up

What shipped games do:

- **Nintendogs + Cats (2011):** cats were reported to run on a lightly changed copy of the dogs' behavior, pawing at the player when petted and chasing thrown toys ([GamesRadar hands-on](https://gamesradar.com/nintendogs-cats-hands-on), unconfirmed). Miyamoto said they wanted to show cats rubbing against things they like as affection ([Iwata Asks vol. 4](https://www.nintendo.co.uk/Iwata-Asks-Nintendo-3DS/Vol-4-nintendogs-cats/1-Why-cats-Is-Smaller-in-the-Logo/1-Why-cats-Is-Smaller-in-the-Logo-204721.html), unconfirmed). Lesson: a "lean into the hand" or "rub against legs" reaction is the core cat answer to petting.
- **Petz / MIT autonomous pets (1997):** the team kept making petting less fussy so every player got a response; reducing how exact petting had to be helped most ([Resner et al., MIT](https://alumni.media.mit.edu/~benres/verbiage/CDGC97.html), unconfirmed). Lesson: Pet should succeed on any click or hold within reach; no gesture tests.
- **The Last Guardian (Trico):** a 2017 talk "Making Trico Move" by genDESIGN describes the creature as a loop: pick what to pay attention to, move toward it, then pick an action ([slides](https://docs.google.com/presentation/d/1cYDabTQGYe09w3PyUU4XLrDn2fHy9X5eJIFUjVDt89U/htmlpresent), unconfirmed). Trico becomes more responsive the better it is treated ([GamesRadar](https://gamesradar.com/the-last-guardians-trico-is-the-gamings-perfect-pet-and-a-truly-smart-piece-of-design), unconfirmed). Lesson: bond should change how quickly and how willingly the creature answers, not only unlock things.
- **Red Dead Redemption 2 horses:** four bond levels, each raising health, stamina, speed and acceleration and giving perks ([Fextralife wiki](https://reddeadredemption2.wiki.fextralife.com/Horse+Bonding), [GTABase](https://www.gtabase.com/red-dead-redemption-2/guides/full-guide-looking-after-your-horse-in-red-dead-redemption-2), unconfirmed). Lesson: show bond as an open number but let rules test thresholds ("If Bond is at least 10").
- Follow distance and give-up rules in Fallout 4 or similar: **not found** in this pass. Our own `sg-friends.js` numbers (2.5 m follow, 60 m warp) are the starting point.

Suggested Studio defaults (our choice, not from a source):

| Control | Default | Why |
|---|---|---|
| Pet reach | 1.5 m | a person's arm plus a step |
| Bond goes up by (Pet) | 1 | no cap |
| Bond goes up by (Play with) | 2 | play costs the player more effort |
| Pet again wait | 3 s | stops click spam inflating Bond |
| Follow distance | 2.5 m | matches sg-friends today |
| Start to trot when farther than | 5 m | two times follow distance |
| Gives up after | 20 s | out of sight or farther than 30 m that long, then goes home or sits |
| Warp when farther than | 60 m | matches sg-friends today |

Give-up rule in plain words: a follower that cannot reach the player (no path, or farther than "Gives up past" meters) for "Gives up after" seconds plays its give-up reaction and switches to Stays home; a rule "When gives up" lets the owner react.

Reaction set per creature (Reactions tab): When petted, When played with, When told to follow, When stops following, When gives up, When bond reaches. Each picks a move, a sound and an effect, any of them may be empty.

## 3. Moves between poses

- **Blend by decaying the difference (inertialization):** Gears of War 4 dropped cross-fades and instead start the new move at once while the leftover difference from the old pose fades out over the blend time; the talk gives the maths for positions and rotations ([GDC 2018, Bollo](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions); [Dead Blending, Holden](https://theorangeduck.com/page/dead-blending), unconfirmed). It costs one pose of memory per creature and needs no second clip running. Good fit for "Blend time" seconds.
- **Quadrupeds without transition clips:** The Flame in the Flood showed four-legged movement with a procedural spine and no transition clips ([Game Developer summary of Gwen Frey, GDC 2016](https://gamedeveloper.com/art/video-animating-pups-boars-other-quadrupeds-in-i-the-flame-in-the-flood-i-), unconfirmed). The talk was given at GDC 2016, not 2017 [checked 13 Dec 2026: https://gdcvault.com/play/1023209/Animating-Quadruped-Characters-in-The].
- **Sit, lie and get up as physics:** UBC's quadruped controllers include sitting, lying down and standing up ([Coros et al. 2011](https://www.cs.ubc.ca/~van/papers/2011-TOG-quadruped/index.html), unconfirmed). Too heavy for us; useful only as a picture of the order of steps.
- **Paw pinning (foot locking):** keep a paw at its world spot while it is marked on the ground, and solve the leg with two-bone IK; release it with a short blend when the mark ends ([Holden, foot locking](https://theorangeduck.com/), unconfirmed). Hand-keyed contacts often pop at the ankle unless the rig has a lock attribute ([3D World via PressReader](https://www.pressreader.com/australia/3d-world/20181228/282020443393863), unconfirmed).

Recommended shape for "Add move" (our design): From pose, To pose, Blend time (default 0.25 s, no cap), keys on a timeline, Loop, and per-paw "Paw on ground" ranges on the timeline. Starter moves as words, each keyframed procedurally in the same style as `shapeClip`:

| Move | Order of body parts (real cat order, our observation, unconfirmed) | Length |
|---|---|---|
| Sit down | hips lower first, front legs stay straight, tail wraps | 0.8 s |
| Stand from sit | hips rise, then weight forward | 0.6 s |
| Lie down | front legs fold (chest down), then hips roll to one side | 1.4 s |
| Get up | front legs straighten, then hind legs | 1.0 s |
| Groom | sit, lift a front paw to the mouth, lick loop, wipe over the ear | 3 s loop |
| Stretch | front paws forward, chest low, rump high, then the reverse | 2 s |
| Roll over | lie on side, spine twist, legs up, back | 1.6 s |
| Sleep | lie, curl spine, tail over nose, slow breathing | loop |

Paws pinned: all four for Sit down, Stand from sit and Groom (hind paws); hind paws for Stretch's first half, front paws for its second.

## 4. Sounds made in our own JavaScript

All methods below are textbook synthesis; we write the code ourselves on the existing Synth patch. No GPL code is needed.

- **Purr:** real purrs sit near 21 to 27 Hz, with breath in and breath out phases both sounding ([Schötz and Eklund, purring in four cats](https://lup.lub.lu.se/search/files/3610898/2292764.pdf); [Wikipedia, Purr](https://en.wikipedia.org/wiki/Purr), unconfirmed). Method: brown or pink noise through a low pass near 300 to 600 Hz, its loudness chopped by a pulse at about 25 Hz (amplitude modulation), plus a slow swell for breathing (about 2 s out, 1.5 s in, the in phase a little lower and quieter). In mf-sfx terms: Tone Noise only, Noise color Brown, Wobble speed 25, and a new "Loudness wobble" field (today Wobble moves pitch only).
- **Meow:** a pitch that rises then falls (about 0.4 to 1 s) through two or three vowel-like band-pass filters that move from "ee" toward "ow" (formant filtering). Cat meow pitch depends on context and mood ([Schötz, van de Weijer and Eklund, PeerJ preprint, 780 meows from 40 cats](https://peerj.com/preprints/27926v1.pdf), exact Hz unconfirmed). A browser dog voice project uses formants plus jitter, shimmer and breath controls ([DogBox](https://github.com/danja/dogbox), license not checked: read only for ideas, copy nothing). Needs a new "Vowel from / to" field.
- **Chirp or trill:** a short (0.1 to 0.2 s) upward pitch slide with a fast flutter (wobble 20 to 30 Hz), 2 to 3 hits. Fits mf-sfx today.
- **Bell:** a few sine partials at inharmonic ratios (about 1, 2.0, 2.76, 5.4) each with its own fast fade (additive synthesis). mf-sfx's Bell starting point covers one overtone; a small "Partials" list would make a tiny collar bell.
- Procedural audio in general: [Farnell, Designing Sound](https://mitpress.mit.edu/) and the [QMUL procedural audio review (2023)](https://www.eecs.qmul.ac.uk/~josh/documents/2023/Procedural%20audio%20review.pdf) (unconfirmed).

## 5. Reaction effects

All can be built as named effects in the existing Effect builder:

| Effect | How | Missing piece |
|---|---|---|
| Hearts | 3 to 6 sprites rising 0.3 m over 1.2 s, slight sway, fade out | a heart sprite drawn by our own code (a canvas path), not a stock image |
| Sparkles | exists (`sparkle_trail`) | none |
| Purr wave | a ring that grows from 0.05 to 0.3 m and fades, one every 0.5 s while purring | a "ring" emitter shape or ring sprite |
| Flour puff | `box_dust` with white color and slower fall | a starting point only |
| Steam | exists (`steam_puff`) | none |

Sizes in meters at the cat's real size (0.25 m shoulder): hearts about 0.04 m each.

## 6. Order of work

1. Blend time on every move change (dead blending), then From pose / To pose moves with paw pins, then the eight starter moves.
2. Pet, Play with, Follow me, Stop following actions, the Bond number, give-up rule, then the Reactions tab.
3. Purr, meow, chirp and bell starting points (needs Loudness wobble, Vowel from/to, Partials fields), then hearts and purr wave effects.

## 7. Not found

- Exact follow and give-up numbers from shipped companion games.
- Any published account of Stray's cat pose changes.
- Meow pitch numbers from the Schötz papers (pages not readable in this pass).

## Engine today, 17 Nov 2026: own four-legged gaits (branch feat/own-moves, bb006b2)

- `public/creators/creature/creature-gaits.js`: Survey, Walk, Run (Gallop, Canter, Bound, Trot), Trot, Eat from numbers on the body's own skeleton. Paws pinned flat while down via side-plane IK (two-bone; hock near parallel to thigh), heel peel about the toe, minimum-jerk swing in ground frame, body lowered for reach, Froude-number cycle lengths.
- Bone rest frames from the body's own joints (`ownRest` in creature-rig.js); the Khronos Fox is loaded only for Gaits > Moves from = Khronos Fox.
- Traps: interpolating keys makes paws drift, so quick gaits key at least 96 per cycle; the hock iteration must solve with the m it outputs; measure slide as distance from the landing spot, not summed frame steps (noise grows with sample count).
- FoxCraft 2.0 foot slide per step: Fox 4.4-15.7 percent of shoulder height, own 0.2-3.4 percent (`tools/foxcraft2-own-moves-test.mjs`).

## Herd crowds across level changes (engine v182, 18 Nov 2026)
- `_gltfCache[url]._sgSpawnCount` counted bodies since the page opened, so a second level could start straight in crowd mode (VAT_THRESHOLD 5) and its animals rendered as crowd bodies. The count now resets in `_sgLoadScene` and on `sg:clearScene`, and a spawn joins the crowd only when this scene's count reaches the threshold, not merely because a group exists.
- Crowd bodies used to hold one frame when standing (aTimeRate 0). The bake now adds the model's standing clip (Survey, Idle, Stand, Breath; at most 6 s) as extra rows in the same texture, and a standing body plays it. A cow costs 290 KB against 43 KB for walk only; draw calls are unchanged.
- Far players in `sg-server-client.js` `crowdSort` join a crowd only while at least 4 share that body.
- Check: tools/foxcraft2-herd-animation-test.js (A3 = standing crowd bodies move), in both level orders.

## Animal voices, ground work, eyes (engine v203, 5-6 Dec 2026)

Read at SmokinGames 1f8cf6e.

- **Voices** (`public/lib/sg-animal-voices.js`): moo, bleat, oink, cheep, grunt, yip and howl are made in the page with no sound files. The method is section 4's: a buzz at a sliding pitch through two moving vowel filters, plus breath noise (recipes at :30-38).
- Each sound plays where the animal stands, follows it while it plays, and is heard within 35 m (:125). A panicking animal calls at once: pitch times 1.25, length times 0.75, one more hit (:39). At most 3 calls start each second, so a herd is not a wall of noise.
- Studio: a spawn row has Voice (Automatic by the animal's name, None, or a recipe) and Calls every (9 s) (`studio.html:17930-17954`). A game may add its own recipes as `animalVoices`; no Studio editor for those was found.
- Gate: tools/animal-voices-test.js (no browser). Not measured: whether the sounds please a listener. There is no purr or meow among them.
- **Feet, tilt and springs:** see rigging/animals/04-engine-today.md.
- **Cost of the ground work:** 0.66 and 1.02 ms a frame in two runs, for 30 real FoxCraft 2.0 bodies on a GTX 1050. The whole frame went from 1.92 to 2.35 ms in the first and from 3.23 to 3.88 ms in the second. This was a test page (tools/fc2-herd-slope-capture.js) with every body near the camera, not a game level.
- **Trap:** ear and eye bones are made when the Creature Creator saves with Skeleton on. A model saved earlier springs its tail but does not move its ears or blink.
