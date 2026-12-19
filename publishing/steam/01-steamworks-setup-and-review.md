# 1. Steamworks setup and review

## The fee
- Steam Direct costs $100 per app. It is not refunded, but Valve pays it back once the app earns $1,000 in adjusted gross revenue. Only an Admin on the partner account can pay, and only the payer can use the app credit. [read 2 Nov] https://partner.steamgames.com/doc/gettingstarted/appfee
- A demo is not a separate paid app: it is a demo-type app made from the base game in Steamworks. [recall; corrected 2 Nov: the Next Fest page does not describe demo apps, so confirm on Valve's demos page before relying on it] Still open: the Dec 8 Q&A was postponed when the February fest was canceled (Valve promised an update early in 2027) [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/], so as of 13 Dec 2026 ask in a Steamworks support ticket or at the June 2027 fest Q&A (steam/OPEN-ITEMS.md).
- Paying the $100 fee for a game is the studio owner's decision, not something to plan around in these notes.

## Two reviews
Source for this section: [read 2 Nov] https://partner.steamgames.com/doc/store/review_process
- There is a store page review and a build review. Each is started with "Mark as ready for review".
- Valve's review page no longer gives a usual 3 to 5 business days (it did when read on 2 Nov), and Valve named "significant delays" in review when it canceled the February 2027 fest, so plan for longer [checked 13 Dec 2026: https://partner.steamgames.com/doc/store/review_process and https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/]. Valve says submit the store page at least 7 business days before it should go live; the review page gives no figure for builds.
- After approval, later updates are not reviewed again ("Review once; Update any time"), but the build sent for review should be near final.

Store page review checks:
- Capsule images (the box-art pictures Steam shows in lists) show a readable game title.
- Screenshots show gameplay only: no concept art, pre-rendered stills, or text and awards pasted on top.
- The description is detailed and has no outside links.
- The page lists only features and content that exist at launch.

Build review checks:
- The game starts on every operating system ticked on the store page.
- Every ticked feature (achievements, Steam Cloud, controller support) works in the build.
- Purchases inside the game go through the Steam Wallet, and the game may not link to stores that do not use it.

What this means for us [inference]: tick only what the build proves. If the overlay or Cloud is unproven on Linux or Steam Deck, do not tick that platform or feature until a gate passes. Our Cloud write and read have never been checked in a real Steam build [ours] `games/foxcraft2/steam/STEAM-PLAN.md:50`.

## Coming Soon and release timing
- The store page must be public as "Coming Soon" for at least 2 weeks before release, and the build must also pass review. [read 2 Nov] https://partner.steamgames.com/doc/store/coming_soon and https://partner.steamgames.com/doc/store/releasing
- The "first game waits 30 days after the fee" rule is NOT on the fee page, the Coming Soon page or the releasing page [read 2 Nov, not found]. It stays [recall] (also in `docs/games/foxcraft2/steam/release-checklist.md`); ask Steamworks support before dating anything on it.
- Superseded 5 Nov 2026: Valve's onboarding page gives a 21-day wait between paying the fee and release [checked 13 Dec 2026: https://partner.steamgames.com/doc/gettingstarted/onboarding]. Valve's Steam Direct page still said 30 days in a stored copy read the same day [https://partner.steamgames.com/steamdirect], so Valve's pages, and stored copies of them, give both 21 and 30 days; ask Steamworks support before dating anything on it.
- Out of date (13 Dec 2026): the February 2027 fest was canceled; the June 2027 fest's registration closes 25 April 2027 (see steam/store-assets-and-demo/README.md). Old plan: Next Fest needs the store page public before registration closes on 10 Jan 2027 (file 04), so the store page review must finish well before: submit by about 15 Dec 2026 to allow 7 business days plus holidays [inference].

## Uploading
- Builds go up through SteamPipe using steamcmd, Valve's free command-line tool, with an app build script and a depot build script (a depot is one set of files, such as "Windows files"). [read 2 Nov] https://partner.steamgames.com/doc/sdk/uploading
- Depot IDs are set on the Depots page in Steamworks; Valve's example uses app 1000 with depot 1001 but says to adjust both, so plus 1 is only an example [read 2 Nov]. Our `publishToSteam` assumes plus 1 [ours] `src/services/BuildService.js:410`.
