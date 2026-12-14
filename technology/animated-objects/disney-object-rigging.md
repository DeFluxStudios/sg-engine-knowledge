# Disney-style object rigging

Full notes and sources: `../../rigging/animated-objects.md`.

> For the Rigid and Soft stiffness values and the part roles, [rigging/animated-objects.md](../../rigging/animated-objects.md) and [plan.md](plan.md) are the pages kept up to date (note added 13 Dec 2026).

## How animators make rigid objects act
- **Rigid things fold, they do not bend.** Metal, wood and china squash and stretch by opening and closing hinges (Luxo Jr.). Only soft parts (cords, cloth, cushions) bend. Each part gets a stiffness value. Sources: [Lasseter 1987](https://www.evl.uic.edu/aej/527/papers/lasseter.pdf), [SIGGRAPH squash and stretch](https://education.siggraph.org/static/HyperGraph/animation/character_animation/principles/squash_and_stretch.htm).
- **Volume is kept.** When one axis stretches by s, the other two scale by 1/sqrt(s).
- **The face goes where the object already has one.** In order of preference:
  1. A feature it already has: a clock dial, drawer pulls, a radio's dial and grille (The Brave Little Toaster), a house's windows and door.
  2. The upper third of the biggest front face.
  - On rigid bodies, faces drawn as pictures (swappable eye and mouth images) read better than modeled faces. Sources: [Toaster](https://shapes.inc/guides/toaster-characters-explained), [AWN](https://www.awn.com/print/blog/brave-little-toaster-1987), [Framestore](https://framestore.com/beautyandthebeast), [D23](https://d23.com/then-and-now-the-enchanting-cast-of-magical-objects-in-beauty-and-the-beast/).
- **Existing parts become limbs.** Lids become hats or mouths, spouts and handles become arms, doors and drawers become mouths, cords become tails.
- **How it moves depends on the body.** Objects with legs walk on them (chair, table). Objects without legs hop (lamp, teapot) or waddle (wardrobe, clock).

## Rig tools (all writable in our own code)
| Tool | Use | Source |
|---|---|---|
| Hinge bone with axis and limits | Lids, doors, drawers (as a slide), lamp arms | Standard practice |
| Bend, twist, taper | Whole-object lean and wobble | [Barr 1984](https://resolver.caltech.edu/CaltechAUTHORS:20160503-163904118) |
| Lattice cage | Squash on landing, stretch on take-off | [Sederberg and Parry 1986](https://history.siggraph.org/?p=116034) |
| Curve through a bone chain | Lamp necks, cords, broom handles | Standard practice |
| Blend shapes | Face, cushion squash | Standard practice |
| Bone scale with volume kept | Cheap squash in games | [James and Twigg 2005](https://alecjacobson.com/seminar/james-and-twigg-2005.pdf) |

Lattice tips: the cage faces mark the object's edges; move the squash center to the contact point on landing; keep rotation on a separate node so the squash follows the object ([BlenderArtists](https://blenderartists.org/t/simple-rig-of-the-ball/393707), [Polycount](https://polycount.com/discussion/comment/1360673)).

## Game limits
- Bake lattices and bends into a few helper bones plus 2 to 4 blend shapes before export.
- 4 to 20 bones per object. This is a careful starting point; we should measure on phones ourselves.
- **Bind each rigid part fully to one bone.** Blended weights bend wood and let parts poke through each other at the joins. The pastry cat shows the same fault where pastry meets body.
- Some engines handle scaled bones badly, so test uneven bone scale in our own skinning before relying on it ([Polycount](https://polycount.com/discussion/comment/2277100), [Unreal forum](https://forums.unrealengine.com/t/lattice-deformers-for-rigging/2763759)).
- Patents in this area, for awareness only: [US7221379](https://patents.google.com/patent/US7221379), [US6593927](https://patents.google.com/patent/US6593927).

## Gaps
- No primary source on how the 1991 Lumiere and Cogsworth were built (hand-drawn), and the 2017 rigs are not published in detail.
- No public bone limits for phones.
