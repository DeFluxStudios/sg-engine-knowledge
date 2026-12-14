# 4. Store page and Next Fest, February 2027

> **Out of date (13 Dec 2026):** Valve canceled the February 2027 Steam Next Fest on 30 Nov 2026; the next fest runs 14-21 June 2027 and registration closes 25 April 2027, so the February calendar and schedule below are kept only as a record [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/ and https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027]. See [store-assets-and-demo](../../steam/store-assets-and-demo/README.md), the one Steam calendar page in these notes.

## Next Fest Feb 2027 calendar
Source: [read 2 Nov] https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/feb_2027 (times Pacific)

| Date | What happens |
|---|---|
| 8 Dec 2026 | Optional live Q&A on Zoom |
| 10 Jan 2027, 11:59 PM | Registration closes. Register from the base game. Store page must be public; account in good standing |
| 18 Jan | Valve pulls trailers for the official Next Fest trailer. Submit demo build and store page for review if the demo should be playable during Press Preview |
| 1 Feb | Last day to submit everything required for review |
| 11 Feb, 10 AM | Press Preview starts; last day to opt out of trailer use |
| 22 Feb, 10 AM | Fest starts; demo must be live |
| 1 Mar, 10 AM | Fest ends; most-played wrap-up |

Rules:
- A game may take part in only one Next Fest, ever (the next one after Feb 2027 is June 2027; a game that cancels before its fest may enter a later one).
- The demo cannot be a prologue, a separately sold chapter 1, or content customers can already buy.
- A store page review is needed for the demo even without a separate demo page [read 2 Nov]. That the demo is its own demo-type app with its own builds is [recall]; the Next Fest page does not say it.
- The page says the game must release after the fest, and also that upcoming games may join regardless of release date. Ask Steamworks support before relying on either reading.
- Corrected 2 Nov: Valve's tips page gives no "3 weeks" figure. It says leave enough time for build review and fixes, and that Valve sends the list of games to press 10 days before the fest, so a demo live by then can be tried by press. [read 2 Nov] https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/tips
- The "demo build due about 25 Jan" figure in our Pastry Cats plan came from third-party sites only [ours] `docs/games/pastry-cats/2026-10-30-game-plan.md:110-123`; the official dates are 18 Jan (for Press Preview) and 1 Feb (last).

Weak points [the checklist https://ziva.sh/docs/steam-next-fest-demo-checklist, read 2 Nov, confirms only "a title can participate in only one Steam Next Fest" and "test it as a player would"; the first two points below are our own inference]:
- Missing the Press Preview date loses early press and streamer coverage.
- A demo that crashes at start during fest week cannot be rescued by a later fix; the traffic is gone.
- One entry ever, so a weak demo uses up the only chance.

## A back-planned schedule for Pastry Cats [inference]
- By 1 Dec 2026: Steam Direct fee paid if the owner chooses to; base app and demo app created.
- By 15 Dec: store page complete (capsules, 5 or more gameplay screenshots, description, trailer) and marked ready for review.
- Before 10 Jan: page public; register for Next Fest.
- By 15 Jan: demo build passes our gates on the owner's PC and Steam Deck; submit before 18 Jan.
- 18 Jan to 22 Feb: fixes only, no new content (matches the no-live-hotfix rule).

## Store page assets
> Shorter copy of [store-assets-and-demo](../../steam/store-assets-and-demo/README.md) for asset sizes, trailer rules and the demo rule; that page is the one kept up to date (the extra items below were copied there on 13 Dec 2026).

- Required graphics [read 2 Nov] https://partner.steamgames.com/doc/store/assets: header capsule 920x430, small capsule 462x174, main capsule 1232x706, vertical capsule 748x896, screenshots at least 1920x1080 (16:9), shortcut icon 256x256 (.ico or .png), app icon 184x184 (.jpg), library capsule 600x900, library hero 3840x1240 (.png), library logo 1280 wide and/or 720 tall (.png), library header 920x430, event cover 800x450. Optional: page background 1438x810, event header 1920x622. Valve says the older smaller sizes are no longer accepted (since Aug 2024).
- Our capture tool makes ten sizes for FoxCraft 2.0 [ours] `tools/foxcraft2-store-art-capture.js`, with placeholder art. Steam's list is longer than ten (shortcut icon, app icon, event cover), so check the tool's sizes against the list above.
- Review rules from file 01: readable title on capsules, gameplay-only screenshots, no outside links.
- Steam's content survey asks whether AI-generated content is in the game. Our answer "none" holds only if the owner writes the store text [ours] `games/foxcraft2/steam/store-kit.md`.
- Trailers [read 2 Nov] https://partner.steamgames.com/doc/store/trailer: .mov, .wmv or .mp4, H.264 video with AAC audio preferred, up to 1920x1080, 30 or 60 fps, 5,000+ Kbps, 16:9. Valve says it can convert many other formats, so a WebM upload may work but is not a listed format. Our trailer is WebM with no converter on the PC [ours] `games/foxcraft2/steam/STEAM-PLAN.md`.
