# Rigid and soft parts on a bending spine

Written 11 Nov 2026 for CrumbWorld's tooling plan Gap 5 (pastries that bend with the body). Follows
`technology/looks-and-fill-in.md` section 3, which was written from memory; this note records what was
checked against outside sources and what was built.

## The question

A pastry cat's body is a pastry: cake, icing, a paper cup, sprinkles. When the cat walks, the spine bends.
Which parts should bend with it, which should stay stiff, and how do small pieces (sprinkles) and shells
(the paper cup) stay on the surface instead of sinking in or floating off?

## What the sources say

- **Skinning by weights (linear blend skinning).** Each point follows a weighted mix of its bones'
  movements. The mix of matrices is not itself a rigid movement, so a blended point can shrink toward the
  bone ("volume loss") and a twist can pinch ("candy wrapper"). Dual quaternion skinning (Kavan, Collins,
  Zara, O'Sullivan, I3D 2007) blends rotations instead and keeps volume, at the cost of a bulge at bent
  joints. Source: [Kavan et al. 2007 PDF](https://dcgi.fel.cvut.cz/home/zara/papers/KavanEtAll-I3D07b.pdf),
  checked only from search copies on 11 Nov 2026 (the PDF did not open as text). The checked write-up, read from the TOG 2008 paper, is in
  [skin-bending/01-skinning-methods.md](skin-bending/01-skinning-methods.md). For a short pastry bent a
  little, linear blending is enough: the gate below measures under 0.01 percent shape change per sprinkle.
- **Copying weights from the surface underneath.** Clothing and attachments get their weights from the
  nearest point of the body under them, so they move as that bit of body does. Blender's Data Transfer
  modifier does this for vertex groups with nearest-vertex and nearest-face-interpolated mappings:
  [Blender manual, Data Transfer](https://docs.blender.org/manual/en/4.3/modeling/modifiers/modify/data_transfer.html),
  checked only from search copies (the page body did not load).
- **Rigid pieces.** A piece that must not deform (a sprinkle, a chocolate chip) gets one set of weights for
  all its points, so the blend moves it as one piece. This is the same idea as parenting a prop to a bone,
  but with the bone mix of the surface under it.
- **Soft wobble (secondary motion).** Games add jiggle with a spring per bone: a point mass pulled toward
  where the bone is, with damping so it settles. Valve's Source engine calls these jiggle bones, with
  stiffness and damping per bone ("damping ... zero means the spring will oscillate forever"):
  [Valve Developer Community, $jigglebone](https://developer.valvesoftware.com/wiki/$jigglebone), checked
  only from search copies (the page answers 403 to fetches).

## What we built (SmokinGames, 11 Nov 2026)

`public/lib/sg-pastry-bend.js` (engine, also loaded by the game scene manager when a model needs it):
- **Pastry bends with**: Spine only (one piece on the Spine bone, or the Body bone of a Stylized cat), Spine
  and chest, Whole body (Hips, Spine, Chest). A pastry saved before the option keeps how it moved.
- **Stiffness**: each bone's reach along the back is widened by 1 + Stiffness. 0 is the old straight blend
  between the two bones either side; large numbers move the pastry more as one piece. No maximum.
- **Topping sticks to surface**: each topping piece takes the weights of the nearest cake or icing point;
  the paper cup's points take the weights of the nearest cake point.
- **Soft wobble**: a damped spring (90 per second squared, damping 9) follows the bone; the lag is added in
  the vertex shader, scaled from 0 at the pastry's underside (where the legs and the cup's floor are) to 1
  at its top, so the underside never moves away from the legs.

Gate: `tools/pastry-bend-test.js` in the SmokinGames workspace (geometry measured, not pictures).
