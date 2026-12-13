# Replacing the GPL session store

## Question
The live Node.js game server stores logins with `better-sqlite3-session-store`, which is GPL-3.0-only. Which permissive session stores for `express-session` work with SQLite or need no database, and how do we switch?

## Short answer
Swap `better-sqlite3-session-store` (GPL-3.0-only) for the MIT-licensed `express-session-better-sqlite3`, keep the same SQLite file, and let players sign in again once.

Terms used here:
- **Session store**: the place `express-session` keeps each logged-in user's session data between requests.
- **Copyleft (GPL)**: a license that asks you to share your own code under the same license when you distribute it with the copyleft code.
- **Permissive (MIT, BSD, Apache-2.0)**: licenses that let you use the code in closed code if you keep the notice.

## Confirmed: the current store is GPL
- npm registry: license `GPL-3.0-only`, latest 0.1.0, published 2022-06-25. About 20,323 downloads in the week 2026-10-28 to 2026-11-03.
- Its own LICENSE file starts "GNU GENERAL PUBLIC LICENSE Version 3, 29 June 2007".
- Its table: `sessions` with `sess JSON` and `expire TEXT` columns (src/index.js lines 9-15).

## Options (all checked 2026-11-05)

| Package | License (LICENSE file opened) | Latest / published | Weekly downloads* | Storage | Notes |
|---|---|---|---|---|---|
| express-session-better-sqlite3 | MIT ("Copyright (c) 2021 David Feinberg, 2022 alxndrsn") | 1.2.1 / 2022-07-06 | 160 | better-sqlite3 (`*` peer) | Small, unmaintained-looking, but tiny code you can read in minutes. Table `express_session (id, data)`. |
| connect-sqlite3 | MIT (LICENSE file: "Copyright (c) 2021 David Feinberg") | 0.9.18 / 2026-08-06 | 32,336 | sqlite3 (optional dep) | Most used SQLite store; recent release. Uses `sqlite3`, not better-sqlite3, so adds a second native module. package.json uses the old `licenses` array, so the npm top-level `license` field is empty. |
| memorystore | MIT | 1.6.8 / 2026-04-27 | 708,012 | RAM only | No database. All sessions lost on every restart; fine for one process only. |
| session-file-store | Apache-2.0 | 1.5.0 / 2020-10-05 | 87,725 | JSON files on disk | No database. Old release; one file per session. |
| @quixo3/prisma-session-store | MIT | 3.1.21 / 2026-06-08 | 17,698 | Prisma (can use SQLite) | Only worth it if you already use Prisma (a database toolkit). |
| connect-better-sqlite3 | MIT in package.json only; no LICENSE file found in the package | 0.1.8 / 2020-05-28 | 13 | better-sqlite3 | Not recommended: no license text shipped, almost unused. |

*npm downloads API, week 2026-10-28 to 2026-11-03.

## Recommendation
1. **express-session-better-sqlite3** if you want to keep better-sqlite3 only. Reasons: MIT; same driver you already have; you pass in your existing database object.
2. **connect-sqlite3** if you want the more used, recently released package and accept adding `sqlite3`.
3. **memorystore** if one server process and losing logins on restart are both fine.

Because the code is small, a short self-written store (about 60 lines, implementing `get`, `set`, `destroy`, `touch`) is also a fair option. Not confirmed against the private server.

## Steps
1. `npm uninstall better-sqlite3-session-store`
2. `npm install express-session-better-sqlite3`
3. Replace the store setup with the usage shown in that package's README (pass `expressSession` and your better-sqlite3 database).
4. Leave the old `sessions` table alone, or drop it after release (`DROP TABLE sessions;`). The new store makes its own `express_session` table.
5. Deploy. Every player is logged out once and signs in again.
6. Run the license audit (see ../license-audit-method) to confirm no GPL package remains.

### Moving existing sessions
The table shapes differ (`sessions(sid, sess, expire)` vs. `express_session(id, data)`), and the new store does not read the old table. Copying rows is possible with one SQL insert, but expiry handling differs and is not confirmed. Sessions are short-lived anyway, so a forced re-login is the simplest and safest migration. The handoff says sign-in-again is acceptable.

## Costs
- About an hour of work plus one forced logout for all players.
- connect-sqlite3 adds a second native SQLite module to build.

## Risks
- express-session-better-sqlite3 has no release since 2022; check how it clears expired sessions before relying on it (not confirmed).
- memorystore loses all sessions on restart and does not share across processes.
- Check the session cookie name and secret are unchanged, or logins break in other ways.

## Sources (all read 2026-11-05)
- https://registry.npmjs.org/better-sqlite3-session-store and https://unpkg.com/better-sqlite3-session-store/LICENSE, https://unpkg.com/better-sqlite3-session-store/src/index.js
- https://registry.npmjs.org/express-session-better-sqlite3, https://unpkg.com/express-session-better-sqlite3/LICENSE, https://unpkg.com/express-session-better-sqlite3/README.md, https://unpkg.com/express-session-better-sqlite3/index.js
- https://registry.npmjs.org/connect-sqlite3, https://unpkg.com/connect-sqlite3/LICENSE, https://unpkg.com/connect-sqlite3/package.json
- https://registry.npmjs.org/memorystore, https://unpkg.com/memorystore/LICENSE
- https://registry.npmjs.org/session-file-store, https://unpkg.com/session-file-store/LICENSE
- https://registry.npmjs.org/@quixo3/prisma-session-store, https://unpkg.com/@quixo3/prisma-session-store/LICENSE
- https://registry.npmjs.org/connect-better-sqlite3, https://unpkg.com/connect-better-sqlite3/package.json
- https://api.npmjs.org/downloads/point/last-week/<package> for each package above
