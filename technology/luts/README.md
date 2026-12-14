# Color grading lookup tables (LUTs)

A **lookup table (LUT)** is a small 3D grid of colors: for each input color the game looks up a replacement color, so one file can change the whole mood of the picture. These six are 32x32x32 grids (32,768 entries) saved as **.cube** files, a plain-text format used by Adobe and DaVinci Resolve.

All six were made by `make-luts.mjs` in this folder. The exact maths for each look is written as comments in that script.

The looks work on **display colors**: the final 0..1 values after the image has been converted for the screen (sRGB encoding). This is because the engine runs `LUTPass` after `OutputPass`, the step that does that conversion.

## The looks

| File | In plain words |
|---|---|
| `neutral.cube` | Changes nothing. Every color comes out exactly as it went in. Use it to test that the LUT setup works, or as the "off" setting. |
| `warm.cube` | Like a sunnier white balance (about 400 K warmer). Skin looks healthier and more golden, grass turns a little yellow-green, the sky gets slightly less blue. Black and white stay where they are. |
| `cool.cube` | The opposite of Warm. Skin looks paler, grass a bit bluer-green, the sky crisper and bluer. Good for overcast, winter or early-morning scenes. |
| `faded-film.cube` | Like an old photo print. Black becomes a soft dark gray (about 0.06) and white a slightly dim white (about 0.94). A gentle S-curve keeps some punch in the middle. Colors are 15% grayer, and bright areas lean slightly warm. Skin looks soft, grass looks muted, skies look hazy. |
| `vivid.cube` | Stronger colors (+25% saturation) and a little more contrast. Grass and skies become rich and bright, but skin can start to look orange if used at full strength. Very strong colors are rolled off gently instead of being cut off flat. |
| `night.cube` | A moonlight look. Colors are 40% grayer, middle tones get darker, and everything gets a blue tint. Pure white is barely changed, so lamps, windows and the moon still stand out. Skin turns cool and gray, grass turns dark blue-green, and skies turn deep blue. |

Every output is limited to the range 0..1. On the gray line (from black to white), each channel only ever goes up as the input gets brighter, so no look flips light and dark (the tests check this).

## How to load in three.js

```js
import { LUTCubeLoader } from 'three/addons/loaders/LUTCubeLoader.js';
import { LUTPass } from 'three/addons/postprocessing/LUTPass.js';

const lut = await new LUTCubeLoader().loadAsync('luts/warm.cube');
composer.addPass(outputPass);                       // OutputPass first
const lutPass = new LUTPass({ lut: lut.texture3D, intensity: 0.6 });
composer.addPass(lutPass);                          // LUTPass after it
// lutPass.intensity: 0 = original picture, 1 = full look; values between blend the two.
```

How the loader reads the file (checked in three.js r186, `three@0.186.0` from npm, read locally; the npm registry now lists 0.187.0 as latest and r187 is not yet checked [checked 13 Dec 2026: https://registry.npmjs.org/three]):

- It finds `TITLE "..."`, `LUT_3D_SIZE`, `DOMAIN_MIN` and `DOMAIN_MAX`. Every line that is just three numbers counts as a data row (`examples/jsm/loaders/LUTCubeLoader.js:112`).
- It copies the rows, in file order, into a 3D texture that is `size` wide (`LUTCubeLoader.js:157-168`). The texture's x axis is red, so **red must change fastest**, then green, then blue. That is the standard Adobe/Resolve order, and the order these files use.
- By default it stores the values as 8-bit numbers (`LUTCubeLoader.js:42`). Call `setType(FloatType)` if you need finer steps.
- `LUTPass` blends the original and graded colors by `intensity` (`examples/jsm/postprocessing/LUTPass.js:51`).
- Online copy of the loader: https://github.com/mrdoob/three.js/blob/r186/examples/jsm/loaders/LUTCubeLoader.js
- Background on the .cube format: Adobe "Cube LUT Specification" 1.0, https://web.archive.org/web/20220215173646/https://wwwimages2.adobe.com/content/dam/acom/en/products/speedgrade/cc/pdfs/cube-lut-specification-1.0.pdf (I have not checked this link in this session; the row order was confirmed from the loader code above.)

## Regenerate and test

From the repository root (Node 22, no packages needed):

```sh
node technology/luts/make-luts.mjs
node --test 'technology/luts/*.test.mjs'
```

Keep the quotes around the glob. On Node 22, `node --test technology/luts/` fails because Node tries to load the folder as a module. The output is the same on every run. Each file is about 0.88 MB, with 6 decimal places per number.

Test output (2026-10-10, Node v22.22.0):

```
ok 1 - neutral: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 2 - neutral: gray axis is monotonic per channel
ok 3 - warm: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 4 - warm: gray axis is monotonic per channel
ok 5 - cool: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 6 - cool: gray axis is monotonic per channel
ok 7 - faded-film: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 8 - faded-film: gray axis is monotonic per channel
ok 9 - vivid: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 10 - vivid: gray axis is monotonic per channel
ok 11 - night: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]
ok 12 - night: gray axis is monotonic per channel
ok 13 - neutral is an exact identity at printed precision
ok 14 - warm makes mid gray warmer (r > b)
ok 15 - cool makes mid gray cooler (b > r)
ok 16 - night is darker in mean luminance than neutral
ok 17 - vivid raises saturation of a test color
ok 18 - faded film black point > 0.04
# tests 18
# pass 18
# fail 0
```

I also loaded all six files with the real `LUTCubeLoader.parse` from three r186, installed in a temporary folder outside this repository. Each one returned size 32, its title, and 131,072 texture values (32,768 colors x 4 channels).

## License

CC0 1.0, SmokinGames Dev: https://creativecommons.org/publicdomain/zero/1.0/
You may use, change and share these files for any purpose, with no conditions.
