# Open items and notes (5 Nov 2026)

Loose ends from the research passes of 4-5 Nov 2026 that are not yet fixed in the topic READMEs. The business items (fees, prices, plans) and the business-branch housekeeping note are kept with the private business notes, which this public copy leaves out (13 Dec 2026).

## Steam
- Fixed 5 Nov 2026: steam-deck-verified, webview2-runtime and steam/INDEX.md no longer describe the Deck build as "Windows build under Proton" (WebView2 is not reliable under Proton). Still open: confirm the Linux shell, or the Electron fallback, with a test on a Deck.
- Not confirmed: whether WebView2 SDK 1.0.2849.39 has `AllowHostInputProcessing`, and whether our shell turns it on (check in the SmokinGames code, which is not in this repo).
- Not confirmed: Gamepad API behavior on Steam Deck; "standard" mapping for an emulated Xbox pad in WebView2.
- Not opened: ValveSoftware/Proton issues, ProtonDB, Wine bug 58921 (404), WebView2Feedback discussion #5732, the Steamworks SDK Access Agreement.
- WebView2 runtime redistribution clauses were read only in pieces; have counsel check.
- Overlay over WebView2: only one self-report (PSG-Team/tauri-steam-overlay-surface) of a working method; visual hosting and `--disable-gpu-compositing` untested.
- The 21-day wait was rechecked on Valve's onboarding page [checked 13 Dec 2026: https://partner.steamgames.com/doc/gettingstarted/onboarding]; a stored copy of Valve's Steam Direct page read the same day still says 30 days [https://partner.steamgames.com/steamdirect], so the two pages disagree and Steamworks support should confirm which holds (the two-week coming-soon rule was reread on the onboarding page 2026-11-05).
- Ask in a Steamworks support ticket, or at the June 2027 fest Q&A (the Dec 8 Q&A was postponed when the February 2027 fest was canceled, with an update promised early in 2027; noted 13 Dec 2026): does a demo app pay its own $100 fee; does the content survey cover IARC.

## Licenses
- Koffi: npm's top-level license field reads MIT (3.3.6 on 5 Nov; latest 3.5.0 is still MIT [checked 13 Dec 2026: https://registry.npmjs.org/koffi]); the review's "still shows AGPL" did not hold. Never pin below 2.3.9. Main copy: [license-audit-method](../licenses/license-audit-method/README.md).
- The audit commands were not run against the live server.
