# Test Chrome rules (every session, every helper)

The owner's machine has 12 cores, a Radeon RX 480 and a GeForce GTX 1050. Test Chromes have overloaded the processor, filled C: and once closed the owner's own browser. These rules are not optional.

## Launch
- Launch only through `tools/test-platform.cjs` `launchBrowser()` or `tools/chrome.cjs` `renderArgs()`. Both add `tools/gpu-pick.js` `gpuArgs()`, which puts the browser on a graphics card. Never write your own GPU flags, never use SwiftShader or `--disable-gpu`.
- Require `tools/test-temp.cjs` first in every tool, so the Chrome profile and temp files go to F:/sg-temp, never C:.
- In the page, check you are on the card: `WEBGL_debug_renderer_info` must name the Radeon or GeForce, not SwiftShader.

## At most two at once, one per card
- Before launching, count test Chrome browsers (headless, command line contains `sg-temp`, no `--type=`). If two are running, wait. Never more than two test Chromes at once, from all sessions together.
- Two is the limit because the machine has two graphics cards and `gpuArgs()` puts each new browser on the less-loaded one. (Until 21 Nov the limit was one, set after the 18 Nov shader-compile storm; that cause is fixed.) Run `node tools/gpu-pick.js` to see the cards and how many test browsers each holds.
- Never put the check and the launch in one command without waiting on the result.

## Always capped
- Wrap every browser run in `timeout 600` (900 for a full game gate). Give every wait inside the test its own timeout that fails with the step's name.
- `timeout` kills node but leaves its Chrome running: after every run, close the leftovers.

## Cleanup: test Chromes only
- Close ONLY headless Chromes whose command line contains `sg-temp`:
  `Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -match 'headless' -and $_.CommandLine -match 'sg-temp' -and $_.CommandLine -notmatch '--type=' } | ForEach-Object { taskkill /PID $_.ProcessId /T /F }`
- NEVER `taskkill /IM chrome.exe` or kill all Chromes: that closes the owner's own browser (it happened 18 Nov).

## Watch the processor
- Sample Chrome's CPU every minute while a run is going. If it stays above about 30% of all cores for over a minute, stop the run and find out why. A slow or stuck run is a bug, never something to wait out.
- The 18 Nov overload was a shader-compile storm (one shader key per material, 48 room lamps). A GPU-process dump showing ThreadPoolForegroundWorker threads plus d3dcompiler means shaders are compiling on the CPU. The full story is in [engine-v176-v177.md](engine-v176-v177.md), section v186-v188.

## Never
- No headless screenshots to judge how 3D looks.
- No long probes running alongside a gate.

## MCP browser tools (Chrome DevTools MCP, Playwright MCP)
- They are set in the repo's `.mcp.json`, pinned (chrome-devtools-mcp 1.12.0, @playwright/mcp 0.0.84), and connect to `http://127.0.0.1:9222` instead of starting a Chrome of their own (which would skip the card pick and put its profile on C:).
- Start that Chrome first: `node tools/devtools-chrome.cjs` (headless) or `--window`; close it with `--stop`. It counts as one of the two test Chromes.

## How a coding session drives Chrome (no browser tool needed)
Coding sessions here have no built-in browser tool and do not need one. Write a Node script that uses puppeteer-core (installed in the repo's node_modules) and run it from the shell:
```js
require('C:/sg-wt/release-v154/tools/test-temp.cjs');
const C = require('C:/sg-wt/release-v154/tools/chrome.cjs');
(async () => {
  const b = await C.puppeteer().launch({ executablePath: C.chromePath(), headless: 'new', args: ['--user-data-dir=F:/sg-temp/my-profile', ...C.renderArgs()] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 });
  await p.goto('https://smokingames.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.screenshot({ path: 'F:/sg-temp/shot.png' });   // open it with the Read tool to look
  await b.close();
})();
```
Run it as `timeout 600 node F:/sg-temp/x.cjs`. For a local server with a signed-in developer and a game, copy tools/test-platform.cjs (startPlatform, launchBrowser) or a gate such as tools/crumb-grand-hall-test.js. page.evaluate runs code in the page; page.mouse and page.keyboard click and type.
