# License notes index

- [gpl-session-store](gpl-session-store/README.md): Swap `better-sqlite3-session-store` (GPL-3.0-only) for the MIT-licensed `express-session-better-sqlite3`, keep the same SQLite file, and let players sign in again once.
- [license-audit-method](license-audit-method/README.md): Before each release run `npx license-checker-rseidelsohn --production --onlyAllow "<allow list>"` and hand-check any package whose package.json license and LICENSE file disagree, as Koffi's history shows they can.
