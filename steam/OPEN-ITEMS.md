# Open items and notes (5 Nov 2026)

Loose ends from the research passes of 4-5 Nov 2026 that are not yet fixed in the topic READMEs.

## Steam (this branch, PR #2)
- steam-deck-verified, webview2-runtime (question) and steam/INDEX.md still described (fixed 5 Nov 2026 in the rationality pass) the Deck build as "Windows build under Proton". WebView2 is not reliable under Proton (see webview2-runtime), so these need rewriting to the Linux shell or the Electron fallback after a Deck test.
- Not confirmed: whether WebView2 SDK 1.0.2849.39 has `AllowHostInputProcessing`, and whether our shell turns it on (check in the SmokinGames code, which is not in this repo).
- Not confirmed: Gamepad API behavior on Steam Deck; "standard" mapping for an emulated Xbox pad in WebView2.
- Not opened: ValveSoftware/Proton issues, ProtonDB, Wine bug 58921 (404), WebView2Feedback discussion #5732, the Steamworks SDK Access Agreement.
- WebView2 runtime redistribution clauses were read only in pieces; have counsel check.
- Overlay over WebView2: only one self-report (PSG-Team/tauri-steam-overlay-surface) of a working method; visual hosting and `--disable-gpu-compositing` untested.
- Not reopened on Valve pages in the last pass: the $100 fee and the 21-day wait (the two-week coming-soon rule was reread on the onboarding page 2026-11-05) (credited to the review and the business PR).
- Ask at the Dec 8 Next Fest Q&A: does a demo app pay its own $100 fee; does the content survey cover IARC.

## Business (PR #3, branch research/2026-11-business-fixes)
- Square card fee and any Subscriptions fee: squareup.com pricing pages returned HTTP 429.
- SB 122 bill text (leginfo 403) and California filing frequency (Pub 18 not opened).
- The $53,088 FTC penalty figure rests on a search copy.
- 10DLC: Feb 1, 2025 blocking date (forum post), $15 per resubmit (inferred), refunds after rejection, daily caps.
- Code items not listed as done by the review: California `lib/legal.js` wording, FTC disclosure-page wording, ban on bought followers in creator terms.

## Licenses (PR #4, branch research/2026-11-licenses)
- Koffi: npm's top-level license field reads MIT today (3.3.6); the review's "still shows AGPL" did not hold. Never pin below 2.3.9.
- The audit commands were not run against the live server.

## Repo housekeeping
- The remote branch research/2026-11-business could not be deleted from this session (403). Delete it on GitHub.
