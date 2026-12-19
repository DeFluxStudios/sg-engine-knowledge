# AI memory literature review, December 2026

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A review of published research that could help a retrieval-based AI memory system: a store of short, dated text facts that an assistant searches (by keyword ranking such as BM25, and by embeddings, lists of numbers that stand for a text's meaning) before it answers. Two problems drove it. First, how to tell when the store holds **nothing** useful for a query, so the assistant does not pretend it does. Second, how to catch **stale facts**, older facts that a newer one replaces without any link between the two. Nothing in these pages was run on real data: every test is a proposal, and each page marks what is unverified.

## The four lenses

Each lens was one bounded search of one paper index, reading titles and abstracts only, followed by a full-text pass.

- [01-topology.md](01-topology.md): the topology and shape of embedding spaces (searched on arXiv; 10 leads, 13 set aside, 6 unverified after the abstract pass).
- [02-nothing-stored.md](02-nothing-stored.md): knowing when nothing is stored (only 3 verified leads and 11 unverified after the abstract pass, because Semantic Scholar refused every request; the full-text pass treated it as the thinnest page).
- [03-stale-and-superseded.md](03-stale-and-superseded.md): stale, superseded and contradicting memories, in machines and in human memory research (searched on OpenAlex; 12 leads, 22 set aside).
- [04-embedding-geometry.md](04-embedding-geometry.md): embedding geometry and removing the shared "background" from similarity scores (searched on the ACL Anthology; 8 leads, 12 unverified).

## How papers were found and checked

1. **Lens pass.** One search per lens, each on its own index, with requests paced per site. Only titles and abstracts were read. Each page lists leads worth testing, results the papers might explain, papers set aside with reasons, and an "Unverified" list.
2. **Full-text pass.** The leads of all four pages were then read in full where a copy could be opened, through an automated reading step, so long passages and numbers were extracted automatically rather than always quoted word for word, and only some were checked again at the source (see the source check below). For each lead the pass wrote the method as steps, the main numbers with their table or figure, the data, and a verdict on the proposed test: supported as written, supported with a change, or not supported by the paper. It also cleared each page's unverified list and followed references and citations to up to five new papers per lens (up to twelve for lens 2, which found ten). Requests went no faster than one per second per site, with one exception: three requests to arxiv.org may have come less than a second after another request to that site (two in the lens 2 reading, for arXiv 2609.22056 and 1705.08500, and one in the lens 1 reading).
3. **Source check.** A later, separate pass checked the full-text pages against the sources:
   - **arXiv ids: 80 of 80 exist, and every title matches** how the pages cite it (61 by quoted title, 19 by a short name that matches the real title). One id cited without a title, arXiv 2605.20926, is MemConflict ("Evaluating Long-Term Memory Systems Under Memory Conflicts"). Three digit strings that look like ids sit inside other identifiers and are not arXiv ids.
   - **Other links: 46 of 56 opened and are the named paper**, including all 21 ACL Anthology papers and the PMLR, JMLR, CVF, Glasgow, Zenodo record, preprints.ru, Hugging Face, GitHub and the other PubMed Central review link. The other 10 could not be confirmed: a CORE PDF and a University of Edinburgh record (access refused), an index page (rate limited; not retried, to respect pacing), an IBM page (certificate error on the checking machine), a Toronto Metropolitan University page (dead link; the paper, by Arabzadeh et al., was not checked elsewhere), and five pages that showed a bot check (an OpenReview page, PMC7327987, PubMed 19468955, a Nature PDF and a PyPI page).
   - **Deep checks: 8 of 8 confirmed at the source**, covering the five papers most worth acting on and three exact answers the review asked for (table below).
   - Pacing in that check: the arXiv API at 2 requests 4 seconds apart, arxiv.org pages 3 seconds apart, every other site 2 seconds or more apart, one site at a time.

| Claim | Read at | Result |
|---|---|---|
| CSLS in arXiv 2605.26575, Equation 3: 2 cos minus the two mean nearest-neighbor cosines, k = 10, swept 1 to 100 | arxiv.org | Confirmed. The sweep is k in 1, 5, 10, 20, 50, 100; k = 1 gives the largest gain, k = 10 keeps about 80% of it |
| arXiv 2612.20045: hubs sit nearest the query centroid in 44 of 44 pairs; correction against a reference query bank | arxiv.org | Confirmed |
| arXiv 2610.40966: pooled "no answer" labels go wrong more often as retrievers improve; AUROC too low under that shortcut (Figure 3) | abstract and full text | Confirmed: label precision falls from .68 to .10, AUROC up to .19 too low |
| The Price of Meaning (arXiv 2603.27116): no threshold within one kernel score family removes false recall | arxiv.org | Confirmed. Theorem 7 is limited to a single score family, so k-th neighbor distance, distance to a measure, whole-profile and word-overlap checks fall outside it |
| The Magnitude Mirage (arXiv 2609.15578): thresholds on score size are near random; score-gap features do better by up to 0.16 AUROC | abstract | Confirmed |
| Suggested Change (arXiv 2610.15710): a yes/no gate retires 39.2% of merely suggested changes, a three-way gate 15.5% | abstract | Confirmed; the paper says the prompt and input, not the three options, make the cut (18.6% versus 17.5%) |
| Li et al., EMNLP 2024: per-query k-th similarity, mean of top k and Energy scores as p-values against in-knowledge queries; Nomic among the embedders | ACL PDF | Confirmed (Equations 3 and 5; Figure 3) |
| Uppaal et al., ACL 2023: k-th nearest-neighbor distance as an out-of-distribution score | ACL PDF | Confirmed |

(AUROC or AUC: the chance that a random true case scores above a random false case; 0.5 means no signal. CSLS: a hub-corrected cosine, explained on [lens 4](04-embedding-geometry.md).)

## What the four lenses agree on

1. **Topology has little published support on text.** No paper was found showing topological methods (Mapper, persistent homology) beating plain nearest-neighbor statistics on text retrieval; two comparisons were found: arXiv 2311.13102 (topology at about chance on same-domain text, behind plain embedding k-NN) and a 2017 study, arXiv 1705.10900 (topology losing to tf-idf, a simple word-count weighting that gives more weight to words rare across the collection). One search per lens is not proof of absence. See [lens 1](01-topology.md).
2. **A flat top similarity score has published explanations.** Hub facts that sit near everything, a few dominant dimensions, a shared domain direction, and, per a 2026 preprint (The Price of Meaning, arXiv 2603.27116), a proof that thresholds on one similarity score cannot remove false recall. In a store where every fact is on one topic these effects should be stronger than in the papers (an inference).
3. **The useful signal is the shape of the whole result list, not the top score.** Li et al. 2024 (https://aclanthology.org/2024.emnlp-main.353/) and Gisserot-Boukhlef et al. 2024 (arXiv 2402.12997) both score the list as a whole.
4. **Stale facts are a write-time problem, not a ranking problem.** Several 2025 and 2026 agent-memory papers report that retrieval is near its ceiling and that the gains lie in tracking what replaced what. See [lens 3](03-stale-and-superseded.md).

## Before testing a "nothing stored" detector

- **Re-judge "nothing stored" labels by content first.** A label built as "none of several search methods found an answer" is a pooled label. arXiv 2610.40966 shows such labels turn wrong as retrieval improves and drag every detector down to 0.50 to 0.54 AUROC, against 0.72 under labels judged by content (Figure 3). Together with The Magnitude Mirage (arXiv 2609.15578), this is a second explanation for a top score that seems to carry little signal.
- **Check the queries are not ordinary in-distribution text.** Measure each graded query's k-th nearest-neighbor distance to the other queries (Uppaal et al. 2023, https://aclanthology.org/2023.acl-long.717); if that AUC is near 0.5, density detectors against the facts are unlikely to work either.
- **Know the statistical power.** With a few dozen labeled queries, for example 50 split evenly between nothing stored and answerable, the AUC standard error is about 0.08, so only true signals near 0.73 or above are reliably detectable; seeing 0 hidden answers among 20 answerable queries still allows a true hidden rate up to 13.9% (5.8% among 50). Worked numbers for 20, 50, 100 and 500 queries are on [lens 2](02-nothing-stored.md), N9 and N10 (Hanley and McNeil 1982, read at https://math.ucdavis.edu/~saito/data/roc/hanley-mcneil-auc.pdf).
- **Check which task prefix your stored vectors were made with** (and with which model version) before comparing prefixes (see [lens 4](04-embedding-geometry.md), lead 8).

## Proposed tests and what the full-text reading did to them

### "Nothing stored" detectors

| # | Test | Lens and lead | Verdict | Change |
|---|---|---|---|---|
| 1 | Re-embed queries with the query prefix instead of the document prefix | 4, lead 8 | Survives, changed | For models that use task prefixes. Backed by nomic-embed-text v1.5's own report and model card, not by the lead paper. Three arms: query/document, document/document, the same symmetric prefix on both sides |
| 2 | Hubness check: how skewed is the store, and are hubs the top hit for "nothing" queries | 1 lead 3, 4 lead 2 | Survives, changed | Add the robin hood score and query-side hub counts; act only if skewness is above 3. Published skewness for nomic-embed-text v1.5 on four public collections is 1.57 to 2.52 |
| 3 | Hub-corrected cosine (CSLS) and per-dimension z-scoring | 1 lead 2, 4 lead 1 | Changes | Take the fact term from a query bank that never holds the query being scored; report the query-side term alone; measure each dimension's share of the mean cosine, not its variance share |
| 4 | Whole-profile test of each query's sorted similarity list | 4, lead 5 | Changes | Use Li et al.'s per-query statistics (Energy, k-th similarity, mean of the top k) on the top 32 as a p-value against about 100 in-knowledge queries; the Kolmogorov-Smirnov test is for batches only |
| 5 | Score-list abstainer (a small model on features of the result list) | 2, lead 1 | Changes | Ridge regression on the sorted top 10, leave-one-out, kept only if it beats spread, top score and gap; add Gap@25, NQC and LSMV features |
| 6 | Reader check: a model reads the top 5 results and says whether they suffice | 2, lead 2 | Changes | Validated only on large models; in the RINSE paper (arXiv 2609.37469, see part 2) a 1.5B local reader was near chance (0.540). Use the largest local model available, from a different family than the one that made the labels |
| 7 | Conformal threshold, so a false "nothing stored" is bounded | 2, lead 3 | Changes | Calibrate on queries like the ones to be judged; it only bounds hidden answers; prefer a rule with an exact bound (Selection with Guaranteed Risk, Geifman and El-Yaniv, arXiv 1705.08500) |
| 8 | Query-local topological holes | 1, lead 7 | Falls | The paper shows only a group-level difference, and the ripser.py library lacks the image-persistence step it needs |

(Terms in this table: the **robin hood score** is a number from 0 to 1 for how unevenly the "appears in another item's top 10" counts are spread, 0 meaning perfectly even; its formula is on [lens 4](04-embedding-geometry.md), lead 2 (Hubness Reduction Improves Sentence-BERT Semantic Spaces). **Gap@25** is the top score minus the 25th score in a query's result list; **NQC** (normalized query commitment) is the spread of the top scores divided by their average; **LSMV** is the top score times that spread. All three are defined on [lens 2](02-nothing-stored.md), item U1 (The Magnitude Mirage).)

Also changed: k-th neighbor distance should use k = 5 to 20 (k = 1 is the plain top score); distance to a measure (DTM) should widen its mass parameter to 0.1% to 5%. The Price of Meaning's theorem covers single kernel-threshold scores, including a full-sum kernel density, but not a k-th neighbor distance, distance to a measure, a sorted top-200 profile or a word-overlap check; so prefer DTM over kernel density. Details on [lens 1](01-topology.md).

### Stale and superseded facts

| # | Test | Lens 3 lead | Verdict | Change |
|---|---|---|---|---|
| 1 | Hand-label a sample of candidate pairs (replacement, refinement, contradiction, false positive) | 7 | Survives, changed | Human labels, using a three-way contract (superseded / needs confirmation / compatible) plus false positive |
| 2 | Write-time reminder: is the older fact among the new fact's top 5 older neighbors | 8 | Survives, changed | A reminder alone does not trigger updating (Lee et al. 2017); add a mismatch check on reminded facts |
| 3 | Token-difference feature (mostly shared words, one changed number or name) | 5 | Changes | HoH needed filters and a classifier on top; report the AUC separately for replacements and refinements |
| 4 | A model confirms "does B replace A" on candidates from a wording rule | 1 | Changes | Three-way prompt that sees the old fact, same-day and cross-day controls, report caught / retired too early / retired wrongly |
| 5 | Do real replacements cluster in fast-changing topics | 3, 12 | Changes | Fit a per-topic rate in p(replaced within t) = 1 - exp(-a t) (RoMem; Zhang and Choi) |
| 6 | Valid-until date in a sidecar file (a separate file of links beside the facts) | 6 (and lens 1, lead 8) | Changes | Two dates per link (valid until, link written), only on confirmed links (Zep) |
| 7 | Mapper with a time lens (an outside proposal) | none | Still unsupported | One published construction (arXiv 2612.01877), no replacement result |

Fell: bursty topics (lead 9) and demotion after retrieval (lead 10, which is also a ranking change). Leads 11 and 12 lose their cited papers but keep other footing: same-topic search (Zep, and CUPMEM in STALE: run restricted, unrestricted and their union) and skipping event facts (RoMem; Zhang and Choi). From lens 1: sheaf energy with identity maps fell (it equals 2 - 2 cos), as did harmonic extension as a sheaf test; and DISCERN's candidate rule (same entity and attribute, 0.6 times word overlap plus 0.4 times cosine) replaces cosine alone for finding replacement candidates.

## Exact answers the review asked for

Details on [lens 4](04-embedding-geometry.md) and [lens 1](01-topology.md).
- **CSLS in arXiv 2605.26575, Equation 3**: 2 cos(x, y) minus the mean cosine of x to its k nearest neighbors minus the mean cosine of y to its k nearest neighbors; k = 10, swept 1 to 100. Origin: Conneau et al. 2018, K = 10.
- **arXiv 2612.20045** has no CSLS equation: each document's similarity is lowered by the mean of its 10 highest similarities to a held-out bank of reference queries. "Query-centered hub" is not a named statistic but the Spearman correlation of each document's 10-occurrence count with its closeness to the query centroid, against the same for the document centroid (median 0.40 versus 0.21; the query centroid wins in 44 of 44 pairs).

## The five papers most worth acting on

1. **Better Retrievers, Worse Labels** (arXiv 2610.40966): "nothing stored" labels may be wrong; re-judge them before testing.
2. **The Magnitude Mirage** (arXiv 2609.15578): why the top score fails in a narrow store, with six score-list features.
3. **Do You Know What You Are Talking About?** (Li et al., EMNLP 2024, https://aclanthology.org/2024.emnlp-main.353/): per-query p-value detectors, Nomic among the embedders tested.
4. **Suggested Change Is a Separate Test for Memory-Retirement Gates** (arXiv 2610.15710): a protocol for judging stale-fact candidates.
5. **Casual Queries, Formal Documents** (arXiv 2612.20045): how to build the query bank for CSLS and hub counts.

Runners-up: Uppaal et al. (ACL 2023, https://aclanthology.org/2023.acl-long.717), STALE (arXiv 2605.06527), QB-Norm (CVPR 2022, https://openaccess.thecvf.com/content/CVPR2022/papers/Bogolin_Cross_Modal_Retrieval_With_Querybank_Normalisation_CVPR_2022_paper.pdf), The Price of Meaning (arXiv 2603.27116).

## Unverified, across all pages

- The 2026 preprints carry their authors' claims only (The Price of Meaning, DISCERN, Reverie, Immune Memory, and the two hubness papers). Immune Memory has no results at all.
- Not opened in full: Reverie (Zenodo refused; abstract only), Hupbach 2009, Szmalec 2011 and Tse 2007 (paywalls; abstracts only), Roitman SIGIR 2019 (record only). Lens 4 could not open arXiv 2605.26575 and 2612.20045; lens 1 did.
- Beyond the eight deep checks above, the source check confirmed titles and links but did not re-read the per-paper numbers in the four pages, which an automated reading step extracted rather than quoted.
- The human-memory analogies on [lens 3](03-stale-and-superseded.md) (reminder at write time, schema-restricted search, skipping event facts) are the review's own mappings; none of those papers tests a text store.
- Whether a given embedding model shows hubness or dominant dimensions on a real store is unmeasured until tests 2 and 3 are run.
- Venues given from memory or from search summaries are marked on each page.
