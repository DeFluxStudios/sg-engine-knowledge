# Usability rules for the Studio and the Creators (21 Nov 2026)

From a review of the Studio and all eight Creators for a first-time person, and the fixes made the same night. The SmokinGames code is cited at commit 20c1cd2.

## Never lose work
- **Warn on leave** only while work is unsaved, and save at once when the page is hidden. Studio: its own handler around `_sgAutoSaveNow`. Creators: one shared helper, `public/creators/shared/sg-creator-leave.js`. Do not use `sendBeacon` for project saves: the save routes need the CSRF header, which a beacon cannot send.
- **Every Creator keeps a local draft** and offers "Continue" on its Start from panel. Picture, Flora and Texture had none before.
- **Ask before replacing work** (New, Preset, a starter) with the in-page `sgCreatorConfirm`, only when there is something to lose.
- **A conflict never reloads on one click.** The Studio's conflict and shrink banners open a modal: "Download my copy" or "Reload (lose my changes)".
- **New Game waits for the pending save,** and keeps the crash save if it holds scenes.

## Make saving visible
- The Studio has a **Save button** next to its status pill. The pill shows save state only; the preview's state ("Running") has its own small label.
- A failed save says **why and what next** ("Not saved: offline, trying again", "Not saved: changed in another session", "Not saved: signed out - sign in again"). Network failures retry with backoff.
- In the Creators, **"Save draft" keeps the recipe and "Save to library" makes the usable model.** The library save is the highlighted button, and its message says where to find the result in the Studio, with an "Open Studio" link.
- A saved Flora plant can be **reopened and saved over the same library entry** (`GET /trees/:id/made`, the `replace` option on the draft save).

## Same words everywhere
- Snap: "Grid size", "Rotate step", "Free placement", with Alt as the hold key in every Creator.
- Files: "Open" and "Open file"; "Save draft" and "Save to library"; "Delete" for a part.
- Play: "Play", "Stop playing", "Preview scene". The labels never change with other settings.
- Never two settings with one name. The Studio had three "Shadow distance" settings; they are now Sun, Foliage and Editor shadow distance.
- Standard terms: X, Y, Rotation and Inner radius, not invented words like Across, Down and Inner share.

## Sound
A Play that cannot be heard must not look like it is playing. If the browser holds the sound, resume on the same click and retry; show "playing" only once the audio is actually running.

## Gates
`tools/studio-usability-test.js` (25 checks) and `tools/creators-usability-test.js` (21 checks) each click through as a first-time person, and each was shown failing on the old code. Gates that leave a changed Creator page now meet the leave warning, so they need `page.on('dialog', d => d.accept())`. Gates that press New on a page with work now meet a confirm question.

## Traps found on 22 Nov
- **Goals count from the visit.** A condition goal's "at least N" parts start from what the player had when the level began (default since 1ce4002). A goal reading a story-wide counter (a bell rung across the whole story) needs Count from: Whole game, or a reload makes it need more.
- **Rule files exist twice.** `public/lib/sg-*-rules.js` and `packages/game-server/*-rules.js` must be byte for byte the same; the pounce rules drifted for weeks because the fast gates were not running.
- **The leave warning blocks gate navigation.** `tools/music-creator-harness.js` now accepts beforeunload dialogs; other gates need `page.on('dialog', d => d.accept())`.
- **One Name, made into the id.** Texture and Picture have one Name box; the file id is made from it, and a picture opened from the library saves over its own file.

## Open
- Owner decisions: whether Flora's outside-model search and Texture's license import stay, and whether the effect builder gets its own Creator.
- docs-api D3: 36 engine exports have no reference entry.
