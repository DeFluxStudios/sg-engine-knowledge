# Getting SmokinGames games onto Steam, the Microsoft Store and consoles

Checked 17 Oct 2026. Research only; no engine code was changed.

## 1. The question and the rule we followed

The question: can a SmokinGames game (HTML/JS, three.js on WebGL, online play over WebSocket to our own Node servers) reach Steam, Steam Deck, the Microsoft Store, Xbox, PlayStation and Nintendo Switch?

The owner's rule: **assume nothing fails until a source says so.** The idea we tested on every platform is: "we can build a web shell for this platform and still comply with its SDK and certification." A web shell here means a native host program that runs our JS game, either inside a web engine or inside an embedded JS engine that draws through the console's own graphics. We looked for evidence for and against, and we only write "no" where an official page or a dated, documented case says so.

Every claim carries one of these evidence levels:

- **(a) official** - the platform's own public page says it.
- **(b) shipped precedent** - someone has actually done it.
- **(c) reported** - press, forum or a developer's statement.
- **(d) unknown** - only the platform's private documents answer it. These are under an NDA (non-disclosure agreement) the owner signs when joining the platform's program.

Anything we could not confirm is written as "not confirmed", never as fact. Agent-day sizes are our own estimates and have no source.

## 2. What we have today

Native desktop shells in the smokingames repo, `tools/`:

- `webview-win` (WebView2, the Edge web engine on Windows; `GameShell.sln`). `main.cpp` (328 lines) reads `mode` from `config.json`: "online" (the default) loads `https://<game server>/game/<slug>/` from our website; "offline" serves the game and its pinned engine release from `site\` inside the install folder through the shell's own file server (`HttpServer.h`, packed by `src/services/OfflineBundle.js`). The developer picks Online or Offline per Steam Windows submission in the dashboard (Submit to stores, "Build"). `SteamBridge.h` offers achievements, stats, Cloud saves through Remote Storage, the overlay, rich presence, the on-screen keyboard and the language when the Steamworks SDK is present.
- `webview-linux` (WebKitGTK). `main.c` reads `steamAppId` and reports `platform:"steam-linux"`, but lines 412-414 answer every `steam.*` call with null ("No Steamworks SDK in the Linux shell") and line 480 sets `window.__SG_STEAM__=false`. Games check `SG.steam.isAvailable()`, so they do not hang. `build.sh` claims it was tested on SteamOS 3.x (our own claim, not re-checked).
- `webview-mac` and `webview-android` also mention Steam (`AppDelegate.m`, `SGConfig.java`, `SGJavascriptInterface.java`); not inspected here.
- Build and publish code: `src/services/BuildService.js`, `src/services/PublishingService.js`.

What a game asks of its host (measured in the engine):

| Need | Where |
|---|---|
| WebGL2 (WebGPU optional, through three.js's WebGPU renderer) | three.js |
| WebAssembly: Draco meshes, Basis/KTX2 textures, meshopt | `sg-scene-manager.js` 1626-1631 |
| Web Workers (decoders); SharedArrayBuffer optional and off | `three-mesh-bvh.module.js` 80 |
| WebSocket via socket.io | `sg-server-client.js` 54, 907 |
| Web Audio; AudioWorklet in the Music Creator | `sg-audio-manager.js`, `tone.min.js` |
| Gamepad API | `sg-input-manager.js` 502, 583 |
| Pointer lock (first-person mouse) | `sg-player-controller.js` 1063 |
| Saves in `localStorage` | |
| Optional: WebXR, OffscreenCanvas | |

Before this page the knowledge repo had nothing on publishing; only the Xbox accessibility guidelines (`technology/audio-and-accessibility.md` 61-64), button pictures (`technology/ui-and-input.md` 81) and a PS4 note (`procedural/natural-scatter.md` 120).

## 3. Platform by platform

### 3.1 Steam on Windows

> Older Steam notes (17 Oct 2026). For the current Steam plan, follow [steam/INDEX.md](../steam/INDEX.md); where they disagree, that folder wins.

**Verdict: yes.** A WebView2 shell is an ordinary Windows program, and we already have one with a Steam bridge. Nothing in the Steam rules we read is against it.

- **How the shell works:** today's `webview-win` plus the Steamworks SDK (Valve's library for accounts, achievements and the overlay).
- **What we build (estimate about 5-7 agent-days):**
  1. Done (21 Oct 2026): a packaged (offline) mode that loads the game files from disk. The owner chose online by default with offline as a developer choice.
  2. Finish and test the Steam bridge.
  3. Test whether the Steam overlay draws over WebView2. Not confirmed either way; a test with Valve's free test app ID 480 settles it.
- **Owner-only steps and costs:** Steamworks sign-up; **US$100 per game**, not refundable, paid back once the game earns US$1,000 adjusted gross revenue (a) [Steam app fee].
- **Rules and timing (a):** a "Coming Soon" page must be up at least two weeks before release [Coming Soon]; for the first few games Valve's onboarding page gives a 21-day wait between paying the fee and release [checked 13 Dec 2026: https://partner.steamgames.com/doc/gettingstarted/onboarding], while a stored copy of its Steam Direct page read the same day still says 30 days [https://partner.steamgames.com/steamdirect] (this page said 30 days until 13 Dec 2026). So the earliest launch is 21 to 30 days after paying until Valve's pages agree. Valve's review time: not confirmed.
- **Age ratings (a):** Steam's own content survey. Since 15 Nov 2024 games without a German rating are hidden in Germany; the rating comes from Valve's own process (needs the survey) or from USK (Germany's rating body) only if USK reviewed the exact Steam version. A USK rating made through IARC on another store must not be entered [Steam Germany].

### 3.2 Steam on Linux and Steam Deck

**Verdict: likely.** We have a Linux shell; it has no Steamworks code yet. Whether WebKitGTK has gaps on the Deck, and what Deck Verified (Valve's compatibility badge) requires, were not checked here. Update: Deck Verified needs and the Deck build plan (native Linux shell first; WebView2 under Proton is not reliable) are now in [steam-deck-verified](../steam/steam-deck-verified/README.md) and [deck-linux-tests](../steam/deck-linux-tests/README.md); follow those pages.

- **What we build (estimate 6-9 agent-days on top of Windows):** Steamworks in the Linux shell, packaged mode, controller and screen checks on a Deck. A simpler fallback worth testing: run the Windows build on the Deck through Proton (Valve's Windows compatibility layer) - not tested.
- **Owner-only:** the same Steam account; a Deck to test on is a purchase the owner decides.

### 3.3 Microsoft Store on Windows PC

**Verdict: yes (a).** A Win32 program packaged as MSIX (Microsoft's app package format) can be sold in the Store.

- Store policy 10.2.5 fits putting the game files inside the package. 10.2.2 forbids downloaded code only when it changes what the product was described as doing, so packaging everything is the careful choice rather than a stated rule. The web-app domain rule is 10.1.1. The 10.2.9 installer route is for non-game products only, so games use MSIX.
- MSIX packages published through the Store are re-signed by Microsoft for free, so no code-signing certificate is needed for this route (a, Microsoft Learn, seen in search results) [code signing]. A certificate is only needed for selling outside stores.
- Account: free for individuals through storedeveloper.microsoft.com; an individual account cannot later become a company account.
- Revenue: Microsoft announced an 88/12 split for PC games in 2021; whether it still applies today is not confirmed.
- **What we build (estimate about 3 agent-days):** MSIX packaging of `webview-win` with the game inside.
- **Age ratings:** IARC (International Age Rating Coalition), a free questionnaire in the Store - from a 2016 post not re-checked, so not confirmed for 2026.
- This is not the same as "Xbox on PC": a game sold with Xbox features goes through 3.4.

### 3.4 Xbox (PC through the GDK, then Series X|S)

**Verdict: PC with Xbox features - likely. Console - unknown until NDA docs (d). The one route that is officially closed is the old UWP shell.**

- **Closed (a):** "UWP based games are no longer accepted in the Xbox Store. Please use the ID@XBOX program." (UWP getting started page, updated 14 Jan 2026) [UWP]. UWP (Universal Windows Platform) was the old app model that allowed web games on Xbox. A UWP shell is still useful as a dev-mode test bed on a retail Xbox, not as a store route.
- **The current route:** the GDK (Game Development Kit, Microsoft's SDK for PC and console games) through ID@Xbox, Microsoft's program for independent studios. Joining needs the application, an NDA and being in a country Microsoft does business with (a) [Xbox publish]. The page lists no fees and does not say whether kits are free.
- **WebView2 on console:** not confirmed for 2026, and not ruled out. The only "no" is a Nov 2023 GitHub reply saying "no current plans", from someone not shown to be Microsoft staff (c) [WebView2 #4149]. Ask Microsoft directly; this is the first question.
- **Certification - the Xbox Requirements (XRs), version 16.4, dated 09/08/2026 (a)** [XR]. They apply to Xbox One, Series X|S, xCloud and PC unless noted. They say nothing for or against web or JS technology. What they require of us:
  - Users and controllers handled on start, resume and during play (XR-112, XR-115).
  - Losing the network handled; XR-074 is titled "Loss of Connectivity to XBOX and Partner Services", so our own servers are expected, not forbidden. Rate limits and retries (XR-132).
  - Saves tied to the right user and still working after updates; partner servers must be running during certification (XR-052, XR-003).
  - Linking our own accounts uses Xbox sign-in tokens (XSTS), single sign-on, an age-group check with `XUserGetAgeGroup` and a fallback for younger players (XR-013).
  - Privileges, including cross-network play, privilege 185 (XR-045). Muting non-Xbox players (XR-015). No split of players by console type (XR-130). Joinable sessions (XR-064). User-made content rules (XR-018).
  - Achievements are required on consoles: 10-100 at launch, 1,000 gamerscore at launch, 5,000 lifetime, 200 at most per achievement, earned through play (XR-055, XR-057). Plan them for PC too.
  - Gamertag as the main display name on console (XR-046); friends from the Xbox friends list, with our own list allowed if clearly marked (XR-070).
  - XR-017 (Title Ratings) was removed on 6 Aug 2026; ratings are still checked at submission.
- **Known risk (c):** WebView2 issue #5748 reports a RuntimeBroker problem affecting quick relaunch, open with no Microsoft reply. It could matter for stability (XR-001). The issue form says "Xbox"; whether it was a real console is not known.
- **How the shell would work:**
  - PC: `webview-win` built with the GDK, plus an Xbox bridge (sign-in, XSTS linking, achievements, presence).
  - Console: if WebView2 is offered, the same; if not, our own console runtime (section 4).
- **Outside web engines:** Microsoft's thread suggested Coherent and Ultralight; they are reported (c) to lack full WebGL and audio. Check their current feature lists before ruling them out.
- **What we build (estimates):** PC GDK shell and Xbox bridge, not sized separately; console runtime 120-250 agent-days if WebView2 is not available.
- **Owner-only:** ID@Xbox application and NDA; business requirements not confirmed. Development kits: the price (often quoted around $2,000) and whether ID@Xbox lends them free are not confirmed - ask about loans first; any purchase is the owner's call. Dev mode on a retail Xbox: install the Xbox Dev Mode app and enter its code at partner.microsoft.com/xboxconfig/devices; activations per account are limited (a) [dev mode]. A fee for that is not confirmed.

### 3.5 PlayStation 5

**Verdict: unknown until NDA docs (d), with real evidence for.** No public source forbids a JS game, and Sony itself runs a web app environment on PS5.

Evidence for the idea:

- **Sony's own web environment (b/c):** WebMAF is a PlayStation environment for apps built as web pages, documented by video-player vendors [Quickplay, Accedo]. Bitmovin documents a WebKit-based web app environment on PS5 that Sony "actively maintains and keeps up-to-date", needing PlayStation Partners membership [Bitmovin]. None of these mention WebGL or games; whether a game may use it is (d).
- **Sony works on WebKit and JavaScriptCore (c):** Sony's 2020 WebKit retrospective says Sony is "currently providing JavaScriptCore embedded by partner" in a web view used for game login screens, that WebAssembly was once enabled on PS4 with security concerns, and that Sony is working with Dawn and would prefer something like WebGPU over OpenGL [Sony WebKit 2020; Sony WebKit 2016].
- **JS on consoles has shipped (b):** MP2 built ChowJS, based on QuickJS (a small JS engine), which compiles JavaScript to machine code before shipping (ahead of time), and says it ran "a large JavaScript game" on consoles; no game named (15 Sep 2021) [ChowJS]. MP2 built it because running JS in an interpreter alone was too slow.
- **CrossCode (b/c):** a JS game that reached PS4 and Switch (Aug 2020). The ChowJS post says this used a private JS-to-Haxe compiler. The porting studio said live compiling JS "in a Chromium Browser is causing security issues on consoles and is forbidden on most platforms" (c, 2019) [rpgsite]. So: plan for no JIT (no compiling JS to machine code while the game runs). The exact rule per console is (d).
- **Other engines (b):** Defold supports PS4 (since June 2023) and PS5 (announced 29 Feb 2024), with tools free to approved developers via Sony's DevNet [Defold].

Not confirmed, so not used as conclusions: that ANGLE (Google's WebGL translation library) has no PlayStation version; that WebGPU is unavailable; that the "open our website" model fails.

- **How the shell would work:** either (1) ask whether games may use the PS5 WebKit app environment with WebGL, or (2) our own console runtime (section 4): a JS engine without JIT, our WebGL layer onto Sony's graphics, plus a PlayStation bridge for accounts, trophies, saves and pop-ups. A WebGPU-style layer may fit Sony's stated preference (an option, not a fact).
- **What we build (estimates):** the shared console runtime (section 4) plus a PlayStation bridge; add 15-30 agent-days if JS must be compiled ahead of time for speed.
- **Owner-only:** PlayStation Partners sign-up; press coverage says a legal entity or an EU sole trader over 18 is needed (c). The official page could not be read, so no fee is confirmed either way. Development kits: Sony's 26 Jul 2022 post offered newly registered partners whose game concept is accepted one PS5 dev kit and one test kit on loan, returned within 2 years or sooner if asked (a) [Sony kits]; whether it still runs in 2026 is (d). Rating fees and Sony's revenue share: not confirmed.

### 3.6 Nintendo Switch and Switch 2

**Verdict: unknown until NDA docs (d), with evidence for.** No public source says a web shell cannot pass lotcheck (Nintendo's check before release).

- **The hardware can do it (b, homebrew):** nx.js runs JS on the Switch with WebGL2 "backed by a real OpenGL ES 3 context on the Switch GPU", Canvas, WebAssembly, fetch and Web Audio, and reads buttons, touch and motion [nx.js]. It is homebrew (needs custom firmware), so it proves the hardware, not the store rules. It lists no WebSocket.
- **Nintendo's own browser (c):** NetFront Browser NX is WebKit-based and supports WebSocket and the gamepad API; Nintendo uses it for account, eShop and system screens, not as a general browser (Vooks, 7 Mar 2017). Whether a game can use it, and whether it has WebGL, is (d).
- **Nintendo once had an HTML5 game route on Wii U (b):** the Nintendo Web Framework; a developer blog documents shipping an HTML5 game on Wii U [xtype]. 2019 reports say it was dropped for Switch (c).
- **JS engines on Switch (b):** Cocos announced official Switch support in June 2022, through Nintendo's developer portal for approved developers [Cocos]; which JS engine it uses is (d). CrossCode reached Switch (see 3.5). Chowdren converts Construct games to C++ for Switch, PlayStation and Xbox (b) - proof of the method, not a tool we can use.
- **Not confirmed, not used as conclusions:** "JIT forbidden" (likely given the CrossCode quote, but (d)); memory limits; "an app that downloads games is not allowed"; which graphics APIs are offered.
- **How the shell would work:** our own console runtime (section 4) with a Nintendo bridge. Ask whether Nintendo already approves a JS-runtime middleware we could build on.
- **What we build (estimates):** 90-150 agent-days, plus 15-30 or more for speed work. Hiring a porting studio such as Ratalaika is an alternative that costs money (owner's decision).
- **Owner-only:** Nintendo Developer Portal application; approval time, dev kit price and Switch 2 kit supply not confirmed here. Switch 2 kits were reported scarce for indie and AA studios around the 5 Jun 2025 launch (c) [Gigazine]. Lotcheck rules, fees and rating needs: (d).

## 4. Shared work

**One console runtime, reused on every console.** If a platform offers no usable web engine, we build one native host with:

1. A JS engine with no JIT (an interpreter such as QuickJS), with a fallback of compiling our engine's JS ahead of time, as ChowJS did. **First step, free:** run our games in V8 with JIT turned off on PC to measure speed (V8 without JIT is cited as 5-17 times slower).
2. WebGL2 implemented over each console's graphics system (one layer per console; maybe a WebGPU-style layer instead).
3. WebAssembly, or native builds of Draco, Basis and meshopt behind the same JS interface.
4. Workers as a thread pool.
5. WebSocket on the console network stack and its certificate rules.
6. Web Audio onto the console's audio system.
7. The gamepad API fed from console controllers.
8. Saves: a `localStorage` replacement bridged to the console save system, tied to the signed-in user.
9. Game files packaged and loaded locally.
10. New `SG` bridge functions: accounts, achievements and trophies, presence, suspend and resume, the system keyboard and the account picker.

The bridge is the shared part: games call one `SG` platform interface and each shell (Steam, Xbox, PlayStation, Nintendo) answers it. The Steam bridge we already have is the template.

- **Input:** button prompts per console are already planned (`technology/ui-and-input.md` 81).
- **Online play:** our own Node servers are allowed on Xbox (XR-074) and must be running during certification (XR-003); cross-network play needs privilege checks and muting (XR-045, XR-015). PlayStation and Nintendo rules: (d).
- **Age ratings:** Steam survey (plus Germany); IARC for the Microsoft Store (not re-checked); consoles check ratings at submission, details (d).

## 5. Recommended order

1. **Steam on Windows** (5-7 agent-days, US$100). The shell and bridge already exist; cheapest proof that a packaged web shell sells. Packaged (offline) mode now exists as a developer choice; online stays the default.
2. **Microsoft Store on PC** (about 3 agent-days, free account). Same shell, MSIX packaging; teaches Microsoft's submission process.
3. **Steam Linux and Deck** (6-9 agent-days). Reuses the Linux shell.
4. **The free speed test** for the console runtime: V8 with JIT off on PC. Its result decides interpreter against ahead-of-time compiling for all consoles.
5. **Apply to ID@Xbox and ask about WebView2 on console**, then Xbox on PC through the GDK. Xbox has the only public certification rulebook, so it is the safest first console.
6. **PlayStation:** apply to Partners, ask about the PS5 WebKit environment and WebGL for games, request the kit loan.
7. **Nintendo:** last, because kits are reported scarce and nothing about its rules is public.

The applications in steps 5-7 have no fee we could find and can start early, in parallel; their answers may shrink the console work a lot.

## 6. Questions only the private docs answer

- **Xbox:** does WebView2 run under the GDK on console in 2026? Was the RuntimeBroker issue on a real console? Kit loans and prices; ID@Xbox business requirements; whether the Xbox Creators program still accepts games.
- **PlayStation:** may a game use WebMAF or the PS5 WebKit environment, and does it have WebGL? Is JIT or executable memory allowed? Which graphics layer is preferred (WebGPU-style)? The kit loan in 2026, fees, revenue share.
- **Nintendo:** may a certified game include a JS engine, and which kinds? May the system browser be used for gameplay? Is there approved JS middleware? Graphics APIs, memory, lotcheck rules and fees, Switch 2 kit terms.
- **All consoles:** may games load content from our servers, and on what terms? How exactly did CrossCode's final runtime work?
- **Steam (answerable by test):** the overlay over WebView2 (app 480); Deck Verified needs (now covered in [steam-deck-verified](../steam/steam-deck-verified/README.md)).

## 7. Sources (accessed 17 Oct 2026 unless noted)

- [XR] https://devdocs.xbox.com/publishing/certification/xbox-requirements - XRs v16.4; apply to console, xCloud and PC. (13 Dec 2026: this link now redirects to the docs.xbox.com home page, which shows no XR link, so v16.4 could not be rechecked; the new XR address is still to find.)
- https://learn.microsoft.com/en-us/gaming/gdk/_content/gc/policies/pc/live-policies-pc - now loads the XR page.
- [UWP] https://learn.microsoft.com/en-us/windows/uwp/gaming/getting-started - UWP games no longer accepted (14 Jan 2026).
- [Xbox publish] https://developer.microsoft.com/en-US/games/publish - ID@Xbox application and NDA; no fees listed.
- [dev mode] https://learn.microsoft.com/windows/uwp/xbox-apps/devkit-activation
- https://learn.microsoft.com/en-us/answers/questions/5559303/we-would-like-to-create-a-project-in-unreal-engine - points to the GDK; marked AI-generated (c).
- [WebView2 #4149] https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4149 - "no current plans", Nov 2023.
- https://github.com/MicrosoftEdge/WebView2Feedback/issues/5748 - RuntimeBroker issue.
- https://github.com/MicrosoftEdge/WebView2Feedback/issues/4301 - blank screen on UWP, the reporter's own bug.
- [code signing] https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options - the Store re-signs MSIX (search result).
- https://gamemaker.io/en/blog/export-with-gamemaker ; https://community.monogame.net/t/has-microsoft-ended-the-xbox-creators-program/19811
- [Steam app fee] https://partner.steamgames.com/doc/gettingstarted/appfee
- [Coming Soon] https://partner.steamgames.com/doc/store/coming_soon
- [Steam Direct] https://partner.steamgames.com/steamdirect
- [Steam Germany] https://partner.steamgames.com/doc/gettingstarted/contentsurvey/germany
- [ChowJS] https://mp2.dk/techblog/chowjs/ (15 Sep 2021)
- [Bitmovin] https://developer.bitmovin.com/playback/docs/getting-started-with-the-web-player-on-playstation-5
- [Quickplay] https://developer.quickplay.com/docs/products/player/web/player-webmaf
- [Accedo] https://xdk-doc.apps.ps.accedo.tv/Readme/xdk-device-playstation-webmaf
- [Defold] https://defold.com/2024/02/29/Defold-adds-support-for-Sony-PlayStation-5/ ; https://defold.com/manuals/sony-playstation
- [rpgsite] https://www.rpgsite.net/news/9249-deck13-and-radical-fish-games-provide-an-update-on-the-console-versions-of-crosscode (4 Dec 2019)
- [Sony WebKit 2016] https://trac.webkit.org/wiki/SonyWebKitWork2016
- [Sony WebKit 2020] https://trac.webkit.org/wiki/SonyWebKit2020Retrospective
- [Sony kits] https://sonyinteractive.com/en/news/blog/complimentary-development-hardware/ (26 Jul 2022); also https://www.shacknews.com/article/131568/playstation-development-hardware-program and https://mp1st.com/news/sony-to-loan-out-ps5-development-kits-to-indie-game-publishers
- [nx.js] https://github.com/TooTallNate/nx.js
- [Cocos] https://automaton-media.com/en/news/20220630-13686/ (30 Jun 2022)
- [Gigazine] Gigazine, 26 Aug 2025, citing Digital Foundry and The Game Business, on Switch 2 kit scarcity.
- [xtype] the developer's blog post "xtype plus, an HTML5 game for the Nintendo Wii U".
- https://forum.gdevelop.io/t/any-plans-of-console-support-switch-playstation-xbox-in-the-future/68637 (c; 27 Apr 2025 and 13 Oct 2026)
- https://www.construct.net/forum/construct-2/general-discussion-17/chowdren-fast-construct-runtim-134395 - Chowdren.
- Could not be read: https://www.construct.net/en/blogs/ashleys-blog-2/construct-xbox-support-1873 (403); https://siliconera.com/?p=841998 (403); https://partners.playstation.net/ (title only); the PCWorld PlayStation Mobile page (404).
