# Gap areas resource pack: card game AI, image sameness checks, small-corpus search and docs hygiene

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A list of open-source tools for four research areas that a game studio's tool chain often lacks: bots for card games with hidden information, checks that catch generated art that all looks alike, search and evaluation for small fact stores, and automatic checks for docs and wikis. The math behind several of these is explained in [memory-system-mechanics.md](../ai-memory/memory-system-mechanics.md).

Companion table for spreadsheets and scripts: [gap-areas-resources.csv](gap-areas-resources.csv) (15 rows).

Claims are split into **Verified**, **Unverified** and **Suggestions and speculation**.

**Words used below.**
- **License (SPDX ID)**: the short standard name GitHub reports for a project's license, such as `MIT` or `Apache-2.0`. `NONE` means GitHub found no license file; `NOASSERTION` means there is a license file GitHub could not match to a standard one.
- **Copyleft (GPL, AGPL)**: a license that requires programs built from the code to be shared under the same license.
- **Last push**: the date of the most recent push to any branch or tag, as reported by GitHub.

## 1. Verified

### 1.1 How the repositories were checked

Each repository was looked up one at a time through the GitHub API (`gh api repos/<owner>/<repo>`) on 18 Dec 2026, with a 1.1 second pause between requests. Every lookup returned a valid result. The exact repository name (including the redirect from `errata-ai/vale` to `vale-cli/vale`), the license ID, star count, main language, last push date and whether the project is archived (frozen by its owner) were recorded as GitHub reported them. The short notes in the tables below are summaries in this note's own words, not GitHub's descriptions. Nothing was built or run (see Unverified).

### 1.2 Card game bot AI and search with hidden information

**Why it matters.** Card game bots must choose moves without seeing the opponent's hand. Information Set Monte Carlo tree search (IS-MCTS) is the standard approach (explained in [memory-system-mechanics.md](../ai-memory/memory-system-mechanics.md), section 1.3 A). General card design is a separate topic; these are search frameworks.

| Repository | Language | Stars | License | Last push | Archived | Notes |
| --- | --- | ---: | --- | --- | --- | --- |
| [GAIGResearch/TabletopGames](https://github.com/GAIGResearch/TabletopGames) | Java | 127 | `MIT` | 16 Dec 2026 | no | Framework for tabletop and card games with configurable MCTS and IS-MCTS players (features not checked; only GitHub metadata was). No GitHub description set. |
| [google-deepmind/open_spiel](https://github.com/google-deepmind/open_spiel) | Python | 5675 | `Apache-2.0` | 17 Dec 2026 | no | Large collection of game environments and algorithms for reinforcement learning and search research. Not in the CSV. |
| [dbravender/mittmcts](https://github.com/dbravender/mittmcts) | Python | 19 | `NONE` | 27 Nov 2017 | no | Small teaching implementation of MCTS and IS-MCTS. |

### 1.3 Image sameness, diversity and contrast checks

**Why it matters.** Batches of AI-generated art can collapse into the same poses and style. Simple style rules that try to catch this can also punish bold, expressive styles that are wanted. These tools measure sameness and text readability directly.

| Repository | Language | Stars | License | Last push | Archived | Notes |
| --- | --- | ---: | --- | --- | --- | --- |
| [Myndex/apca-w3](https://github.com/Myndex/apca-w3) | JavaScript | 222 | `NOASSERTION` | 6 May 2026 | no | APCA, a perceptual text-against-background contrast measure that judges readability on dark or rich color themes. Custom license text. |
| [vertaix/Vendi-Score](https://github.com/vertaix/Vendi-Score) | Python | 173 | `MIT` | 27 Jul 2025 | no | Diversity score over embeddings (lists of numbers a model produces so that similar items get nearby lists): the effective number of distinct items in a batch. No GitHub description set. |
| [cleanlab/cleanvision](https://github.com/cleanlab/cleanvision) | Python | 1217 | `Apache-2.0` | 8 Jan 2026 | no | Finds problems in image sets automatically: near-duplicates, blur, low information, bad exposure. |
| [ssundaram21/dreamsim](https://github.com/ssundaram21/dreamsim) | Python | 640 | `MIT` | 24 Nov 2025 | no | Learned visual similarity that matches human judgments of layout, pose and style (NeurIPS 2023). |
| [JohannesBuchner/imagehash](https://github.com/JohannesBuchner/imagehash) | Python | 3902 | `BSD-2-Clause` | 13 Dec 2026 | no | Perceptual image hashes (pHash, dHash, wHash) for fast near-duplicate detection. |

### 1.4 Hybrid search and evaluation for small fact stores

**Why it matters.** A small store of facts searched by an AI model still misses answers when the question uses different words from the stored fact. These tools cover fast word-based search (BM25, the classic keyword ranking formula), sparse and dense embeddings, rerankers (models that reorder the top results), and evaluation with significance tests and rank fusion.

| Repository | Language | Stars | License | Last push | Archived | Notes |
| --- | --- | ---: | --- | --- | --- | --- |
| [xhluca/bm25s](https://github.com/xhluca/bm25s) | Python | 1856 | `MIT` | 2 Dec 2026 | no | A Python library that ranks text with BM25 and leans on NumPy and Numba to run quickly. |
| [AmenRa/ranx](https://github.com/AmenRa/ranx) | Python | 713 | `MIT` | 12 Dec 2026 | no | Library for ranking evaluation, comparison with significance tests, and fusion such as Reciprocal Rank Fusion. |
| [qdrant/fastembed](https://github.com/qdrant/fastembed) | Python | 3389 | `Apache-2.0` | 16 Dec 2026 | no | Lightweight local embeddings (dense, and SPLADE++ sparse, an improved SPLADE model that adds related words to a keyword index) and rerankers using ONNX (an open file format for running trained models outside the framework that made them), without PyTorch. |
| [PrithivirajDamodaran/FlashRank](https://github.com/PrithivirajDamodaran/FlashRank) | Python | 1017 | `Apache-2.0` | 11 Jul 2026 | no | Very small CPU rerankers for search pipelines. |
| [quickwit-oss/tantivy](https://github.com/quickwit-oss/tantivy) | Rust | 16597 | `MIT` | 17 Dec 2026 | no | A Rust library for adding full-text search to a program; its design follows Apache Lucene. |

### 1.5 Knowledge base hygiene: link checks and prose linting

**Why it matters.** A wiki or docs folder with thousands of entries drifts: links die, terms drift and house style rules (such as no em dashes) get broken. These tools check that automatically before changes are merged.

| Repository | Language | Stars | License | Last push | Archived | Notes |
| --- | --- | ---: | --- | --- | --- | --- |
| [lycheeverse/lychee](https://github.com/lycheeverse/lychee) | Rust | 4216 | `Apache-2.0` | 15 Dec 2026 | no | Fast link checker that finds broken web links and email addresses in Markdown and other files. |
| [vale-cli/vale](https://github.com/vale-cli/vale) | Go | 6549 | `MIT` | 17 Dec 2026 | no | Prose linter that understands markup and can enforce custom writing rules. Moved from `errata-ai/vale`. |
| [DavidAnson/markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2) | JavaScript | 1007 | `MIT` | 18 Dec 2026 | no | Configurable command-line Markdown linter. |

## 2. Unverified

1. **No builds or runs.** None of the repositories was downloaded, built, imported or benchmarked. Only GitHub API facts (existence, license field, last push, archived flag) were checked.
2. **Licenses not read.** `dbravender/mittmcts` reported `NONE` and `Myndex/apca-w3` reported `NOASSERTION` (a custom license tied to W3C guideline use). Their license files and source headers were not read. Treat both as unchecked and do not copy their code until the terms are confirmed.
3. **Model weight licenses.** `qdrant/fastembed`, `PrithivirajDamodaran/FlashRank` and `ssundaram21/dreamsim` have permissive code licenses, but the trained model files they download carry their own license cards (on Hugging Face or upstream), which were not checked one by one.
4. **No security scan.** The repositories' READMEs and source were not scanned for hidden Unicode or text-direction characters, prompt injection text or bundled binary files.
5. **Last push is not last commit.** GitHub's last push date counts pushes to any branch or tag, not only the main branch.
6. **Hardware notes in the CSV.** The memory estimate for DreamSim ("est. 2-4 GB GPU or CPU") is an estimate, not a measurement.

## 3. Suggestions and speculation

1. **Tools to try first.**
   - `vale-cli/vale` with `lycheeverse/lychee`: enforce no-em-dash and terminology rules and catch dead links across a wiki and docs before changes are merged. Keep outside link checks slow (no more than one request per second per site).
   - `AmenRa/ranx` with `xhluca/bm25s` and `qdrant/fastembed`: test SPLADE++ sparse search fused with an existing keyword search by Reciprocal Rank Fusion, with significance tests against a list of logged search misses.
   - `cleanlab/cleanvision` with `JohannesBuchner/imagehash` and `vertaix/Vendi-Score`: a local art check that flags near-duplicates and low diversity without punishing rich or glowing interface themes.
   - `GAIGResearch/TabletopGames`: study its IS-MCTS players; useful for testing card game AI players.
2. **Not every row is a recommendation.** Keep `dbravender/mittmcts` (2017, no license file) and `Myndex/apca-w3` (custom license) as study references only, or leave them out if only open-source-licensed, active projects are wanted.

**Fit for a game or engine like SmokinGames.** The art checks fit any pipeline that generates many images, the search tools fit an in-editor or AI-assistant knowledge store, and the linters fit any docs repository with house style rules.
