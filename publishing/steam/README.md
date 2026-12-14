# Publishing web-engine games to Steam

Research of 2 Nov 2026. Why now: Pastry Cats wants a Steam Next Fest demo in February 2027 (registration closes 10 Jan 2027), and FoxCraft 2.0 is headed for Steam. Out of date (13 Dec 2026): Valve canceled the February 2027 fest about 1 Dec 2026; the next runs 14-21 June 2027, with registration closing 25 April 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/ and https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027]. See [steam/store-assets-and-demo](../../steam/store-assets-and-demo/README.md). `publishing/console-pipeline.md` covers consoles; this folder is the general Steam knowledge any SmokinGames game can use.

Tags in every file: [read 2 Nov] opened and checked on the source page on 2 Nov 2026 (second pass, every link opened); [verified] read in the first pass only; [search] seen only in a search summary (the page could not be opened, for example HTTP 403); [recall] prior knowledge, needs a source before it is relied on; [ours] read in the smokingames repo (file:line); [inference] our own reasoning.

Files:
- 01-steamworks-setup-and-review.md: the fee, the two reviews, what each review checks, Coming Soon timing, uploading
- 02-wrappers-and-overlay.md: Electron, NW.js, Tauri, Construct's WebView2 export, our own WebView2 shell; the Steam overlay problem and the in-process drawing fix; licenses
- 03-achievements-and-cloud.md: achievements and stats, Auto-Cloud against the Cloud API, crash-safe save files, sharing saves between demo and full game
- 04-store-page-and-next-fest.md: store page rules, the Feb 2027 Next Fest calendar and rules, demo apps, weak points, a back-planned schedule
- 05-engine-today.md: what smokingames already has (shell, bridge, Studio controls, tests) and the gaps, at smokingames e0b704b
- 06-build-plan.md: ranked build plan; each step says what the user sees, the Studio control and default, and a test that fails first
- sources.md: every URL with how it was checked and its license where code is involved

Owner rules for anything built from this: plain words, American spelling, our own code (MIT, Apache and zlib libraries are fine to ship; GPL may be studied, never copied), no purchases, every feature a Studio control with a recommended default, agents never upload builds (the owner presses the button).

Common conclusion: we already own most of the pieces (a Windows WebView2 shell with Steam calls, a page bridge that works in browser and desktop, Studio achievement Steam names, store art capture). What is missing for Next Fest is a measured answer to the overlay problem and a dated checklist for the owner. (Closed since: the demo export was built in v203 and the server-built exe links Steam since 25 Nov 2026; see 05-engine-today.md gaps 1 and 5 and 06-build-plan.md.) The overlay is the biggest technical unknown: WebView2 draws in another process where Steam cannot see it; Electron with the `in-process-gpu` switch is the best-reported path; one community add-on also reports the overlay over WebView2 (file 02).
