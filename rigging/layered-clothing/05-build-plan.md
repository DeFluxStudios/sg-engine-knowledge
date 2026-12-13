# Ranked build plan

Each step: what the user sees, Studio control and default, and a numeric check that fails first on today's code (not a screenshot check). Shared gate: bake every preset (chunky first) through a fixed pose set (rest, elbows 90 and 150, arms forward 30 and 60, arms up, arms back 20, upper-arm turn 20, twist, crouch, lean, run frames) and count garment points inside the body with the winding number test of `tools/person-outfit-test.js`.

## 1. Test every preset and every arm pose
- Sees: nothing; it turns the problem into a failing number.
- Control: none.
- Test: make the KNOWN arm lines pass/fail across all six presets. Fails today: chunky elbows 90 = 45, arms forward 60 = 127 (04).

## 2. Hide the body under clothing (method A)
- Sees: no skin poking through shirts in any move.
- Control: per layer "Hide body under it", default On; "Visible edge" in cm, default 2, drag or type, no max.
- Test: count body triangles drawn inside the shirt across the pose set; never zero today, must reach zero while collar and cuff skin rings stay visible (ring count above zero).
- Legal check: Roblox patent US12190427B2 covers hidden surface removal for layered clothing built on inner and outer cages (read 2 Nov). This step hides body triangles by a ray bake with no cages; a lawyer still compares it with the claims before it ships.

## 3. Pose-time push-out against body shapes (method D)
- Sees: sleeves stop sinking at the elbow on chunky and child.
- Control: "Push out from body", default On; "Body shape padding" in mm, default 3.
- Test: shirt points inside arm pieces at elbows 90 on chunky must be 0 (today 45); the shadow pass uses the same shape (depth material check).

## 4. Gaps in the Studio
- Sees: Gap from body, Thickness and Gap between layers as numbers on each layer.
- Defaults: today's 2 mm, 4 mm, 3 mm; the 4 cm armpit blend under an Advanced label.
- Test: changing Gap from body in saved data changes the measured rest gap; fails today because the code uses fixed numbers.

## 5. Smooth copied weights (method B, Abdrashitov 2023)
- Sees: no creases or tearing at armpit and shoulder.
- Control: "Weights: Copy from body", default On, with Distance limit (default 5% of the garment's bounding-box diagonal) and Angle limit (default 35 degrees) under Advanced, drag or type, no max.
- Fill-in: rejected points are solved with the paper's mix of Dirichlet and Laplacian energies (cotangent Laplacian with an area matrix), not a plain neighbor average. Rewritten 2 Nov after reading the paper: the earlier plan rested on about 30 degrees and a simple average, both wrong.
- Test: largest weight difference between neighboring shirt points below a set number (fails today at the armpit); pose-set inside count drops below the step 1 numbers.

## 6. Bind clothing to the body surface (method C)
- Sees: any body shape and any pose keeps clothing outside; chunky fits like slim.
- Control: "Keep outside body", default On; "Minimum gap" 3 mm; "Follow surface" default Auto.
- Order: CPU in the Creator preview first, GPU texture later; far LOD tiers fall back to step 5.
- Test: shared gate at zero for all presets; fails today at arms forward 30.

## 7. One welded body (handoff "plan step 3")
- Sees: no seam between arm and torso; removes the torso-in-arm failure at its root.
- Test: torso-in-arm count in the upper-arm-turned pose is zero; today that pose has 182-368 shirt points inside the body (torso-in-arm and sleeve-in-torso together, 04).

## 8. Layer order number
- Sees: shirt stays under jacket whatever the list order.
- Control: "Layer order", default by kind (underwear 0, shirt 1, sweater 2, jacket 3), no cap.
- Test: L2 extended to any two layers swapped in the list; fails today.

## 9. Blob-method bodies
- Make the inside test work for blob bodies (closed surface), then run the gate on them. Today it cannot run.

## Later
- Generated cages (method E) only if outside makers upload garments. Legal check first: Roblox US11615601B2 and US12374067B2 cover mapping a garment's inner cage to the body cage and the next garment's inner cage to the first one's outer cage.
- Cloth physics (method H) for skirts and capes, a separate project.
- Depth bias (method G) as an internal last layer, no control.
