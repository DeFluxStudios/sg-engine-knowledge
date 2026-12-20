# Plan: Object mode in From photos, and Personified object rig

Each step ships on its own, ends with a Studio control, and has a test written first and shown failing against today's code. Line references are to smokingames at a876127 (see `engine-today.md`).

## Part A: Object mode (true-to-shape building)

1. **Kind picker.** From photos gets a first choice: Animal / Object / Furniture / House. Object, Furniture and House skip the landmark step and the animal presets, and `detectBodyType` gets an Object result.
   - Studio: `Kind: Animal, Object, Furniture, House`
   - Test first: pick Furniture, load a chair photo, and assert no landmark step and body type Object. Today it fails: Four legs and a nose prompt.
2. **Front photo for objects.** The Face slot is used as Front for object kinds, and all three outlines reach the builder.
   - Studio: `Photos: Side, Front, Top`
   - Test first: a three-photo object build reads all three masks. Today `inflate` ignores the front one.
3. **Straighten and measure.** A Straighten step for lens bend, one known length to set size, and an optional second length shown as a mismatch in centimeters.
   - Studio: `Straighten`, `Known length (cm)`, `Check length (cm)`, `Mismatch`
   - Test first: a synthetic 100 cm box photo built with a known length of 100 measures within 1 cm. Today scale comes only from the ground line.
4. **Shape per piece: Round / Flat / Lathe / Three-view.** Flat extrudes the outline to a typed depth. Lathe spins half an outline around a clicked center line. Three-view intersects the side, front and top extrusions (max of three fields into `meshField`). Round stays today's `inflate`.
   - Studio: `Shape: Round, Flat, Lathe, Three-view`, `Depth (cm)`
   - Test first: a square outline with Flat gives a box whose side faces are flat to within 0.5 percent and whose `silhouette` overlap with the photo (`iou`) is at least 0.97. Today the cross-section is round and fails.
5. **Sharp edges and low triangle count.** Object pieces skip Taubin smoothing, keep edges above a crease angle with hard normals, and simplify flat areas to stay under 6,000 triangles for furniture.
   - Studio: `Edges: Sharp, Soft`, `Edge round (cm)`, `Triangles`
   - Test first: a Flat cube keeps 12 sharp edges (normal change above 80 degrees) and stays under 200 triangles. Today it is rounded and dense.
6. **Cut into parts.** The user draws cut lines across a photo (seat, back, legs), or picks existing pieces; each part gets its own shape choice from step 4.
   - Studio: `Cut line`, `Parts list`, `Merge`, `Split`
   - Test first: one cut across a chair side photo gives two pieces with no shared triangles. Today it builds one piece.
7. **Fit to Prop Creator shapes (optional per part).** A part can be snapped to a parametric shape (plank, panel, lathe, prism) fitted to its outline, so it stays editable as numbers.
   - Studio: `Fit to: Free shape, Plank, Panel, Lathe, Prism`
   - Test first: a traced tabletop fitted to Plank returns width and depth within 1 cm of the drawn outline.
8. **House building.** Wall outlines extrude to wall thickness, a roof prism comes from the side photo, and door and window rectangles clicked on the front photo are cut out as openings. Interior shell on or off.
   - Studio: `Walls`, `Wall thickness (cm)`, `Roof: Flat, Gable, Hip`, `Add door`, `Add window`, `Interior: On, Off`
   - Test first: a house with one door has a real hole (a ray through the door center hits nothing). Today there are no openings.
9. **Texture from photos.** `photo-coat.js` paints object meshes; flat faces can use the 4-corner perspective correction for a clean straight-on texture.
   - Studio: `Paint from photos`, `Fix face corners`, `Mirror back`
   - Test first: a box painted from a known checker photo puts each checker square on the right face (color sampled at face centers).
10. **Save to the library.** Object models save with snap points, a collider from their parts and the rest check (Prop Creator plan §2, §7, §8 rest check, §10).
    - Studio: `Save to library`, `Collider: Parts, Box`, `Rest check`
    - Test first: a saved table stands on the ground after 2 seconds of physics without tipping.

## Part B: Personified object rig

11. **Part roles and stiffness.** Each part is marked as Body, Lid, Door, Drawer, Handle, Spout, Leg, Cord or Decor, and as Rigid or Soft.
    - Studio: `Role: Body, Lid, Door, Drawer, Handle, Spout, Leg, Cord, Decor`, `Stiffness: Rigid, Soft`
    - Test first: role data saves and reloads unchanged.
12. **Rigid weights.** Rigid parts bind 100 percent to their own bone (`fitPieces`, no blending); Soft parts use `autoWeights`. This should also stop poke-through at joins, the same fault as the pastry cat.
    - Studio: `Weights: One bone per rigid part, Blended`
    - Test first: every vertex of a Rigid part has one bone at weight 1.0. Today `autoWeights` blends and fails.
13. **Hinge and slide joints with limits.** The user clicks an edge to set a hinge line (lids, doors, lamp arms) or a direction for a slide (drawers), with a range.
    - Studio: `Joint: Hinge, Slide, Free`, `Pick hinge edge`, `Open from`, `Open to`
    - Test first: posing a lid past its limit clamps at the limit. Today bones turn freely.
14. **Squash and stretch cage.** A root squash bone keeps volume (other axes 1/sqrt(s)); the squash center moves to the contact point on landing; rotation sits on its own node. Lamp necks and cords use a curve through a bone chain (`fitChain`).
    - Studio: `Squash: On, Off`, `Squash amount`, `Keep volume: On, Off`
    - Test first: stretching by 2 keeps volume within 2 percent; a bottom contact keeps the base on the ground.
15. **Face placement.** The Studio suggests a spot (an existing feature such as a dial, drawer pulls or windows; else the upper third of the biggest front face); the user can drag it. Faces are swappable picture parts (eyes, brows, mouth) using the existing picture-on-a-part support, or a hinged part as the mouth (lid, door, drawer).
    - Studio: `Face: Suggested, Pick spot`, `Eyes`, `Brows`, `Mouth: Picture, Lid, Door, Drawer`
    - Test first: on a box with one big front face, the suggestion lands in its upper third and on its surface (within 1 mm).
16. **Appendages from parts.** Handles and spouts become arms, lids become hats or talking mouths, cords become tails, with secondary motion that follows the body.
    - Studio: `Use as: Arm, Hat, Mouth, Tail, None`, `Follow-through: On, Off`
    - Test first: a hop with follow-through on moves the lid later than the body by at least one frame.
17. **How it moves: Legs, Hop, Waddle.** Objects with leg parts walk on them; others hop or waddle. Each becomes a keyed move from `keyedClip`.
    - Studio: `Moves on: Legs, Hop, Waddle`, `Add arms and legs: None, Two legs, Four legs`
    - Test first: a teapot with Hop lifts off and lands each cycle with the squash at landing; a chair with Legs moves each leg in turn.
18. **Starter moves.** Idle, Hop, Waddle, Lean, Talk (mouth open and close), Look, as keyed clips anyone can edit on the timeline.
    - Studio: `Moves: Idle, Hop, Waddle, Lean, Talk, Look`
    - Test first: each move saves and plays in a game with no bone count above 20.
19. **Export and phone check.** Bake cage and bends into helper bones plus 2 to 4 blend shapes; warn above 20 bones; show frame time in Play so the owner can read it on a phone.
    - Studio: `Bones` (count shown), `Bake for games`, `Frame time (ms)` in Play
    - Test first: a baked model and the live rig match within 1 mm across a played Hop.

## Owner decisions (plain choices; until picked, both are built and the first is the default)
1. Faces on objects: picture faces (eyes and mouth images) first, or modeled faces first? Recommended: pictures.
2. Should objects without legs hop or waddle by default? Recommended: hop.
3. Houses now, or after furniture works? Recommended: after furniture (steps 1-7 first).
4. Should a photo-built object also be editable as Prop Creator numbers (step 7) from the first version? Recommended: yes, as an option per part.
5. Should personified objects get arms and legs added when they have no parts to use? Recommended: no by default, Two legs as an option.

## Owner decisions, 30 Oct

Every option is built and offered in the Studio; the recommended one is the default:
1. Faces: Picture (default) or Modeled.
2. No-leg objects: Hop (default) or Waddle.
3. Houses: built after furniture works (steps 1-7 first); the House kind is still offered once built.
4. Photo-built parts: editable as Prop Creator numbers, a choice per part (on by default).
5. Added limbs on objects with no usable parts: None (default), Two legs, Four legs, Arms.
