# Auditing dependencies for copyleft licenses

## Question
How do we check the whole Node.js dependency tree for copyleft (GPL, LGPL, AGPL) licenses before every release?

## Short answer
Before each release run `npx license-checker-rseidelsohn --production --onlyAllow "<allow list>"` (fails on any license not on the list), and hand-check any package whose package.json license field and LICENSE file disagree, as Koffi's history shows they can.

Terms used here:
- **Dependency tree**: your packages plus every package they pull in.
- **Copyleft**: licenses (GPL, LGPL, AGPL) that can require you to share your own code.
- **SPDX id**: a standard short license name such as `MIT` or `GPL-3.0-only`.

## Tools (licenses checked 2026-11-05)

| Tool | Own license (LICENSE file opened) | Latest / published | Weekly downloads* | Use |
|---|---|---|---|---|
| license-checker-rseidelsohn | BSD-3-Clause | 5.0.1 / 2026-05-27 | 676,086 | Maintained fork of license-checker. `--onlyAllow`, `--failOn`, `--production`. |
| license-checker | BSD-3-Clause | 25.0.1 / 2019-01-10 | 1,224,284 | Original; no release since 2019. |
| licensee | Apache-2.0 | 12.0.2 / 2026-08-31 | 109,776 | Checks against a config of allowed SPDX ids; good for CI (automatic checks on each push). |
| license-report | MIT | 6.8.6 / 2026-10-09 | 97,504 | Produces a table/report; not a gate. |
| ScanCode Toolkit | Apache-2.0 overall (CC-BY-4.0 for its reference data), per its README | - | - | Scans actual file text, not just package.json. Slower; Python. |
| `npm query` | built into npm (license not re-checked here) | - | - | Lists packages by selector, e.g. license field. |

*npm downloads API, week 2026-10-28 to 2026-11-03.

## Why package.json and LICENSE can disagree: Koffi
Most tools read the `license` field in package.json. That field can be wrong, empty, or out of date.
- Koffi's registry history (registry.npmjs.org/koffi) shows the field changed over time: `AGPL-3.0` from 0.9.0 (2022-02-23), `LGPL-3.0` from 2.2.5 (2023-01-23), `MIT` from 2.3.9 (2023-03-10).
- Today the top-level field is `MIT`, latest 3.5.0 (2026-12-09; it was 3.3.6 of 2026-10-31 when this was written) [checked 13 Dec 2026: https://registry.npmjs.org/koffi], and its LICENSE.txt is MIT ("Copyright (C) 2026 Niels Martignène").
- The claim that the top-level field still showed AGPL was not confirmed on 2026-11-05; it reads MIT now. Old copies, mirrors, or lockfiles pinned to old versions can still show AGPL, so check the version you actually install.
- Other mismatch: connect-sqlite3 uses the old `licenses` array, so the top-level `license` field is empty though its LICENSE file is MIT.

## Recommendation
Use license-checker-rseidelsohn as the release gate (permissive, maintained, one command). Add a manual LICENSE-file check for any package flagged UNKNOWN, custom, or with no LICENSE file. Run ScanCode once a year or for big new dependencies.

## Allow list
`MIT;ISC;BSD-2-Clause;BSD-3-Clause;Apache-2.0;0BSD;BlueOak-1.0.0;CC0-1.0;Unlicense;Python-2.0;CC-BY-4.0`
Anything else (GPL, LGPL, AGPL, MPL, SSPL, EUPL, UNKNOWN) stops the release until a person reviews it. (MPL is weak copyleft; keep it out unless reviewed.)

## Steps
```sh
# 1. Install exactly what ships
npm ci --omit=dev
# 2. Gate: fails (non-zero exit) on any license not allowed
npx license-checker-rseidelsohn@5.0.1 --production --excludePrivatePackages \
  --onlyAllow "MIT;ISC;BSD-2-Clause;BSD-3-Clause;Apache-2.0;0BSD;BlueOak-1.0.0;CC0-1.0;Unlicense;Python-2.0;CC-BY-4.0"
# 3. Quick search for copyleft by field
npm query '[license*=GPL]' | grep -E '"name"|"license"'
# 4. Find packages whose LICENSE text says GPL even if the field does not
grep -rlE "GNU (AFFERO |LESSER )?GENERAL PUBLIC LICENSE" node_modules --include='LICENSE*' --include='COPYING*'
# 5. Keep a report with the release
npx license-report@6.8.6 --only=prod --output=csv > licenses.csv
```
Steps 3 and 4 are suggested patterns, not run against the private server.

## Costs
A few seconds to a minute per release. A reviewer's time for each flagged package.

## Risks
- Field-based tools miss wrong fields; step 4 and ScanCode cover that partly.
- Dual-licensed packages (e.g. "MIT OR GPL") need a human choice.
- Native binaries downloaded at install time may carry their own terms (not checked here).

## Sources (all read 2026-11-05)
- https://registry.npmjs.org/license-checker-rseidelsohn, https://unpkg.com/license-checker-rseidelsohn/LICENSE
- https://registry.npmjs.org/license-checker, https://unpkg.com/license-checker/LICENSE
- https://registry.npmjs.org/licensee, https://unpkg.com/licensee/LICENSE
- https://registry.npmjs.org/license-report, https://unpkg.com/license-report/LICENSE
- https://raw.githubusercontent.com/aboutcode-org/scancode-toolkit/develop/README.rst
- https://registry.npmjs.org/koffi, https://unpkg.com/koffi/LICENSE.txt
- https://registry.npmjs.org/connect-sqlite3
- https://api.npmjs.org/downloads/point/last-week/<package> for each npm tool above
