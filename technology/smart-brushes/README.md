# Smart brushes

Research of 2 Nov 2026 for the creators' Paint tools (Creature, Character, Prop, Flora). Owner request: the paint cursor shows nothing on the model; reuse the yellow Sculpt ring; research smart brush tools, then build.

Tags in every file: verified by reading the source page this pass ([verified], [read], [V]); from a search summary only ([search], [S]); prior knowledge or our own engineering ([recall], [K], [inference], [I]); [UNVERIFIED] means a first-draft claim the opened source did not back.

Files:
- 01-substance-painter.md: brush properties, lazy mouse, polygon fill, generators, bakers, smart materials, particles
- 02-blender.md: cursor ring, size units, falloff presets, stroke methods, stencils, masks, keys
- 03-2d-paint-apps.md: Krita, Photoshop, Procreate, Lazy Nezumi: spacing, stabilizers, smudge, pressure
- 04-pro-paint-tools.md: ZBrush, Mari, 3DCoat, ArmorPaint: the masks that make a brush "smart"
- 05-engine-plan.md: what our engine has today and the ranked build plan
- sources.md: every URL with how it was checked

Owner rules for anything built from this: procedural only, our own code (no GPL code read or copied; ideas from public docs are fine), every option a Studio control with a recommended default, labels only, drag-or-type numbers with no max, American spelling, words not icons.

Common conclusion of all four topics: the standard brush cursor is a ring lying on the surface, facing the hit normal, radius = brush size in world units, with an inner ring where the soft edge begins, hidden off the model, and a second ring on the mirrored side when Mirror is on.
