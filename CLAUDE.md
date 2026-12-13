# Rules for working in this repo

- Commit as `SmokinGames Dev <dev@local>`: run `git config user.name "SmokinGames Dev"` and `git config user.email "dev@local"` before your first commit.
- No AI attribution anywhere: no Co-Authored-By lines, no "Generated with" footers, no mention of any AI assistant in commit messages or files.
- Push straight to `main`; do not leave work only on a side branch.
- Plain words a non-expert can follow; explain each technical term once.
- Cite every outside claim with a link and every SmokinGames claim with file:line. Say when a source could only be checked from a search copy.
- Research notes, plus small standalone code drafts meant for porting (under procedural/*-code/ or technology/*-code/, your own code, with tests and a README). The SmokinGames code is not in this repo and is not public; never copy it in.
- A public copy lives at https://github.com/smokingames/sg-engine-knowledge. After every push to `main`, refresh it: `git fetch origin && node publish-public.mjs --push` (needs `GITHUB_TOKEN`). It leaves out `business/`, `licensing/` and every `steam/market-*` folder, so prices, plans, deals and unannounced game details go only there. Everything else becomes public: no keys, passwords, server addresses, personal names or emails anywhere.
- American spelling (color, license, center, meter, gray, catalog, canceled), except inside quotations, web addresses and other people's names for things.
- Text is CC BY 4.0 and code is MIT (`LICENSE`); a code file may name its own license at its top.
