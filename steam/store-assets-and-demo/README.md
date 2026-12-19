# Store page assets and demo for CrumbWorld (Next Fest Feb 2027)

> **Out of date (13 Dec 2026):** Valve canceled the February 2027 Steam Next Fest on 30 Nov 2026, so every February date on this page is void; the next fest runs 14-21 June 2027 and registration closes 25 April 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/ and https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027]. Valve's June page gives 17 May 2027 to submit the demo build and store page for review so they are live when the Press Preview starts on 3 June, and 31 May 2027 to submit all required items (corrected 13 Dec 2026 from 10 and 24 May; read from a stored copy of the June page), and a game released before June is not eligible. The February plan below is kept as a record; do not reuse its dates as a template (a stored copy of Valve's February page showed 25 Jan and 8 Feb, not 18 Jan and 1 Feb). See [Valve's June 2027 page](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027).

## Question
What exactly does Steam need for the CrumbWorld store page and demo to be in Steam Next Fest, February 2027, and by what dates?

## Short answer
Submit the store page about Dec 29 and the demo build about Jan 7. Register by Jan 10, 2027 11:59pm PST, with the store page public by then. Have a public store page plus a separate demo app (5+ 1920x1080 screenshots, 920x430 header, 462x174 small, 1232x706 main, 748x896 vertical capsules, library art, trailer, content survey) submitted for review by Jan 18 (press preview) or at the latest Feb 1.

Steam Next Fest is a week-long Steam event of free demos. It runs Feb 22, 10am PST, to Mar 1, 2027 [Fest].

## Recommendation
Aim for the Jan 18 date, not Feb 1. Reasons:
- Jan 18 is when Steam pulls trailers for the official Fest trailer, and the date to submit for the Press Preview [Fest]. Press Preview means press can play demos early; it starts Feb 11, 10am PST [Fest].
- Valve's review page no longer gives a typical 3-5 business days (this page said so on 4 Nov). It still asks you to submit the store page "at least 7 business days" before it should go live and gives no figure for builds [Review], and Valve named "significant delays" in review when it canceled the February fest, so plan for longer [checked 13 Dec 2026: https://partner.steamgames.com/doc/store/review_process and https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/]. Rejections add rounds.
- The store page "must be published and public" for the Fest, and it needs review even if the demo has no separate page [Fest].

## Requirements

### Store page images [Assets]
| Asset | Size (px) | Required |
|---|---|---|
| Header capsule | 920 x 430 | Yes |
| Small capsule | 462 x 174 | Yes (120x45 and 184x69 made for you) |
| Main capsule | 1232 x 706 | Yes |
| Vertical capsule | 748 x 896 | Yes |
| Screenshots | at least 5, min 1920 x 1080, 16:9 | Yes; mark at least 4 "suitable for all ages" if they are (see below) |
| Page background | 1438 x 810 | Optional (made from last screenshot if missing) |

Screenshots are not marked "suitable for all ages" by default. Valve says: "If you do not mark any screenshots as 'suitable for all ages', they may not show on some areas in steam including on the front page when you hover over the title art" ([Assets], read 2026-11-05). Valve does not say this blocks the store page.

A capsule is a box-art image Steam shows in lists and on the store.

### Library images [Library]
The library is the player's list of owned games.
| Asset | Size (px) |
|---|---|
| Library capsule | 600 x 900 |
| Library hero | 3840 x 1240 |
| Library logo | 1280 wide and/or 720 tall, transparent background |
| Library header | 920 x 430 |

### Other images [Assets]
Moved here from publishing/steam/04-store-page-and-next-fest.md (read 2 Nov 2026 on Valve's assets page), so this page holds the one full list.
| Asset | Size (px) |
|---|---|
| Shortcut icon | 256 x 256 (.ico or .png) |
| App icon | 184 x 184 (.jpg) |
| Event cover | 800 x 450 |
| Event header (optional) | 1920 x 622 |

Valve says the older, smaller asset sizes are no longer accepted (since Aug 2024).

### Trailer [Trailer]
- Up to 1920 x 1080; 30/29.97 or 60/59.94 fps.
- High bit rate, 5,000+ Kbps.
- .mov, .wmv, or .mp4; H.264 video and AAC audio preferred.
- 16:9 preferred; 4:3 accepted. Audio at 44 or 48 kHz.
- No length rule is given.

### Demo [Demos]
- A demo is "a separate App ID that is associated with your full game's App ID." An App ID is Steam's number for one product. Set app type to "Demo" and enter the base game's App ID.
- It needs its own depots and builds. A depot is a set of game files Steam downloads.
- Optional own store page; if used, use demo-specific trailer and screenshots.
- After the demo is released, republish the base game page so the Download Demo button shows.
- Next Fest rule: the demo may not be "a prologue, chapter 1, or otherwise 'demo' version of existing content available to customers." A game may appear only once in Next Fest [Fest].

### Our demo build (engine v203, read 6 Dec 2026 at SmokinGames 1f8cf6e)
- Studio > Publish: Steam demo scenes (one tick box a scene, none ticked to begin with), Demo App ID, Full game App ID, Wishlist end screen (on), Build demo (`src/views/developer/studio.html:6188-6209`). The label beside the scenes reads "Next Fest: the demo may not be just the game's first levels".
- Build demo opens the Dashboard's store form with Demo picked. The result is an offline Steam Windows build for the demo App ID with only the ticked scenes (`public/lib/sg-lineup-rules.js:256-295`; `src/services/PublishingService.js:104-125`).
- Files used only by left-out scenes stay out (`src/services/OfflineBundle.js:33`, `:155`). A three-scene FoxCraft 2.0 demo went from 97 to 31 library files.
- When every demo scene is completed, an in-page window offers Wishlist on Steam, which opens the full game's store page in the Steam overlay (`sg-lineup-rules.js:305`).
- Gate: tools/steam-demo-test.js, green in the nightly run of 6 Dec.
- Not tested: a build for a real demo App ID, or the wishlist page opening in real Steam.

### Which levels go in the demo (settled 6 Dec 2026)
Two notes disagreed. The older plan (publishing/steam/06-build-plan.md, step 2) ticked the first two levels by default. This page said a "chapter 1" demo breaks the rule.
- **Follow this page: do not make the demo only the game's first levels.** Pick a set that stands on its own. The Studio ticks nothing for you and shows the label above; it does not refuse a choice.
- This is the cautious reading, not Valve's exact words. Valve bars a demo version "of existing content available to customers". Early levels of a game nobody can get yet may be allowed.
- Open (the Dec 8 Q&A was postponed when the fest was canceled; as of 13 Dec 2026, ask in a Steamworks support ticket or at the June 2027 fest Q&A): may the demo include early levels, and does a game already playable on our own site count as "available to customers"?

### Content survey and age rating [Survey]
- Required before submitting the store page and build. Sections: General Content, Mature Content, Generative AI Content.
- The General Content section "will generate ratings for several regional rating boards."
- IARC by name: not confirmed. IARC (International Age Rating Coalition) is a shared system that issues ratings for several countries. The Steam pages I read do not name it, and the ratings page had no rating details.

## Steps (dated checklist, working back from Feb 22, 2027)
These dates match PR #3 (per the 4 Nov 2026 review). The $100 fee, the 21-day wait and the two-week "coming soon" rule come from that review; the 21-day wait was rechecked on 13 Dec 2026 on Valve's onboarding page, https://partner.steamgames.com/doc/gettingstarted/onboarding (Valve's Steam Direct page still says 30 days, see Costs).
- **Step one, now (Nov 2026):** build the demo with our own shell: a GameShell.exe offline-mode build with the demo copy of the game inside, then upload it with SteamPipe (Valve's upload tool) to a private branch of the demo App ID (shell facts per 4 Nov 2026 owner handoff; code not in this repo). Electron is only the fallback if the overlay test fails (see `../wrapper-choice/README.md`).
- **Also now:** paying the $100 Steam Direct fee is the studio owner's decision (see `../../publishing/steam/01-steamworks-setup-and-review.md`). Valve's onboarding page asks for a 21-day wait after paying before release, so if the owner pays, pay early. Make the base game and demo App IDs. Start the content survey. Begin capsule art and screenshots.
- **Dec 8, 10-11am PST:** Valve's live Zoom Q&A (optional) [Fest].
- **About Dec 29:** submit the store page for review.
- **About Jan 7:** submit the demo build for review, and make the go/no-go call (enter Next Fest or wait).
- **By Jan 10, 11:59pm PST:** store page public as "coming soon", and register for Next Fest [Fest]. The "coming soon" page must be public for at least two weeks before release.
- **Jan 18:** demo build and store page submitted for review for Press Preview; trailer in place [Fest].
- **Feb 1:** last date to submit all required items [Fest].
- **Feb 11:** deadline to opt out of trailer permissions; Press Preview opens 10am PST [Fest].
- **Before Feb 22, 10am PST:** demo set live, store page public [Fest].
- **Mar 1:** Fest ends; Wrap-Up launches [Fest].

## Costs
- Steam Direct fee: $100 per app, then a 21-day wait (per the 4 Nov 2026 review, matching PR #3) [checked 13 Dec 2026: https://partner.steamgames.com/doc/gettingstarted/onboarding]. Valve's Steam Direct page still said 30 days in a stored copy read the same day [https://partner.steamgames.com/steamdirect]; the two Valve pages disagree, so confirm with Steamworks support before dating a release on it.
- Demos are described as free for customers; no demo fee is listed on the demo page [Demos].
- Art and trailer work: not estimated.

## Risks
- Review rejections can push past Jan 18 or Feb 1.
- Holiday weeks may slow reviews; not confirmed by Valve.
- A demo that is just "chapter 1" of the full game may break the Fest rule (see "Which levels go in the demo").
- If no screenshots are marked "suitable for all ages", they may not show in some places on Steam, including the front page hover [Assets]. This does not block the page.

## Sources
- [Assets] https://partner.steamgames.com/doc/store/assets/standard (read 2026-11-04; screenshot wording reread 2026-11-05)
- [Library] https://partner.steamgames.com/doc/store/assets/libraryassets (read 2026-11-04)
- [Trailer] https://partner.steamgames.com/doc/store/trailer (read 2026-11-04)
- [Demos] https://partner.steamgames.com/doc/store/application/demos (read 2026-11-04)
- [Survey] https://partner.steamgames.com/doc/gettingstarted/contentsurvey (read 2026-11-04)
- Ratings: https://partner.steamgames.com/doc/gettingstarted/ratings (read 2026-11-04; no rating details on page)
- [Review] https://partner.steamgames.com/doc/store/review_process (read 2026-11-04)
- [Fest] https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/feb_2027 (read 2026-11-04)
