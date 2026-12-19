# Animated objects: how to rig and animate personified things

Research notes, 30 Oct 2026. Goal: the Studio can turn a house, a piece of furniture, a lamp or a teapot into a character that moves and emotes, built procedurally and set up by clicking. Learn techniques only; no code copied from GPL tools; no learned photo-to-3D.

## 1. What the classic films teach

- **Luxo Jr. (Pixar, 1986).** The lamp never bends its metal. It squashes and stretches by folding and opening its hinges. Lasseter's paper says a hinged object can squash and stretch without deforming. Parts of different materials react differently: flexible parts (the cord) move more, rigid parts (the shade, arms) less. Child lamp versus parent lamp: same parts, different scale per part. The cord ripples as secondary action. Source: Lasseter 1987, "Principles of traditional animation applied to 3D computer animation" (https://www.evl.uic.edu/aej/527/papers/lasseter.pdf).
- **Beauty and the Beast (1991; 2017 remake).** Lumiere and Cogsworth keep their object silhouette and use existing parts as limbs: candle arms, clock pendulum, teapot spout as a nose or arm, lid as a hat. The 2017 team at Framestore tried clockwork mechanisms and shapes inside Cogsworth's face to decide how far expressions could go, meaning the face is built from the object's own mechanics (https://framestore.com/beautyandthebeast, https://d23.com/then-and-now-the-enchanting-cast-of-magical-objects-in-beauty-and-the-beast/).
- **Brave Little Toaster (1987).** The usual shortcut is a face, but the stronger trick is the object's own features: Radio's dial and pointer read as an eye, its speaker grille as a fixed mouth. Toaster is "a happy face on a chrome box" and still works (https://www.awn.com/print/blog/brave-little-toaster-1987, https://shapes.inc/guides/toaster-characters-explained).
- **Fantasia brooms, Toy Story toys.** Objects with no legs hop or swing their body; objects with legs (chairs, tables, broom bristles split in two) walk on them. Toys keep the material rules of plastic: they bend only where a real joint is.

## 2. Rules we take from this

1. **Respect the material.** Metal, wood and china do not bend; they hinge, rotate and slide. Cloth, rubber and cords bend. Each part gets a stiffness value (0 = rigid, 1 = soft). Squash and stretch on a stiff part is done by joints, not mesh deformation.
2. **Keep the volume.** When a part stretches on one axis, it thins on the other two (scale y, then x and z by 1/sqrt(y)) (https://education.siggraph.org/static/HyperGraph/animation/character_animation/principles/squash_and_stretch.htm).
3. **The face goes where the object already has one.** Clock dial, drawer front, oven door, window pair on a house, shade on a lamp. Rule order: (a) use an existing feature (drawer pulls = eyes, keyhole = mouth); (b) the largest flat front face, upper third; (c) for a house, windows as eyes and the door as mouth.
4. **Drawn faces beat modeled faces on rigid objects.** A decal or texture face (eyes, brows, mouth as swappable pictures or simple 2D shapes) never breaks the hard surface and costs no bones. Modeled faces need extra mesh and blend shapes.
5. **Existing parts are the limbs.** Handles, spouts, lids, doors, drawers, chair legs, lamp arms. A lid flapping is secondary motion that sells speech.
6. **Pick a walk by body.** Legged objects (chair, table, bed) walk with their legs, four-legged gait. No legs (box, teapot, house): hop with squash on landing, or waddle by rocking on two bottom corners.

## 3. Rig toolkit (all procedural, all implementable in our own JavaScript)

| Tool | What it does | When to use |
|---|---|---|
| Hinge bones | Rigid parts rotate about a pivot (lid, door, drawer slide, lamp joint) | Every rigid object; zero distortion |
| Bend / twist / taper (Barr 1984) | A whole part bends along an axis using a matrix that depends on one coordinate | Soft objects, cartoon lean of a whole body (https://resolver.caltech.edu/CaltechAUTHORS:20160503-163904118, https://history.siggraph.org/?p=107435) |
| Lattice cage (free-form deformation, Sederberg and Parry 1986) | A coarse box of control points drags the mesh inside | Squash on landing, belly breathing, whole-object squish (https://history.siggraph.org/?p=116034) |
| Spline chain | A curve through a chain of bones | Lamp arm, cord, tail, broom handle |
| Blend shapes (morph targets) | Saved vertex offsets mixed by weight | Squash, stretch, smile, blink when a decal is not enough |
| Bone scale | Nonrigid bone transforms give squash with few bones (James and Twigg 2005, https://alecjacobson.com/seminar/james-and-twigg-2005.pdf) | Cheap squash; some engines dislike scaled bones, so prefer translate plus blend shape when exporting (https://polycount.com/discussion/comment/2277100) |

Lattice tips from practice: the lattice faces mark the object's extremes, so contact squash is easy to key; add hooks for local control; use basis/stretch/squash shapes on the lattice; move the squash center to the contact point on landing, and keep orientation on its own node so the squash follows the object's rotation (https://blenderartists.org/t/simple-rig-of-the-ball/393707, https://polycount.com/discussion/comment/1360673). A patented approach also applies squash and stretch to rigid items like lamps and staplers by scaling in bone space tied to motion; we use the general idea only (https://patents.google.com/patent/US7221379, https://patents.google.com/patent/US6593927).

## 4. Game-engine practice

- **Bake to skin plus blend shapes for shipping.** Lattices and Barr warps are editor tools; at export, bake them into a few helper bones (scale/translate) and 2 to 4 blend shapes (squash, stretch, lean left, lean right). This keeps the runtime on normal skinning, which three.js handles already. Unreal has a native lattice deformer but runtime support varies (https://forums.unrealengine.com/t/lattice-deformers-for-rigging/2763759).
- **Bone budget.** Rigid objects need few bones: a root, a squash helper, one per moving part (lid, door, drawer, leg). Aim for 4 to 20. Up to 4 weights per vertex; rigid parts use 1 (no smearing at the seams).
- **Rigid seams.** Rigid parts are bound 100 percent to their own bone, so nothing pokes through or stretches across joins. This is the same fix the pastry cat needs where parts meet.
- **Face as a texture or child mesh**, swapped per expression, not deformed.

## 5. How this maps to the Studio

> **Out of date (13 Dec 2026):** this flow was replaced by steps 11 to 19 of the plan, which include the owner decisions of 30 Oct. See [technology/animated-objects/plan.md](../technology/animated-objects/plan.md).

Proposed "Object character" flow in the from-photo / Prop Creator, every step a click:
1. Build the object true to shape (extrude from outline per part: seat, back, legs; walls, roof, windows, door).
2. Mark parts: each part gets a role (body, leg, lid, door, drawer, handle, spout, arm) and a stiffness value.
3. Auto rig: hinge bone per marked part at its pivot (pivot picked by clicking an edge), legs get a chain, plus root and a squash helper with baked squash/stretch shapes.
4. Face: pick Face spot (auto suggests from rule 3 above), choose drawn face set (eyes, brows, mouth pictures) or modeled.
5. Motion: choose Walk style (legs, hop, waddle), with secondary motion toggles (lid flap, door swing, cord follow).
6. Every number editable, no caps, defaults from the rules here.

## 6. Gaps

- No primary source found for the exact Lumiere/Cogsworth 1991 rig (it was hand-drawn; the 2017 rigs are not public in detail).
- No firm public bone budgets for mobile; our numbers above are a conservative starting point to measure ourselves.
