# Collectables, pickups and achievements

Research of 2 Nov 2026. Owner request: "start each one on its own workflow" (knowledge gap 12). Why now: Collectables (engine v151) are decided in the browser with no server check, and the achievements editor must stay an open When/If/Do builder.

Tags: [read 2 Nov] = the page was opened on 2 Nov 2026 by the source check pass and says what we claim; [read] = opened by the first research pass; [dead] = the link no longer goes to the page; [search] = from a search summary only; [recall] = prior knowledge, still to check; [code] = read from the SmokinGames workspace at branch revert/server-authority-arc, commit e0b704b (no tests run).

Files:
- 01-platform-services.md: Steam, Epic Online Services, Xbox, Roblox, PlayFab, Unity Cloud Code: who decides an unlock, stat guards, sync traps
- 02-engines-and-builders.md: Unreal, Godot, Fortnite UEFN devices, GDevelop and Construct event sheets
- 03-methods.md: the server pickup check, cheat checks, a rules engine for When/If/Do, a platform sync queue, browser cost
- 04-engine-today.md: what SmokinGames has today, with file:line
- 05-build-plan.md: ranked build plan, each step with what the user sees, the Studio control and default, and a test that fails first
- sources.md: every URL with how it was checked and its license

Owner rules for anything built from this: plain words, American spelling, procedural only, our own code (GPL never copied; MIT, ISC and zlib designs may be studied), no purchases, every feature makeable in the Studio with a default, drag-or-type numbers with no max.

Main conclusion: no tool reviewed combines an open-ended rule builder with server authority. Event sheets (GDevelop, Construct) and UEFN devices are open-ended, but they either run on the client or hide the rules across many devices. Steam, Epic and Xbox are server-backed, but their rule builders are thin or missing and they default to the client deciding. SmokinGames already has the open builder running on the game server for achievements ([code] packages/game-server/story-rules.js:26, 845-889). The missing piece is the pickup itself: collectables must become a server message that copies the existing `harvest` handler (packages/game-server/game-server.js:854-868).
