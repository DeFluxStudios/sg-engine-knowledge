# Game front end and opening: title, menus, saves, store and the first minute

Checked 16 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

What sits around a game before and between play, the words for each part, and what that means for a browser game. Nothing here was checked against the SmokinGames code; every fit is a suggestion only.

Every link was opened on 16 Dec 2026 and checked for the term it is cited for. Several are Wikipedia or blog pages, so treat them as definitions, not evidence of what works. Lines marked **Judgment** are the note writer's own view, not a sourced claim.

Related pages: [Saving and persistence](saving-and-persistence.md) covers save slots, autosave and browser storage in depth; [Game UI and input](ui-and-input.md) covers menu layout and input; [Audio and accessibility](audio-and-accessibility.md) covers the browser's sound rule and accessibility settings.

## 1. Three jobs that get mixed up

| Job | The word | Sign that this is the missing one |
| --- | --- | --- |
| Screens that lead into play and back out | Front end | The game opens straight into a match |
| The story and motion a new player sees first | Opening sequence | There is a menu, but no reason to care |
| What you earn, own and spend between matches | Metagame | There is nothing to earn, own or spend between matches |

**Judgment:** build them in that order. A store button needs saved points, and saved points need a save.

## 2. The words

| Word | Meaning | Source |
| --- | --- | --- |
| Front end | The menus a player meets before play begins. Plan it as a flow chart. | [Indian Game Design](https://indiangamedesign.wordpress.com/2016/04/28/user-interface-for-games/) |
| State machine | A fixed set of states with one active at a time. A stack of states lets Options open over a match and return to it. | [Game Programming Patterns](https://gameprogrammingpatterns.com/state.html) |
| Attract mode | The game demonstrates itself when nobody is playing. | [Wikipedia glossary](https://en.wikipedia.org/wiki/Attract_mode) |
| Cold open | Story or play that starts before the title screen. The original *Final Fantasy* is an early example. | [Wikipedia](https://en.wikipedia.org/wiki/Cold_open) |
| Real-time and pre-rendered cutscene | Drawn live by the game, or made ahead of time and played back. Live scenes can show the player's own state. | [Wikipedia](https://en.wikipedia.org/wiki/Cutscene) |
| Motion comic | Still panels filled to a full shot, with movement, sound and voice added. | [Wikipedia](https://en.wikipedia.org/wiki/Motion_comic) |
| Animatic | Storyboard stills with rough sound, used to test timing before the real work. | [Wikipedia](https://en.wikipedia.org/wiki/Animatic) |
| Splash screen | A picture or logo shown while a program loads. It is not the title screen. | [Wikipedia](https://en.wikipedia.org/wiki/Splash_screen) |
| Autosave | The game saves by itself at set points. | [Wikipedia](https://en.wikipedia.org/wiki/Saved_game) |
| Metagame | A game built around the core game. | [Wikipedia](https://en.wikipedia.org/wiki/Metagame) |
| Metaprogression | Failed runs still earn unlocks. *Slay the Spire* unlocks cards, relics and characters this way. | [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire) |
| First-time user experience | What a new user meets in their first steps with a piece of software. | [Wikipedia](https://en.wikipedia.org/wiki/First-time_user_experience) |
| Empty state | What a screen shows before it has content, such as a collection with no packs opened. | [Nielsen Norman Group](https://www.nngroup.com/articles/empty-state-interface-design/) |
| Vertical slice | A milestone that shows progress across every part of a project, instead of finishing one part. | [Wikipedia](https://en.wikipedia.org/wiki/Vertical_slice) |

## 3. Browser traps

- **Sound is blocked until the player clicks.** Chrome's [autoplay policy](https://developer.chrome.com/blog/autoplay) covers video and Web Audio (the browser's sound API), and names web games as affected. **Judgment:** put a "click to begin" step before any opening that needs sound.
- **Browser saves can vanish.** Browser storage is ["best-effort" by default](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria): the player can clear it, and the browser can evict (delete) it without asking. A page can request persistent storage. **Judgment:** also offer a save file to download and load. [Saving and persistence](saving-and-persistence.md) goes further on both points.

## 4. Menus everyone can use

- Let people start without going through several levels of menu, remember all settings, and avoid flickering images ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/)).
- Keep menus consistent. A player who cannot get through them is shut out from the start ([Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)).
- The main menu can set the tone as well as navigate ([Max Pears, Game Developer](https://www.gamedeveloper.com/design/setting-the-tone-main-menus-are-the-game)).

## 5. What nearby fields offer

- **Film titles.** A [title sequence](https://en.wikipedia.org/wiki/Title_sequence) sets mood and names the work. It breaks down on repeat visits: a film is watched once, a game is opened every day, so the opening needs a skip and should play in full only the first time.
- **App design.** First-time experience and empty states carry over directly. It breaks down on speed: an app wants you at the task at once, while a game may spend a few seconds on mood.

## 6. A suggested build order for a browser game's front end

**Judgment**, not checked against the SmokinGames engine:

1. A title screen, which can sit over a live scene (a form of attract mode), with Continue, New game and Options, joined to the game's campaign or progress.
2. Autosave, save slots and a save file to download.
3. An animatic of the story opening, then the finished version, with skip and replay.
4. A collection screen, with a real empty state.
5. Points and a store.

## 7. Still to look up

- How digital card games lay out collection and pack screens. The two sites tried on 16 Dec 2026 (Game UI Database and the Hearthstone wiki) refused automated reading, so a person should open them.
- Measured evidence on how long players will watch an opening before they skip. Nothing here answers that.
