# Drawing the human form: still and animated figures

Checked 13 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

This note connects classical figure drawing and character animation (proportions, gesture, weight shift, building the body from simple 3D shapes, head construction, hands and feet, clothing folds, skin lighting, walk cycles, idle breathing and follow-through) with exact 2D construction in **`skia-python`**, the Python bindings for the Skia graphics library. It pairs with [the Skia Python master class](skia-python-masterclass.md).

The source notes say every Python helper below was run on `skia-python 144.1` on 13 Dec 2026, and that every outside link returned a working page that day. Neither was repeated during this adaptation.

**About sources and code.** The drawing advice below is a summary in this note's own words of ideas taught in the books and sites listed in section 10; nothing is quoted from them and there are no images. The books are paid; buy or borrow them for the full teaching. The Python code is the notes' own, written for them and live-tested. The code blocks on this page are offered under the MIT License (full text in the repo's `LICENSE`); the page's text stays under CC BY 4.0. An independent check on 19 Dec 2026 found no matching published source; the blocks use standard techniques and the notes' own values.

**Words used below.**
- **H (head unit)**: the height of the figure's own head, used as a ruler for the rest of the body.
- **Gesture / line of action**: one flowing curve that sums up the movement of a pose.
- **Contrapposto**: the natural standing pose where the hips tilt one way and the shoulders the other because weight rests on one leg.
- **Terminator**: the edge on a form where light turns into shadow.
- **Subsurface scattering (SSS)**: light that enters skin, bounces around inside and comes out nearby, which makes shadow edges on skin look warm.
- **IK (inverse kinematics)**: working out joint angles (elbow, knee) from where the hand or foot should end up.
- **Phase**: a number from 0 up to 1 saying how far through a repeating cycle a frame is.

## 1. Six common reasons drawn or generated figures look stiff

The notes list these as the usual causes of figures that look stiff or uncanny:
1. **Symmetrical "soldier" poses.** Level shoulders, level hips, evenly spaced feet and mirrored arms. Real people put weight on one leg and twist a little.
2. **Limbs of constant thickness.** Drawing arms and legs as even strokes or capsules loses the rhythm of bone and muscle (shoulder muscle, upper arm, narrow elbow, fuller forearm, thin wrist).
3. **Feet that float.** Feet that do not share one ground plane, or have no dark contact shadow, look pasted on.
4. **Flat faces.** Features placed on a flat oval with no skull volume, brow ridge or jaw plane fall apart in any three-quarter view.
5. **Gray or muddy-black skin shadows.** Darkening skin with black kills it; real skin gets warmer and more saturated near the shadow edge before cooling in the deepest shadow (see section 8).
6. **Unreadable silhouettes.** Arms crossed tightly over the body with no gaps make a pose hard to read at card or phone size.

## 2. Proportions and style, measured in head units (H)

Measure each figure against its own head height (1H). Changing the total height in heads is the quickest way to move between realism and a softer storybook look. The values below are the notes' working numbers; the reading list points to Andrew Loomis, *Figure Drawing for All It's Worth* (1943), for proportion charts:

| Style | Total height | Eye line (from chin) | Shoulder width | Feel |
| --- | --- | --- | --- | --- |
| **Heroic or gritty adult** | 7.5H to 8.0H | 0.50H | 2.0H to 2.3H | Long legs, crisp jaw, strong silhouette |
| **Naturalistic adult** | 7.0H to 7.5H | 0.50H | 1.8H to 2.0H | Grounded everyday build |
| **Stylized adventure or teen** | 6.0H | 0.48H | 1.6H to 1.8H | Expressive head, nimble limbs |
| **Storybook child** | 4.5H to 5.5H | 0.42H to 0.45H | 1.3H to 1.5H | Larger skull, softer jaw, shorter limbs |

### Landmarks for a 7.5H standing adult (top of head = 0.0H)
- Chin: 1.0H
- Pit of the neck (sternal notch): 1.3H
- Shoulder line: 1.4H
- Base of the chest: 2.0H
- Navel, waist and resting elbows: 2.8H to 3.0H
- Hip joints and crotch (middle of the body): 3.75H to 4.0H
- Wrists with arms hanging: 4.0H to 4.1H; fingertips 4.7H to 4.8H (mid-thigh)
- Bottom of the kneecap: 5.5H
- Ankles: 7.1H; soles: 7.5H

Arm rule of thumb from the notes: the upper arm (shoulder to elbow) and forearm (elbow to wrist) are nearly equal, about 1.4H and 1.3H on a 7.5H adult, and the hand is about as long as the face from chin to hairline (about 0.75H).

## 3. Gesture, line of action and weight shift

Solve the **pose before the anatomy**. This order is the notes' own advice; [Proko](https://www.proko.com/) and Michael Mattesi's [Drawing Force](https://drawingforce.com/) teach gesture in general:
1. **Line of action.** Draw one continuous C or S curve from the top of the head down the spine into the foot that carries the weight. Avoid building a figure on a straight vertical line.
2. **Contrapposto (opposite tilts).** In Skia's canvas, y grows downward and positive angles turn clockwise. With weight on the **viewer's right leg**, that hip rises (hip angle about -8 to -14 degrees) and the shoulders tilt down on the weight side (shoulder angle about +6 to +12 degrees) so the head stays balanced. Flip both signs when the weight is on the viewer's left leg.
3. **Balance line.** For any standing pose, drop a vertical line from the pit of the neck. It should land over the ankle that carries the weight, or between the feet if weight is shared. If it falls outside the feet, the figure reads as falling or running.
4. **Silhouette test.** Fill the whole figure in black on white. If you cannot tell at once where the head looks, what the hands hold and which leg bears weight, open up the gaps between arms, body and legs.

## 4. Building the body from 3D shapes

Think of the body as solid shapes that fit together, not flat outlines. Proko's figure lessons teach the torso as two masses called the "Bean" and "Robo-Bean" ([Proko](https://www.proko.com/)); George B. Bridgman's *Constructive Anatomy* (1920) and Michael Hampton's *Figure Drawing: Design and Invention* (2009) both build figures from interlocking blocks. In the notes' own summary:
- **Torso.** Treat the ribcage as a tilted egg (about 1.5H tall) and the pelvis as a shorter tilted wedge or box (about 1.0H), joined by a bendable waist that squeezes on the bent side and stretches smoothly on the open side.
- **Curve against straight.** Most body parts set a fuller muscle curve on one side against a flatter bone or tendon edge on the other: the rounded outer shoulder and upper arm against the flatter inner arm; the curved front thigh and back of the calf against the flatter shin.
- **Uneven joint landmarks.**
  - **Calves:** the outer calf bulge sits **higher** than the inner one, while the inner ankle bone sits **higher** than the outer ankle bone.
  - **Forearms:** widest just below the elbow, narrowing smoothly to a flat, bony wrist.

### `skia-python` helpers: two-bone IK and a tapered limb (this note's own code)

`solve_2bone_ik` uses the law of cosines to place an elbow or knee between a fixed root and a target; `build_tapered_limb` wraps a smooth outline around a center line with a chosen radius at each point.

```python
import math, skia

def solve_2bone_ik(root, target, l1, l2, bend_dir=1.0):
    """Analytical 2-bone IK for arms/legs. bend_dir (+1 or -1) picks elbow/knee side."""
    rx, ry = root
    tx, ty = target
    dx, dy = tx - rx, ty - ry
    raw_dist = math.hypot(dx, dy)
    dist = max(abs(l1 - l2) + 1e-4, min(l1 + l2 - 1e-4, raw_dist))
    cos_a = max(-1.0, min(1.0, (l1 * l1 + dist * dist - l2 * l2) / (2.0 * l1 * dist)))
    base_ang = math.atan2(dy, dx)
    joint_ang = base_ang + bend_dir * math.acos(cos_a)
    jx = rx + l1 * math.cos(joint_ang)
    jy = ry + l1 * math.sin(joint_ang)
    return (jx, jy), (rx + dist * math.cos(base_ang), ry + dist * math.sin(base_ang))

def build_tapered_limb(pts, radii):
    """Build a closed, smooth skia.Path around a centerline with anatomical radii."""
    left, right = [], []
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        if i == 0:
            tx, ty = pts[1][0] - x, pts[1][1] - y
        elif i == n - 1:
            tx, ty = x - pts[i - 1][0], y - pts[i - 1][1]
        else:
            tx, ty = pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]
        ln = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / ln, tx / ln
        r = radii[i]
        left.append((x + nx * r, y + ny * r))
        right.append((x - nx * r, y - ny * r))
    ring = left + list(reversed(right))
    pb = skia.PathBuilder()
    start = ((ring[-1][0] + ring[0][0]) * 0.5, (ring[-1][1] + ring[0][1]) * 0.5)
    pb.moveTo(*start)
    for i in range(len(ring)):
        p1 = ring[i]
        p2 = ring[(i + 1) % len(ring)]
        pb.quadTo(p1[0], p1[1], (p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5)
    pb.close()
    return pb.detach()

# Example: shoulder -> upper arm -> narrow elbow -> full forearm -> wrist
shoulder, hand_target = (220.0, 170.0), (335.0, 255.0)
elbow, wrist = solve_2bone_ik(shoulder, hand_target, 78.0, 72.0, bend_dir=1.0)
arm_pts = [
    shoulder,
    ((shoulder[0] + elbow[0]) * 0.5, (shoulder[1] + elbow[1]) * 0.5),
    elbow,
    (elbow[0] * 0.65 + wrist[0] * 0.35, elbow[1] * 0.65 + wrist[1] * 0.35),
    wrist,
]
arm_path = build_tapered_limb(arm_pts, [17.0, 15.5, 11.5, 13.5, 7.5])
```

## 5. The head and face

The head method below follows the idea Andrew Loomis teaches in *Drawing the Head and Hands* (1956): start from a ball for the skull and place the features on its curved surface. In the notes' own words:
1. **Ball with flattened sides.** Start with a sphere for the skull and cut a flat oval off each side at the temples (about two thirds of the ball's height).
2. **Face in thirds.** Hairline to brow, brow to the base of the nose, and nose base to chin are roughly equal.
3. **Ear placement.** The ear sits in the back half of the flat side, between the brow line and the base of the nose; it shifts up or down opposite to the head's nod.
4. **Eyes and mouth.** The eyes sit at the vertical middle of the whole head (0.50H for adults, about 0.43H for children), one eye-width apart. The mouth sits about a third of the way from nose base to chin, with its corners roughly below the inner edge of each iris.
5. **Main light planes.** The notes use the "Asaro head" (a head simplified into flat planes) as a mental model: separate the front of the face from the side planes of temple and cheek, and shade the **planes that face down**: under the brow (the eye sockets), under the nose, the upper lip (which angles slightly in) and the jaw's shadow on the neck.

### `skia-python` helper: head landmarks for three-quarter views (this note's own code)

```python
def build_loomis_head(cx, cy, r, yaw=0.35, pitch=0.0):
    """Compute Loomis head landmarks for 3/4 views (for front view yaw=0, place symmetric ears at cx +/- r)."""
    shift_x = math.sin(yaw) * r * 0.85
    brow_y = cy + math.sin(pitch) * r * 0.5
    nose_y = brow_y + r * 0.58
    chin_y = brow_y + r * 1.18
    mouth_y = nose_y + (chin_y - nose_y) * 0.36
    ear_x = cx - math.sin(yaw) * r * 0.62
    ear_y = cy + r * 0.30 - math.sin(pitch) * r * 0.35
    return {
        "cranium": (cx, cy, r),
        "brow": (cx + shift_x, brow_y),
        "nose": (cx + shift_x * 1.08, nose_y),
        "mouth": (cx + shift_x * 0.98, mouth_y),
        "chin": (cx + shift_x * 0.72, chin_y),
        "ear": (ear_x, ear_y),
    }
```

## 6. Hands, feet and foreshortening

Foreshortening means drawing something that points toward or away from the viewer, so it looks shorter than it is. The notes' guidance, in summary (Loomis's *Drawing the Head and Hands* also builds hands from simple blocks):
- **Hands: not five equal sticks.**
  - Block the **palm** as a slightly curved mitten shape, about as long as the middle finger.
  - Attach the **thumb** on a fleshy wedge at the side of the palm, angled about 45 degrees out of the palm's plane.
  - Set the knuckles on a **gentle arch** that peaks at the middle finger; in relaxed poses, pair index with middle and ring with little finger rather than spreading all four evenly.
- **Feet.** Build them as a sturdy wedge: a rounded heel, a sloping top and a flat toe box. Always put a dark **contact line** right under the sole where it meets the floor.
- **Foreshortening.**
  - **Overlap at T-junctions**: the outline of the nearer part runs cleanly in front of the farther part.
  - **Shorten the length, keep or grow the width**: a forearm pointing at the viewer gets much shorter while the hand looks bigger.
  - **Curve cross-lines** such as sleeve edges, bracers and rings as ellipses bending toward the viewer; they sell depth at once.

## 7. Clothing folds and gear

Clothing is a second sculpted layer, shaped by **gravity** and by **tension points** (shoulders, elbows, waist or belt, knees). Folds sort into the seven classic types (pipe, zigzag, spiral, half-lock, diaper, drop and inert) from Burne Hogarth's *Dynamic Wrinkles and Drapery* (1992; see the reading list):
- **Fold families.**
  - **Pipe folds**: vertical tubes hanging from one point (cloaks, curtains, skirts).
  - **Zigzag folds**: accordion creases where cloth compresses inside bent elbows, knees and tucked boots.
  - **Diaper folds**: U-shaped sags hanging between two tension points (scarves, loose shirts).
  - **Spiral folds**: folds that wrap around a sleeve or trouser leg when the limb twists.
  - **Half-lock, drop and inert folds**: a sharp kink where cloth turns at a bent joint (half-lock), cloth falling freely off a ledge or shoulder (drop), and cloth lying in a heap on a floor or lap (inert).
- **Edge thickness.** Never end a sleeve, collar, cloak hem or strap as a bare color change. Give every garment edge a visible 2 to 4 pixel lip and a narrow `kMultiply` cast shadow on the skin or cloth beneath.

## 8. Light, form shadows and living skin

The notes apply a five-step light model to every major form (head, ribcage, limbs). This is the notes' own grouping; see the reading list in section 10:
1. **Highlight**: the smallest bright accent facing the light (nose bridge, brow, cheekbone, shoulder).
2. **Halftone**: the base skin or cloth color as it turns toward the light.
3. **Core shadow**: the darkest band, where light just skims off the form (the terminator).
4. **Reflected light**: a slightly lighter, environment-tinted fill inside the shadow side. It must stay darker than the darkest halftone on the lit side.
5. **Ambient occlusion**: the deepest darks in tight creases (nostrils, lip corners, under the chin, armpits, between fingers, under the soles).

### Subsurface scattering and the color zones of the face
- **Warm edge on the terminator.** Light enters skin, scatters off blood near the surface and comes back out, so the narrow band along the shadow edge turns **warmer and more saturated** (terracotta, burnt sienna or rose) before cooling to violet or indigo in the core shadow.
- **Three color zones of the face**, an idea the notes credit to James Gurney ([Gurney Journey](https://gurneyjourney.blogspot.com/)). On light to medium skin, the forehead leans slightly golden; the cheeks, nose tip and ears lean redder (more blood vessels); the jaw and chin lean slightly cooler or olive. On deeper skin tones, keep shadows deep brown or plum, with crisp, sky-tinted highlights instead of washing them out with white.

### `skia-python` helper: warm terminator shading clipped to a form (this note's own code)

```python
# Assumes c = surface.getCanvas() and arm_path from Section 4.
# Clip a warm-terminator -> cool-core-shadow gradient cleanly onto arm_path.
c.saveLayer(skia.Rect.MakeWH(512, 512), skia.Paint())
c.drawPath(arm_path, skia.Paint(AntiAlias=True, Color=skia.ColorSetRGB(214, 168, 138)))
shadow_grad = skia.GradientShader.MakeLinear(
    points=[(220, 145), (275, 255)],
    colors=[
        skia.ColorSetARGB(0, 190, 95, 75),     # lit side (transparent)
        skia.ColorSetARGB(95, 175, 72, 58),    # warm SSS terminator band
        skia.ColorSetARGB(155, 68, 52, 78),    # cool violet core shadow
    ],
    positions=[0.0, 0.52, 1.0],
)
c.drawPath(arm_path, skia.Paint(
    AntiAlias=True, Shader=shadow_grad, BlendMode=skia.BlendMode.kSrcATop
))
c.restore()
```

## 9. Animating the figure: walk cycles, idle life and follow-through

Good figure animation is **timed weight transfer**, not rigid parts sliding from A to B. The notes draw five working rules from Richard Williams, *The Animator's Survival Kit* (2001), and Frank Thomas and Ollie Johnston, *The Illusion of Life: Disney Animation* (1981), restated here in the notes' own words and numbers:

1. **Wind-up, action, overshoot, settle.** Do not start a turn, jump or arm raise on frame 0. Dip 2 to 4 frames the other way, snap through a wide in-between, overshoot by 10% to 15%, then settle with a damped spring.
2. **Move on arcs.** Hands, feet and heads swing around joints, so move every end point along a curve, never a straight line.
3. **Squash and stretch that keeps volume.** When a body or head squashes vertically (`sy = 0.92`), widen it (`sx = 1.0 / sy`) so the area stays the same.
4. **Overlapping action (lag).** Shoulders, head, hair, cloaks and hanging props trail the pelvis by 0.04 to 0.15 of a cycle (2 to 5 frames). Nothing starts or stops on the same frame.
5. **Animating "on twos" (12 to 15 fps).** Hand-drawn style characters look livelier, and sprite sheets or animated WebP files are about half the size, at 12 or 15 frames per second with clear held key poses, even while fog or particles behind them move at 60 fps.

### The four-key walk cycle (contact, down, passing, up)
The four key poses below are the standard walk breakdown taught in *The Animator's Survival Kit*. For a two-step loop with phase from 0 up to 1:
- **0.00 Contact** (right foot forward, left back): pelvis at neutral height; arms swing opposite to the legs.
- **0.125 Down** (catching the weight): pelvis at its **lowest point**; the front knee bends to absorb weight; the head dips 1 to 2 frames later.
- **0.25 Passing**: the supporting leg straightens under the pit of the neck; the free leg passes by, bent.
- **0.375 Up** (push-off): pelvis at its **highest point**; the back toe pushes off.
- **0.50 to 1.00**: mirror for the left step, so 1.00 joins back to 0.00.
- **Foot lock.** While a foot supports weight (phase 0.0 to 0.5 for that foot), pin it to `ground_y` so it never slides or sinks; lift it along a smooth arc while it swings (0.5 to 1.0).

### Gentle idle breathing and small signs of life
- **Breathing loop (3 to 4 seconds).** Raise the ribcage 2 to 4 pixels and widen it about 1.8% on the in-breath, with the shoulders following 0.08 of a cycle later and the feet staying planted.
- **Natural blinks.** Quick 120 to 180 ms blinks every 2.5 to 5 seconds (1 frame half closed, 1 to 2 frames closed, 2 frames opening), at uneven intervals rather than a steady beat.
- **Trailing parts.** Drive cloaks, scarves and hair tips with a lagged wave (`phase - 0.15`) or a damped spring so motion carries on after the body stops.

### `skia-python` animation helpers: walk cycle, idle breath and damped spring (this note's own code)

```python
# Pairs directly with solve_2bone_ik and build_tapered_limb from Section 4.
def sample_walk_cycle(phase, cx, ground_y, H, facing=1.0):
    """Return seamless 2-step walk-cycle targets for phase in [0, 1).
    Follows Contact (0.0) -> Down (0.125) -> Passing (0.25) -> Up (0.375).
    """
    tau = 2.0 * math.pi
    leg_len = 3.5 * H
    stride_x = 1.15 * H
    lift_h = 0.42 * H

    # Pelvis bobs twice per 2-step cycle: lowest at Down (0.125, 0.625), highest at Up (0.375, 0.875)
    bob = 0.14 * H * math.sin(2.0 * tau * phase)
    pelvis_y = ground_y - (leg_len - 0.22 * H) + bob
    pelvis = (cx, pelvis_y)

    # Chest and head follow with subtle phase lag for overlapping action
    chest_bob = 0.14 * H * math.sin(2.0 * tau * (phase - 0.04))
    head_bob = 0.14 * H * math.sin(2.0 * tau * (phase - 0.08))
    chest = (cx + facing * 0.08 * H, pelvis_y - 2.1 * H + (chest_bob - bob))
    head = (cx + facing * 0.14 * H, chest[1] - 1.1 * H + (head_bob - chest_bob))

    def foot_pos(p):
        p = p % 1.0
        if p < 0.5:
            t = p / 0.5
            return (cx + facing * stride_x * (0.5 - t), ground_y)
        t = (p - 0.5) / 0.5
        return (cx + facing * stride_x * (-0.5 + t), ground_y - lift_h * math.sin(math.pi * t))

    r_foot = foot_pos(phase)
    l_foot = foot_pos(phase + 0.5)

    arm_amp = 0.85 * H
    r_swing = -math.cos(tau * phase)
    l_swing = math.cos(tau * phase)
    r_hand = (chest[0] + facing * arm_amp * r_swing, chest[1] + 2.2 * H - 0.18 * H * abs(r_swing))
    l_hand = (chest[0] + facing * arm_amp * l_swing, chest[1] + 2.2 * H - 0.18 * H * abs(l_swing))

    return {
        "pelvis": pelvis, "chest": chest, "head": head,
        "r_foot": r_foot, "l_foot": l_foot,
        "r_hand": r_hand, "l_hand": l_hand,
    }

def sample_idle_breath(phase, H):
    """Seamless idle breathing + phase-lagged secondary cloak/hair sway for phase in [0, 1)."""
    tau = 2.0 * math.pi
    breath = 0.5 - 0.5 * math.cos(tau * phase)
    shoulder_lag = 0.5 - 0.5 * math.cos(tau * (phase - 0.08))
    cloak_sway = math.sin(tau * (phase - 0.15))
    return {
        "chest_dy": -0.06 * H * breath,
        "chest_sx": 1.0 + 0.018 * breath,
        "shoulder_dy": -0.05 * H * shoulder_lag,
        "cloak_dx": 0.12 * H * cloak_sway,
    }

def step_spring(pos, vel, target, stiffness=180.0, damping=18.0, dt=1.0 / 60.0):
    """Semi-implicit Euler damped spring for overshoot/settle and hanging props."""
    acc = (target - pos) * stiffness - vel * damping
    vel = vel + acc * dt
    pos = pos + vel * dt
    return pos, vel
```

## 10. References and reading list

In suggested study order. Paid books have no link; buy or borrow them.

| Title | Author | Year | Type | Cost | Link | What it teaches |
| --- | --- | --- | --- | --- | --- | --- |
| Proko figure drawing and anatomy | Stan Prokopenko | Ongoing | Lessons, site | Free (paid courses) | https://www.proko.com/ | Gesture, the Bean and Robo-Bean torso, the Loomis head, body landmarks. |
| Gurney Journey | James Gurney | Ongoing | Blog | Free | https://gurneyjourney.blogspot.com/ | A painter's notes on color temperature zones of the face, terminator saturation, bounce light and drapery. |
| Drawing Force | Michael Mattesi | Ongoing | Site, method | Free articles (paid books) | https://drawingforce.com/ | Line of action, directional force and weight transfer so poses feel alive. |
| Line of Action | Line of Action | Ongoing | Practice tool | Free | https://line-of-action.com/ | Timed gesture, hand, foot and expression practice with photo reference. |
| Quickposes | Quickposes | Ongoing | Practice tool | Free | https://quickposes.com/en | Fast pose, proportion and foreshortening reference browser. |
| Scott Eaton anatomy | Scott Eaton | Ongoing | Reference, site | Free articles (paid courses) | https://www.scott-eaton.com/ | A sculptor's reference on muscle volume, joint landmarks and how forms meet. |
| Figure Drawing for All It's Worth | Andrew Loomis | 1943 | Book | Paid | (print or ebook) | Proportion charts for heroic, normal and child figures; mannequins in perspective; balance. |
| Drawing the Head and Hands | Andrew Loomis | 1956 | Book | Paid | (print or ebook) | The ball-and-plane head, facial thirds, age and style changes, block hands. |
| Figure Drawing: Design and Invention | Michael Hampton | 2009 | Book | Paid | (print or ebook) | From gesture to simple boxes and cylinders to simplified muscle groups and drapery. |
| Constructive Anatomy | George B. Bridgman | 1920 | Book | Paid | (print or ebook) | Interlocking wedge and block masses, twisting torsos, bold light and shadow planes. |
| Dynamic Wrinkles and Drapery | Burne Hogarth | 1992 | Book | Paid | (print or ebook) | The seven classic fold types and how cloth hangs, bends and twists on a figure. |
| Color and Light: A Guide for the Realist Painter | James Gurney | 2010 | Book | Paid | (print or ebook) | Skin subsurface scattering, terminator saturation, ambient occlusion and atmospheric light. |
| The Animator's Survival Kit | Richard Williams | 2001 | Book | Paid | (print or ebook) | Frame-by-frame walk cycles (contact, down, passing, up), weight, spacing and overlapping action. |
| The Illusion of Life: Disney Animation | Frank Thomas, Ollie Johnston | 1981 | Book | Paid | (print or ebook) | The twelve principles of animation, including anticipation, arcs, squash and stretch, follow-through and appeal. |

## 11. Twelve-point checklist for still and animated figures

1. **Pick the head-unit size first** (4.5H to 5.5H storybook child, up to 7.5H to 8H heroic adult) and derive every limb length from H.
2. **Draw a C or S line of action** before placing ribcage and pelvis; never stack parts on a straight vertical.
3. **Tilt shoulders against hips** (contrapposto) and check that the balance line from the pit of the neck lands over the supporting ankle.
4. **Run the black-silhouette test**: clear gaps around the neck, waist, hands and held props.
5. **Taper every limb** (`build_tapered_limb` with shoulder, upper arm, elbow, forearm and wrist, or thigh, knee, calf and ankle profiles), setting curved sides against flatter sides.
6. **Build heads from a ball** (`build_loomis_head`) with brow, nose and chin thirds and the ear between brow and nose base.
7. **Set fingers on a curved knuckle arch** attached to a mitten palm and a thumb wedge.
8. **Plant feet on one ground plane** with dark contact shadows under the soles.
9. **Give clothing and gear thickness** (2 to 4 pixel edges plus cast shadows) and anchor folds at tension points.
10. **Shade skin with a warm terminator band** fading into cool violet or indigo shadow, saving the deepest darks for tight creases.
11. **Lock supporting feet to `ground_y` and bob the pelvis twice per two-step walk** (`sample_walk_cycle`), with arms swinging opposite the legs on arcs.
12. **Lag trailing parts behind the body** (`sample_idle_breath`, `step_spring`) and check that loops close cleanly (phase 0.0 matches 1.0).

## Fit for a game or engine like SmokinGames

The helpers suit procedural 2D characters, card art and simple rigs: proportions from H, IK for limbs and phase-driven walk and idle loops can drive sprites or vector puppets without hand animation, and the same rules work as a critique checklist for drawn or generated character art.

## Unverified

- The proportion table, landmark heights and arm and hand ratios (section 2) are the notes' working values; the reading list points to Loomis for proportion charts but gives no page reference, and the book has no link.
- The anatomy, head, hand, foot, fold and lighting guidance (sections 4 to 8) is summarized from the listed books and sites without page references; the "Asaro head" is named without a link.
- The fold family names in section 7 are given without a source in the notes; the credit to Burne Hogarth's *Dynamic Wrinkles and Drapery* (Watson-Guptill, 1992) was added during this adaptation as the source commonly given for that list; a library record confirms the book, but the list itself was not checked against it.
- The timing numbers in section 9 (2 to 4 frame dips, 10% to 15% overshoot, 0.04 to 0.15 cycle lag, blink timing, breathing amounts, file size halving at 12 to 15 fps) are the notes' own working values, not quoted figures from the books.
- The helpers were tested only in the source notes' own run on `skia-python 144.1`.
