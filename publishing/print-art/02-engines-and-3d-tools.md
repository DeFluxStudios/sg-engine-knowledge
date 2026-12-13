# 2. How 3D tools and engines export print pictures

Licenses decide what we may do: GPL and source-available code is study-only, and we never copy it.

## Blender (GPL: study only)

- Transparent output: Render Properties > Film > Transparent, then PNG with color RGBA. The wondershare guide confirms Film > Transparent and recommends PNG [read 2 Nov]; it does not mention RGBA or JPG, so that part is [recall].
- Size is a resolution plus a percentage scale; scripts set `film_transparent = True` at sizes like 2000 x 2000 [search].
- Weak point: the environment can partly show through the soft edge of the clear area (bug T60902), giving cutouts a faint fringe [search; developer.blender.org/T60902 now redirects to projects.blender.org, which refused automated reading, unconfirmed]. Bad for DTF, where any faint pixel gets white ink.
- Turntables are set up by hand: parent the camera or model to an empty and rotate it 360 degrees over N frames [blendernation pages opened 2 Nov but the steps are in videos, unconfirmed in text]. Batch Render lists "easy turntable generation with custom amount of frames" and is sold on marketplaces [read 2 Nov]; Turntable Viewport Pro ($3) has frame count, PNG and MP4 (MP4 needs FFmpeg) [read 2 Nov].

## CLO3D (commercial clothing software)

- A user reports that the clear-background option turns off when "Save Video" is ticked [search; support.clo3d.com refused automated reading, unconfirmed].
- Lesson: save a PNG sequence and build any video afterwards.

## Unreal Engine (Epic source-available license: study only)

- `HighResShot` renders at a multiple of the screen size; forum users report 7K output [search; answers.unrealengine.com is retired and the link now goes to an unrelated forum tag page: dead link, unconfirmed].
- `MergeMaskIntoAlpha` writes the custom-depth mask into the alpha channel [read 2 Nov: the API page says it merges the mask buffer into the bitmap's alpha when masking is on].
- Weak points: the mask does not isolate the subject (objects in front stay in, cut off at the subject's edge), and one user found it worked only with the editor running [search; source dead, unconfirmed].

## NVIDIA Ansel (closed, one vendor)

- A free camera inside the game. "Super resolution" renders the picture in tiles by shifting the view for each tile, then stitches them: up to 32x the screen, up to 63360 x 35640 px in standard mode [read 2 Nov: forums.flightsimulator.com gives the 63360 x 35640 standard-mode figure; the 32x figure is from tomshardware via search only, its page body would not load; developer.nvidia.com/ansel is a dead link now redirecting to a GeForce page with no Ansel details].
- NVIDIA tells developers to turn off vignette and other effects that differ across the frame, or tile seams show [search; the NVIDIA page is gone, unconfirmed].
- The AI up-res mode is ML-based and stops at 7680 x 4320 [read 2 Nov: forums.flightsimulator.com]. Not allowed for us. The plain tiled method is procedural and is the useful idea.
- Weak point: games may ship only the capped AI mode; the Flight Simulator thread asks for the standard (tiled) mode because only the 7680 x 4320 AI mode is offered [read 2 Nov]. Correction: the thread does not say 8x was cut to 4x; that claim is dropped.

## Game photo modes (Forza, Assassin's Creed and others)

- Free camera, filters, depth of field, poses.
- Weak points [read 2 Nov: Steam app 3159330 thread; the Steam 812140 link shows only the store page (no photo mode text), forums.forza.net is a dead link (redirects to the forum home), nexusmods refused automated reading]:
  - Size locked to the screen. In Assassin's Creed Odyssey, Steam's F12 screenshot gave more pixels than the game's own photo mode [unconfirmed: link shows no thread].
  - Shape forced to 16:9 with black bars; confirmed for Steam app 3159330 (pillarboxed ultrawide) [read 2 Nov]; Forza unconfirmed (dead link).
  - Camera distance and collision limits that mods remove [unconfirmed].
  - No clear background.

## Character tools with a photo booth

- VRoid Hub Photo Booth: pose a character with preset or custom animations, save photos or video [search; vroid.com refused automated reading]. VRoid Studio 1.3.0 added 3D printing as an order through pixivFACTORY (Japan only), not a file export; Steam commenters asked for STL export instead [read 2 Nov: Steam event comments]. Correction: it is a print-order service, not an export.
- PixelCabinet (Minecraft skin tool): 3D preview with poses, items and backgrounds, camera presets for "cards" and "hero shots", exports PNG, GIF, video and wallpapers [dead link: pixelcabi.net does not resolve, 2 Nov; unconfirmed]. The closest match to a game-side merch export.
- Minecraft Camera Obscura mod: choose resolution, color mode and dithering when taking the picture [search; modpackindex refused automated reading, unconfirmed].
- Minecraft Dungeons wiki standard views: a fixed set of camera angles and render settings so every character render matches [search; fandom refused automated reading, unconfirmed]. Lesson: named pose and camera presets make merch art consistent.
- Spore (2008) let players order creature merch through partners [recall; no source found this pass; do not rely on it].

## Weak points our export should fix

1. Size tied to the screen: fix with tiled rendering to a set print size (inches x DPI), no cap but memory.
2. Fake clear background (white box, fringe, half-clear shadows): offer alpha snap and a Shadow on or off choice.
3. DPI not written into the file: write the PNG pHYs chunk (see 03-methods.md).
4. sRGB or CMYK confusion: default sRGB and write the sRGB chunk; CMYK only as an option with a loaded profile.
5. Sublimation mirroring done in another app: a Mirror (sublimation) toggle, with a preset for print software that mirrors by itself (01 Sublimation).
6. No flat-color mode for screen print: a Few colors export with one layer per ink.
7. Ad hoc poses and framing: saved pose and camera presets (front, three-quarter, hero, card).
8. Video breaks transparency: turntable as a PNG sequence first, an animated PNG made from the frames as an option.
9. Forced 16:9: print-area shapes from editable size presets (shirt front, pocket, mug wrap, poster, sticker).
