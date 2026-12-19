# AI memory literature review, part 1: the shape of embedding spaces (topology, hubs and nearest neighbors)

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

**What this page is.** A literature review done for a retrieval-based AI memory system: a store of short, dated text facts that is searched by embedding similarity and by keyword search (BM25, a classic word-matching score). Two questions drove it:
1. Can the system tell when a query has **nothing relevant stored**, instead of returning the closest facts anyway?
2. Can it spot a newer fact that **replaces (supersedes)** an older one?

One proposal was to use topology, the mathematics of shape: picture sand poured over a hidden object, where the shape of the sand shows the object. Applied to memory, a query that "lands in a hole" in the cloud of stored facts would have nothing stored. This page asks what published research says about that idea and about simpler alternatives. Nothing here was run on any data. It is a fit for any game or engine that keeps a searchable memory, such as an in-game AI character that has to say honestly that it does not remember something.

It merges two passes:
- **Lens pass**: one bounded search of the arXiv export service (19 queries plus one fetch of a list of ids, paced 4 seconds apart). Mostly abstracts were read.
- **Full-text pass**: the papers were then opened in full through an automated reading step, so numbers were extracted automatically and only some were checked again at the source (see [README.md](README.md)). Long passages were not always available word for word and the step can paraphrase; where a verdict rests on a number, the number was asked for directly. Where arxiv.org was capped by the reading service, the copies on ar5iv.labs.arxiv.org, the www.arxiv.org host or publisher copies (PMLR, JMLR) were used, and each paper says which copy was read.

## Words used below

- **Embedding**: a list of numbers (a vector) that a model gives a piece of text so that similar texts get nearby vectors.
- **Cosine (similarity)**: how closely two vectors point the same way (1 = same direction).
- **k-NN**: the k nearest neighbors of a point. **k-occurrence** N_k(x): in how many other points' k-NN lists x appears.
- **Hub**: a point with very high k-occurrence, close to "everything". **Hubness**: how skewed the k-occurrence counts are (often measured as their skewness).
- **Anisotropy**: vectors bunching in one direction instead of spreading evenly.
- **CSLS** (cross-domain similarity local scaling): a cosine corrected for hubs by subtracting how close each side is to its own neighborhood.
- **DTM** (distance to a measure): a smoothed distance to the data, the root mean squared distance to the k nearest points.
- **Persistent homology (PH)**: a method that finds loops and holes in a cloud of points and records how long they last as a scale grows. **Mapper**: a method that turns a point cloud into a graph of overlapping clusters, sliced along a chosen "lens" such as time.
- **OOD (out-of-distribution) detection**: spotting inputs unlike the data a system was built on.
- **AUROC / AUC**: the chance that a random positive is scored above a random negative (0.5 = no signal, 1.0 = perfect). **FPR95**: the share of negatives wrongly accepted when 95% of positives are accepted (lower is better).
- **Supersession**: a newer fact replacing an older one.
- **PCA** (principal component analysis): finds the directions along which the data varies most, so the data can be described with fewer numbers.
- **Pearson correlation**: how well two sets of numbers line up on a straight line (1 = perfectly, 0 = not at all). **Spearman and Kendall correlation**: rank-based versions that only ask whether two lists put items in the same order; Spearman compares rank positions, Kendall counts pairs ordered the same way.
- **MRR** (mean reciprocal rank): the average of 1 divided by the rank of the right answer (1 = always first).
- **Recall@1**: the share of queries whose correct item is ranked first.
- **Mahalanobis distance**: a distance that takes into account how spread out and correlated the data is in each direction, so a step along a narrow direction counts for more.
- **Ridge regression**: a straight-line fit that keeps its weights small, so it does not overfit when there are few examples.
- **Leave-one-out**: testing on each labeled example in turn while fitting on all the others, so every example is used for testing once.
- **Bootstrap resampling**: redrawing the examples at random, with repeats allowed, many times and recomputing a number each time, to see how much it could vary by chance.
- **F1**: one score that combines precision (the share of flagged items that are right) and recall (the share of right items that get flagged); 1 is perfect.
- **doc2vec**: an older method that gives a whole document one embedding.
- **UMAP**: a method that squeezes points from many dimensions into a few while trying to keep near neighbors near each other.
- **HDBSCAN**: a clustering method that finds groups of densely packed points without being told how many groups to look for, and leaves scattered points unassigned.
- **BERTopic**: a topic-finding tool that embeds documents, reduces their dimensions, clusters them and labels each cluster with its typical words.

## Headline

- The literature found gives **little direct support** for persistent homology on text embeddings beating simple nearest-neighbor statistics. The one direct comparison on text (arXiv 2311.13102, below) has topology losing to plain embedding k-NN in exactly the hard case: queries from the same domain as the stored data.
- The strongest cheap leads are **neighbor-geometry corrections** (hub-corrected cosine, k-th neighbor distance, distance to a measure) used as detectors beside search, not changes to the ranking itself.
- Several 2025 and 2026 papers point the same way: finding the right facts is close to solved; the hard part is **deciding** (is it really there, is it still current), which needs rules or a reader beside search.
- No paper was found that tests any k-NN, density, hub or topological score as a detector of "nothing relevant stored" in a retrieval store. Every detection result below is out-of-distribution detection, which may be a different problem (see New paper 1).

## 1. Leads, with what the full text showed

Each lead gives the lens-pass finding, what the full text confirmed or changed, a verdict on the suggested test, and the suggested test for a memory store.

### Lead 1. Out-of-Distribution Detection with Deep Nearest Neighbors (arXiv 2204.06507)

Yiyou Sun, Yifei Ming, Xiaojin Zhu, Yixuan Li. ICML 2022, PMLR volume 162 (venue confirmed in the full-text pass: https://proceedings.mlr.press/v162/sun22d.html). Read: https://proceedings.mlr.press/v162/sun22d/sun22d.pdf.

**Lens finding.** A non-parametric score, the distance to the k-th nearest neighbor on unit-length features, beats a parametric (Mahalanobis) OOD score with no assumption about the shape of the data. It is the plain baseline any topological "hole" score must beat.

**Full text.** Method: train an image classifier on in-distribution data; take the next-to-last layer's feature for every training item and scale it to unit length; score a test item by its Euclidean distance to the k-th nearest stored item (on unit vectors this has the same ordering as "k-th highest cosine"); accept it if the distance is under a threshold set so that 95% of in-distribution items pass. k is picked by validation: 50 for CIFAR-10 (50,000 images), 200 for CIFAR-100, 1000 for ImageNet, and the best k shrinks in proportion when only part of the training set is kept (about 1000 at 100%, about 10 at 1%). A rule of thumb from these numbers: k is about 0.1% of the stored set. The paper's theory section shows the k-NN distance acts as a density estimate.
- CIFAR-10, ResNet-18 (averages over five OOD sets, FPR95 / AUROC): Mahalanobis 37.94 / 86.50; k-NN on ordinary features 30.77 / 94.15; k-NN on contrastive-trained features ("KNN+") 11.07 / 97.93. Other non-parametric detectors (LOF, PCA, one-class SVM, isolation forest, LODA) all did worse than KNN+.
- ImageNet, ResNet-50: KNN+ 38.47 / 90.91 with the full set, 39.18 / 90.55 with 1%. (Two rows of this table came out garbled in the fetch and are not used.)
- Scaling features to unit length cut FPR95 by 61.05% (relative or absolute not stated); the k-th distance and the average over the k neighbors perform about the same.
- Near-distribution cases stay hard: CIFAR-10 against CIFAR-100, FPR95 38.83.
- Images only, no text.

**Verdict: supported with a change.** k = 1 is just "top-1 cosine" and should be reported only as a reference. For a store of a few thousand facts the paper's scaling points to about k = 5 to 20, plus the averaged-k variant. Set the threshold from answerable queries only, as the paper does. Caution the paper does not cover: its OOD items come from other datasets, while empty queries in a memory store come from the same project, the hard near-distribution case (New paper 1 shows the same-domain split dropping to AUROC 0.816).

**Suggested test.** Score each labeled query by cosine distance to the k-th nearest stored fact (only facts dated before the query), at several k; report AUC for "nothing stored" against "answerable".

### Lead 2. Hubness, Not Anisotropy, Drives Cross-Lingual Retrieval Asymmetry in Multilingual Embedding Models (arXiv 2605.26575)

Adib Sakhawat, Fardeen Sadab, Atik Shahriar. 2026 preprint. Read: https://www.arxiv.org/pdf/2605.26575 (the arxiv.org pdf and html hosts were capped by the fetch service).

**Lens finding.** Hub mass, not anisotropy, explains why nearest neighbors across languages stop being mutual; a hub-aware score (CSLS) closed 63.5% of the gap while deleting hub vectors did little. The authors' summary: "hubness is a pathology of the similarity metric". So raw cosine may be the wrong number to threshold, and a CSLS-adjusted cosine may not be.

**Full text.** Method: embed the same 6,518 idioms and proverbs in English, Bangla, Hindi and Arabic with five embedding models (four commercial, one open-weights); measure reciprocity (share of items whose nearest neighbor in the other language is their own partner and vice versa), hub mass (share of nearest-neighbor hits taken by the top 1% most retrieved vectors), anisotropy and centroid drift; regress reciprocity on these; then remove top hubs, or rescore with CSLS at k = 10.
- The CSLS formula (their Equation 3) is CSLS(x, y) = 2 cos(x, y) minus the mean cosine of x to its k nearest neighbors in the other set, minus the mean cosine of y to its k nearest neighbors in the other set. It is the formula of Conneau et al. (New paper 4). The paper's gloss: CSLS down-weights vectors with a high mean neighborhood similarity, which are the hubs.
- Hub mass has a 49.5% dominance share, 1.68 times the next predictor (partial R squared 0.302 against 0.003 for anisotropy). Removing hub vectors changes reciprocity by at most 0.008. CSLS closes 63.5% of the gap on average (42.4% to 78.0% across the five models). Recall@1 rises modestly (for example 0.146 to 0.188).
- The authors limit the claims to idioms and proverbs and call 63.5% a lower bound.

**Verdict: supported with a change.** k = 10 and the formula match. (Cosine minus the average of the two neighborhood means, cos - (r(x)+r(y))/2, is the paper's formula divided by two, so it ranks the same.) But the paper works on two symmetric sets where every item has a true partner and has no abstention result. A memory store is not symmetric (short queries against many facts), so compute the fact-side term against a bank of queries, as in Lead 4, and report the query-side term on its own too, since across queries that term carries most of the change. The paper's mutual-neighbor measure is a corpus-wide rate at k = 1, not a per-query feature; a per-query version ("is this query among its top fact's 10 nearest bank queries") is untested.

**Suggested test.** Rescore the "nothing stored" detector with CSLS (k = 10) and with mutual-k-NN membership of the top hit; compare AUC with raw cosine.

**How CSLS applies to a "nothing stored" detector (the notes' own reading, not the papers').** For ranking under one query the query-side term is a constant and changes nothing. Across queries it is what matters: r(q), the mean of the query's 10 highest cosines to facts, is the averaged k-NN similarity of Lead 1. So "CSLS of the top hit" = 2 cos(q, top fact) minus r(q) minus r(top fact): a top score corrected by the query's local density and the fact's hubness. Report r(q) alone as well, so any gain can be attributed. Compute r(fact) against a bank of queries in the users' register (Lead 4), never against the query being scored.

### Lead 3. Hubness Reduction Improves Sentence-BERT Semantic Spaces (arXiv 2311.18364)

Beatrix M. G. Nielsen, Lars Kai Hansen. 2023. Read: https://ar5iv.labs.arxiv.org/html/2311.18364 (the appendices, the last sixth of the text, were not read). No venue on the copy (published at NLDL 2024, PMLR volume 233; see [part 4](04-embedding-geometry.md)).

**Lens finding.** Sentence embeddings show strong hubness; combining two hubness-reduction methods cut hubness about 75% and neighbor-classifier error about 9%.

**Full text.** Hubness is the skewness of N_10 and a "robin hood" score in [0, 1]. Two reductions: "f-norm" (per dimension, replace values by sorted draws from a standard normal keeping their rank order, then rescale each vector to unit length) and mutual proximity (turn each distance into the probability that two points are each other's neighbors; details in New paper 5). Best combination: f-norm then mutual proximity. Results on 20 Newsgroups with four pretrained Sentence-BERT models: error fell by about 2 to 3 points (for example 0.318 to 0.289) and k-skewness from 6.6 to 11.5 down to about 2. On AG News and Yahoo Answers error barely moved, which the authors put down to low starting hubness. Rule of thumb from the paper: when k-skewness is above 3, the reduction usually lowered error. A striking detail: 20 Newsgroups has 268 empty or whitespace-only texts, and before reduction 10 of them were hubs (k-occurrence above 100). The task is k-NN topic classification, not retrieval.

**Verdict: supported with a change.** Use k = 10, k-skewness and the robin hood score, and use the skew-above-3 rule to decide whether reduction is worth trying. Add a check the paper points to: are the hubs very short or boilerplate facts? The paper says nothing about queries or abstention, so "do hubs take the top hit of empty queries" has no footing here (it has some in Lead 4).

**Suggested test.** Measure k-occurrence skew of the stored vectors at k = 10; list the top 20 hub facts and check whether they are the facts that crowd the top hit for empty queries.

### Lead 4. Casual Queries, Formal Documents: Register Mismatch and Query-Centred Hubs in Dense Retrieval (arXiv 2612.20045)

Francois Pachet. 2026 preprint (submitted 12 Dec 2026). Read: https://www.arxiv.org/pdf/2612.20045 and the abstract page https://arxiv.org/abs/2612.20045. Its code repository's folder listing was refused to the fetch tool by the site's robots rules, so no code was read.

**Lens finding.** Queries written in a different register (style) from the documents lower ranking quality and pile results onto hubs near the center of the queries, not the corpus. Reducing hubness takes away the hubs but not the loss in ranking quality; rewriting queries in the documents' style takes away both.

**Full text.** Four collections (SciFact, NFCorpus, FiQA, LoTTE lifestyle; 3,000 to 5,000 documents each) and their queries were rewritten by a language model into an expository and a personal register. Queries are split into a reference half (calibration, centroids, query banks) and an evaluation half. Eleven embedding models, including nomic-embed-text-v1.5 with its query and passage prefixes.
- Casual queries against formal documents lose nDCG@10 (a standard ranking-quality score) in 40 of 44 collection-model pairs (mixed-effects estimate -0.019, 95% interval -0.030 to -0.007 in Table 5; the interval in the text, 0.008 to 0.030, does not match the table) and are hubbier in 36 of 44.
- "Query-centered" hubs: there is no named statistic. The paper correlates each document's hub count N_10 with its closeness to the reference-query centroid and to the document centroid; the query centroid wins in all 44 pairs (median rank correlation 0.40 against 0.21). Its Equation 2 explains why: if the query centroid equals the document centroid plus a gap, a document's score offset gains a term along that gap.
- CSLS here is described only in words: lower each document's similarity by the mean of its 10 highest similarities to reference queries. With a query-register bank it removes more hubs in 42 of 44 pairs (median skewness ratio 0.73), yet nDCG@10 changes by -0.012. The paper's summary: "hubness reduction does not restore effectiveness". Averaging the personal and expository query vectors gave +0.020 in all 44 pairs. A BM25 hybrid (equal weights, raw tokens) made hubness worse and cost 0.046.
- For nomic-embed-text-v1.5 the effect is mild: skewness of N_10 between 1.57 and 2.52, hubbier in 3 of 4 collections, median skewness ratio 1.05.
- The paper proposes hubness as a diagnostic of a mismatch between queries and the index, measured on queries in the users' register. It does not discuss unanswerable queries. Limits named: one register pair, English only, rewrites more casual than real users.

**Verdict: supported with a change.** Keep the query bank and the scored queries disjoint; build the bank from queries in the users' own register (a log of real searches is best; long fact-sized texts are a register mismatch); embed the bank with the same query prefix as the scored queries. The per-query feature is then the bank-based N_10 of the query's top fact and its closeness to the bank centroid. There is no evidence on whether this separates answerable from unanswerable queries. It also supports a general warning: embedding queries as if they were documents (without the query prefix) can move the hubs.

**Suggested test.** Compute hubness relative to a query bank rather than the corpus, and check whether empty queries land on query-centered hubs more often than answerable ones.

### Lead 5. Robust Topological Inference: Distance To a Measure and Kernel Distance (arXiv 1412.7197)

Frederic Chazal, Brittany T. Fasy, Fabrizio Lecci, Bertrand Michel, Alessandro Rinaldo. Journal of Machine Learning Research 18 (2018) 1-40 (venue confirmed on the PDF). Read: https://jmlr.org/papers/volume18/15-484/15-484.pdf (end of the appendix not read).

**Lens finding.** The plain distance-to-data function is wrecked by one outlier; DTM (mean of squared k-NN distances) and kernel distance are robust, with confidence sets and a rule for choosing k.

**Full text.** Empirical DTM for n points: k = ceil(m n) for a mass m, DTM = square root of the mean squared distance to the k nearest points. Kernel distance uses a Gaussian kernel summed over all points. Significance comes from bootstrap bands. The rule for choosing m maximizes the number (or total lifetime) of significant topological features. On a noisy two-dimensional test curve the chosen DTM masses were 0.05 to 0.20. Data: simulated low-dimensional point clouds; no text, no detection task.

**Verdict: supported with a change.** The formula is exact and shows why DTM beats top-1 cosine (robust to a few odd neighbors). But the paper does not test detection, and its rule for m maximizes topological features, not AUC; its masses are far larger than a memory store needs. Use a grid of m = 0.1%, 0.5%, 1%, 2%, 5% of the facts dated before the query, choose m by leave-one-out, and report the spread. Known-answer queries cannot give an AUC alone; use them only to set the threshold at 95% acceptance. Prefer DTM over the full kernel distance: the kernel distance is linear in the query's feature vector and falls inside the lure theorem of The Price of Meaning (Section 2).

**Suggested test.** DTM of each query as the "nothing stored" score; also DTM of each new fact against older facts to flag novel writes.

### Lead 6. Topological Learning under Sparsity through Huberized Distance Functionals (arXiv 2610.24170)

Tuhin Subhra Mahato, Subhra Sankar Dhar. 2026 preprint. Read: https://www.arxiv.org/pdf/2610.24170 (the last fifth not read).

**Lens finding.** A "Huberized" DTM gives stable persistence diagrams under sparse contamination, with a bias bound. Only relevant if Lead 5 shows signal; demonstrated on geometric and protein data, not text.

**Full text.** Instead of the mean of the k smallest squared distances, solve a Huber M-estimate over them (a mean that stops listening to values far from the center beyond a cutoff c). As c grows it becomes plain DTM; as c shrinks it becomes median-like. Parameters fixed at m = 0.02 and c = 0.05 in every experiment, with no rule for choosing them. Seven noisy circles with about 38% outliers: all seven loops recovered. Protein ferritin atoms: one dominant cavity feature. No head-to-head number against plain DTM was found in the text read.

**Verdict: supported with a change.** It is a drop-in replacement for DTM that limits the pull of a hub among a query's top k. But c = 0.05 is in the units of the paper's 2-D data; on unit vectors squared distances run from 0 to 4, so set c relative to the spread of the query's top-k squared distances (for example their interquartile range). No detection evidence: a low-priority variant.

**Suggested test.** Only after Lead 5; swap DTM for the Huberized version on the same queries.

### Lead 7. What is missing from this picture? Persistent homology and mixup barcodes as a means of investigating negative embedding space (arXiv 2510.14327)

Himanshu Yadav, Thomas Bryan Smith, Peter Bubenik, Christopher McCarty. arXiv v1, 16 Oct 2025. Read: https://www.arxiv.org/pdf/2510.14327.

**Lens finding.** Finds one-dimensional holes (loops, "H1") among document embeddings and uses mixup barcodes to see which holes later documents fill, separating "missing context" (older) from "innovation" (newer). The closest published analogue of the sand idea's "lands in a hole".

**Full text.** Corpus of 114,822 abstracts from one university, 2001 to 2023 (the three class counts given add to 113,580; the gap is unexplained). Documents are embedded (doc2vec, 300-d), reduced to 5 dimensions with UMAP, clustered into 692 topics; the point cloud is the 692 topic vectors, not documents. Mixup measures how much earlier a hole closes once a set of added documents is present; it needs "image persistence", which the authors ran in Ripserer.jl and which ripser.py does not provide. 100 random 10% samples of each class were compared by permutation test: mean total mixup 193.2 against 187.9, p < 0.0001, a 3% difference. The authors warn that holes might be low-density regions rather than true absences, and that the topic-level analogy is imperfect.

**Verdict: not supported by the paper.** It never scores a single added point; its holes live in a 5-D cloud of topics; its finding is a small difference between group totals; and ripser.py lacks the needed step. Its own limitation (holes may just be sparse regions) is exactly the confound for "nothing stored". The nearest supported design is group-level (do empty queries sit in holes on average), which is not a detector. Keep it last.

**Suggested test (only if Leads 1 and 5 fail).** Group-level: topic cloud of the stored facts; add the empty and the answerable queries as two sets; permutation test on total mixup.

### Lead 8. DISCERN: Preserve at Write, Resolve at Read for Persistent LLM-Agent Memory (arXiv 2611.15729)

Chirag Ahuja, Vladislav Tanov, Ramcharan Kakarla, Jonathan Taws. 2026 preprint. Read: https://www.arxiv.org/pdf/2611.15729.

**Lens finding.** Not topology, but the strongest evidence found that supersession and abstention are problems of resolution (deciding), not retrieval (finding): recall saturates at 0.93 to 0.98, and abstention F1 0.924 comes from a record of when each fact was true and when it was recorded (a "bi-temporal provenance graph") plus gated final actions.

**Full text.** Write side: every observation goes to an append-only log; a language model extracts entity, attribute and value facts into a graph; confusable names get a "similar name" link when 0.6 x word overlap (Jaccard) + 0.4 x embedding cosine passes a threshold, and are never merged; a changed value closes the old one with an expiry time instead of overwriting. Read side: an agent loop of up to 8 turns with read-only tools, then a decision rule: clarify if two or more candidates survive; abstain if none, or one with no active value; report an update if one with a chain of replacements; answer otherwise. An abstention must be earned by shown absence; an uncited answer gets one grounding retry, then abstains.
- On their synthetic benchmark (310 queries, 100 unanswerable) retention and currency are near-saturated for competent systems. The authors: "recall is essentially solved". Answer correctness 0.861 against 0.769 for the best baseline (HippoRAG2). Abstention precision 0.938, recall 0.910, F1 0.924 (best baseline 0.802).
- On LoCoMo (1,986 questions) answer correctness 0.663 against 0.638, abstention F1 0.820, slightly below one baseline (0.827).
- Ablation: tools off 0.329, 4 turns 0.784, 8 turns 0.887. The agent's backbone model mattered a lot: 0.887 with the strongest commercial model tested down to 0.610 with a 120B open model.
- Limits named: small counts, single-seed baselines, synthetic data.

**Verdict: supported with a change.** Its supersession signal is not a cosine: it is a match on the same entity and attribute, with the old value closed. Cosine enters only when pairing confusable names. So test "same subject" as a 0.6 word-overlap plus 0.4 cosine candidate score, then check same attribute, rather than cosine alone. Its abstention gain comes from a tool loop with earned abstention, not a score threshold. The 0.924 is the authors' claim on their own benchmark.

**Suggested test.** On hand-checked supersession candidates, check whether a simple rule (same subject, newer date, nearest older neighbor above a similarity cutoff) recovers them before any Mapper work.

### Lead 9. Knowledge Sheaves: A Sheaf-Theoretic Framework for Knowledge Graph Embedding (arXiv 2110.03789)

Thomas Gebhart, Jakob Hansen, Paul Schrater. AISTATS 2023, PMLR volume 206. Read: https://proceedings.mlr.press/v206/gebhart23a/gebhart23a.pdf and the ar5iv copy for Sections 1 to 4.

**Lens finding.** Knowledge-graph embeddings are approximate "global sections" of a knowledge sheaf (a structure that assigns a vector space to each entity and relation, with maps that say how they must agree); consistency constraints come from the schema. It gives a formal basis for a sheaf-style consistency energy between facts, but needs typed relations, which free-text facts lack.

**Full text.** Each relation has two linear "restriction maps"; the consistency energy is the sum over edges of the squared difference of the mapped head and tail vectors. Known models are special cases: identity maps give the "unstructured model", identity plus a translation gives TransE, and so on. Multi-hop queries use harmonic extension (fill unknown entities so the energy is lowest). Results (MRR on easy multi-hop queries, dimension 32): the extension method beats a naive one (NELL-995 two-hop 0.237 against 0.164), but the sheaf models trail the state of the art by a wide margin (FB15k-237 one-hop 0.207 against 0.390), which the authors accept.

**Verdict: not supported by the paper.** With identity maps the energy of a pair of unit vectors is 2 - 2 cosine, so comparing it with cosine compares cosine with itself. The paper's gains come from learned per-relation maps trained on many typed triples. Drop the test unless a typed relation (for example "replaces") is labeled on enough pairs to learn one pair of maps.

### Lead 10. Opinion Dynamics on Discourse Sheaves (arXiv 2005.12798)

Jakob Hansen, Robert Ghrist. 2020. Read: https://ar5iv.labs.arxiv.org/html/2005.12798 (Sections 1 to 5; the harmonic extension section was cut off). No venue on the copy.

**Lens finding.** Diffusion with a sheaf Laplacian, where the maps can model selective sharing and even lying; harmonic extension fills a missing value from its neighbors.

**Full text.** Theory with worked examples and no data: agents are graph nodes with private opinions, edges carry expressed opinions through linear maps (identity = honest, zero = silent, negative = lying), and the dynamics converge to a harmonic state.

**Verdict: not supported by the paper.** No experiments and no text. With identity maps on a k-NN graph, the harmonic extension of one held-out fact is the weighted mean of its neighbors (the notes' own derivation, not a quote), so the residual is "distance from the mean of the k nearest facts", a plain neighbor statistic next to DTM. If tested at all, test it under that name beside Lead 5.

**Suggested test (original).** Harmonic extension of a held-out fact's vector from its k-NN graph; residual size as a "this fact disagrees with its neighborhood" score, compared between supersession candidates and clean pairs.

## 2. Papers that explain observations

If, in a one-subject memory store, the top cosine of a query whose answer is missing is about as high as that of an answerable query, no threshold on it can separate the two. These papers bear on that case.

### The Price of Meaning: Why Every Semantic Memory System Forgets (arXiv 2603.27116)

Sambartha Ray Barman, Andrey Starenky, Sofia Bodnar, Nikhil Narasimhan, Ashwin Gopinath. 2026 preprint. Read: https://arxiv.org/pdf/2603.27116 (two fetches).

**Lens finding.** Proves that when the data has finite local intrinsic dimension, every retrieval neighborhood holds some "competitor mass", and that false recall of associative lures cannot be removed by tuning a threshold.

**Full text, checked claim by claim.**
- "Competitor mass" has no standalone definition. It appears in Theorem 2 as the measure of the retrieval cap around an anchor, and Theorem 2 bounds it between two constants times theta to the power of the local dimension, for small radius theta. No constants and no proof are given; it states the bound for every anchor while the supporting axiom holds only almost everywhere (for all points except a set of zero size).
- The lure result is called Theorem 6 in the Results and Theorem 4 in the Introduction. Its idea: if the score is a monotone function of one inner product with a fixed vector (Axiom A1), and a lure's feature vector is within delta of a convex mix of studied items' vectors (Axiom A5), then a lure scores at least the studied items' margin minus delta. If delta is zero, no threshold that accepts all studied items can reject the lure. The proof's last step needs the weight vector's norm to be at most 1, which the theorem does not state; with a general weight the qualitative result still holds.
- Experiment: 24 word lists (15 studied words plus 1 lure each), probe scored against the list's centroid (implied, not stated). A vector store with a common embedding model falsely accepted lures 58.3% of the time at the threshold where unrelated words were never accepted; a graph memory 20.8%; language models asked directly made no false alarms.
- Theorem 7 ("No-Escape") says a system must give up semantic similarity with thresholds, add an external symbolic verifier or an exact record of events, or let the effective dimension grow without bound. Systems with such a verifier or record fall outside the theorem. Hybrid BM25 plus dense search does not escape it; reranking, metadata filters and structured memory only move along the tradeoff. Abstention is not discussed.
- BM25 showed zero forgetting but agreed with cosine retrieval only 15.5% of the time. Making memories orthogonal removed interference but dropped accuracy to 0%.
- The authors call their 143 test pairs "a limited empirical base". The proof of Theorem 1 points to a supplement section that the supplement lacks; seeds for one benchmark are given as 3 in one place and 5 in another.

**Which detectors does the lure theorem cover?** The proof works only because the score is linear in the item's feature vector.
- **k-th nearest-neighbor distance: not covered.** It is an order statistic; which fact is k-th changes with the query. (Theorem 2 still warns, in spirit, that a k-NN score measures "is the query in a populated region", not "is its answer stored".)
- **DTM: not covered**, for the same reason (top-k selection). But the **kernel distance** and a full kernel density score **are covered**: the sum over the store is one inner product with the store's mean feature vector. If density is tested, prefer DTM.
- **Scores built from the whole top-200 similarity profile: not covered** when they sort or select (gaps, slopes, tail mass); covered only if they collapse to a fixed weighting of similarities to fixed facts.
- **Word overlap or BM25: not covered for the lures that matter.** BM25 is linear in word counts, but a paraphrase lure (the classic "sleep" for "bed, rest, tired") is not near a mix of accepted facts' word counts. A word-overlap check used as a verifier beside cosine search is the kind of escape Theorem 7 names.

**Verdict.** The lens page said the paper "directly predicts" a flat top-cosine result; that is too strong, because a top-1 cosine (a maximum over facts) is not linear in the query either. Read it as "consistent with": the mechanism (close semantic neighbors exist around any query, Theorem 2; lures accepted when unrelated items are rejected) fits.

### High-Dimensional Concentration and Retrieval Instability in Embedding Spaces (arXiv 2606.28330)

Ernesto Lopez Fune. 2026, arXiv v1, no venue. Read: https://www.arxiv.org/pdf/2606.28330.

**Lens finding.** On synthetic data, cosine contrast and score gaps collapse as dimension rises, consistent with near-identical top cosines for answerable and empty queries and with embedding-only search being weakest.

**Full text.** Deliberately synthetic: 500 samples from seven distributions at dimensions 2 to 10,000; relative contrast, top-1 minus top-2 gap, top-10 overlap under perturbation, hubness and a simulated retrieval proxy. Figures only: cosine spread falls about as one over the square root of the dimension, gaps shrink, hubness rises. Only ambient dimension is studied, not intrinsic dimension. It suggests gap signals to detect ambiguous queries but gives no threshold or abstention rule.

**Verdict: supported with a change.** The direction fits, but real text embeddings have structure and a low intrinsic dimension (The Price of Meaning reports about 158 by participation ratio and 10.6 by the Levina-Bickel estimate for a common embedding model), so an independent-coordinates argument at the full embedding dimension overstates the collapse. Use it as a caution, not an explanation.

### Does the Geometry of Word Embeddings Help Document Classification? A Case Study on Persistent Homology Based Representations (arXiv 1705.10900)

Paul Michel, Abhilasha Ravichander, Shruti Rijhwani. 2017. Read: https://ar5iv.labs.arxiv.org/html/1705.10900. No venue printed (the acknowledgments thank ACL reviewers).

**Lens finding.** PH document representations did worse than tf-idf for clustering and sentiment: evidence against topology beating simple baselines on text, and consistent with BM25 beating embeddings.

**Full text.** Each document becomes the cloud of its words' word2vec vectors; PH features are turned into a fixed-length vector. Sentence sentiment: PH alone 53.19%, averaged word vectors 77.13%, both 77.13%. IMDb: PH alone 53.16%, averaged vectors 82.94%, both 83.08%. Clustering: tf-idf beats PH (values only in a figure). The authors conclude that the intrinsic geometry of documents in word2vec space does not help classification and that persistence is very sensitive to document length.

**Verdict: supported with a change.** PH alone is near chance, but this is topology of words inside one document, not of documents around a query, and the comparison is with tf-idf, not k-NN. Weak, indirect evidence.

DISCERN (Lead 8) also belongs here: recall near-solved, resolution and abstention not; supersession is not a ranking gain. Leads 2 and 4 both say raw cosine is distorted by hubs, and Lead 4 shows register mismatch specifically, which fits long fact-sized texts and short query lines matching poorly.

## 3. New papers found in the full-text pass

### New 1. Is Fine-tuning Needed? Pre-trained Language Models Are Near Perfect for Out-of-Domain Detection

Rheeya Uppaal, Junjie Hu, Yixuan Li. ACL 2023, Volume 1, pages 12813-12832 (https://aclanthology.org/2023.acl-long.717). Read: https://aclanthology.org/2023.acl-long.717.pdf. Found from Lead 1, which it cites.

Method: a pretrained RoBERTa-base with no training on the in-distribution data; feature = the first token's embedding from the next-to-last layer; score a text by its k-NN distance on unit vectors (k = 1 was consistently best) or by Mahalanobis distance; threshold at 95% acceptance. Results (AUROC / FPR95): 20 Newsgroups against other datasets, 1.000 / 0.000 for both; IMDB against SST-2 (same task, other source) k-NN 0.967 / 0.210; a same-domain split (disjoint classes of one news source) k-NN 0.816 / 0.845, Mahalanobis 0.550 / 0.939, fine-tuned 0.877 / 0.467.

Why it matters: it is text, with a frozen encoder, and its k = 1 score is plain top-1 cosine. Its same-domain row is the closest published case to a one-project memory store. If top-1 cosine sits near chance in such a store, far below 0.816, the likely reading is that empty queries are not out-of-distribution at all: they are ordinary project queries about facts that happen to be missing.

Suggested test: first a cheap check of whether empty queries differ in distribution from answerable ones at all: k-NN distance (k = 1 and 5) of each labeled query to the other labeled queries (leave one out), and separately to a bank of known-answer queries embedded with the query prefix (a weaker match if those are longer texts). If that AUC is near 0.5, density and k-NN detectors against facts are unlikely to work either, and Leads 1, 5 and 6 drop in priority.

### New 2. Detecting out-of-distribution text using topological features of transformer-based language models (arXiv 2311.13102)

IJCAI 2024 AISafety workshop, as stated on the copy read. Read: https://ar5iv.labs.arxiv.org/html/2311.13102 (all but the last references). Found by a topic search.

Method: BERT-base; for each of the 144 attention heads, a graph on tokens; persistence in dimensions 0 to 3; summary features concatenated; OOD score = distance to the 5th nearest in-distribution sample or Mahalanobis; baseline = the same scores on the [CLS] embedding. Results (AUROC / FPR95, pretrained): far shift (IMDB) topology 0.940 / 0.090 against [CLS] 0.680 / 0.875; near shift (CNN/DailyMail) 0.572 / 0.890 against 0.875 / 0.591; same domain (business news) 0.527 / 0.929 against 0.580 / 0.921; fine-tuned Mahalanobis same domain 0.568 against 0.885. The authors say topology "failed to account for the actual lexical meaning of the text".

Use: needs attention maps, which a search-time memory store usually lacks, so no direct test. It supports the ordering: run plain k-NN and CSLS first, and drop the topology step (Lead 7) if they show nothing, since the same-domain comparison has topology at about chance.

### New 3. The Temporal-Semantic Graph: Topological Modeling of Narrative Evolution in Political Discourse (arXiv 2612.01877)

No venue printed. Read: https://arxiv.org/pdf/2612.01877. Found by a topic search (Mapper, time lens, sentence embeddings).

Method: optionally rewrite messages into explicit claims; embed with a 2048-d model; lens = timestamp; cover = 1,000 overlapping windows of about 4 days, sliding about 2 days; cluster within each window (HDBSCAN, minimum size 2); link clusters in consecutive windows that share a message; connected components are "episodes"; count forks and merges; hyperparameters from a 45-setting sweep; tda-mapper library v0.8.0. Results on 39,284 tweets from 120 US senators: 14,438 nodes, 5,015 components, about 80% of tweets kept; 9.7% of non-singleton components branch; topic purity 0.74, falling from 0.85 for small components to 0.53 for large ones. Baselines: hashtag graph 0.34; BERTopic split into time bins 0.89 (higher), but every component a chain with no forks or merges.

Use: this is one published construction for "Mapper with a time lens". Suggested test: build the same graph on dated facts (lens = fact date, overlap 0.5, minimum cluster size 2), then ask whether hand-labeled supersession pairs fall in one component with the newer fact downstream more often than random same-topic pairs, raced against a cheap write-time nearest-older-neighbor check. The paper has no supersession or drift-detection result, and a non-topological baseline beat it on purity.

### New 4. Word Translation Without Parallel Data (arXiv 1710.04087)

Conneau, Lample, Ranzato, Denoyer, Jegou. ICLR 2018 per the arXiv comments field (https://www.arxiv.org/abs/1710.04087). Read: https://ar5iv.labs.arxiv.org/html/1710.04087 (all but the end). The origin of CSLS, used by Leads 2 and 4.

Method: CSLS(x, y) = 2 cos(x, y) minus x's mean cosine to its K nearest targets minus y's mean cosine to its K nearest sources (Equations 5 and 6; the mirror term is stated in words). The authors found results essentially the same for K = 5, 10 and 50 and used K = 10. Precision@1 for word translation (supervised mapping): nearest neighbor about 74.9 to 77.4, CSLS about 81.1 to 82.9 across four language pairs.

Use: fixes the formula and shows K between 5 and 50 makes little difference, so a single K = 10 is enough.

### New 5. Local and Global Scaling Reduce Hubs in Space

Schnitzer, Flexer, Schedl, Widmer. Journal of Machine Learning Research 13 (2012) 2871-2902. Read: https://jmlr2020.csail.mit.edu/papers/volume13/schnitzer12a/schnitzer12a.pdf. Found from Lead 3, which applies its mutual proximity.

Method: hubness = skewness of k-occurrence at k = 5. Mutual proximity: the share of other points that are farther from both x and y than x and y are from each other (or a Gaussian version, or one estimated from 30 sampled points). Local scaling and NICDM rescale each distance by the two points' own neighborhood distances. Results over 30 public datasets (6 of them text): mean skewness falls from 2.5 to 0.29 with mutual proximity and 0.94 with NICDM; neighbor symmetry rises from 46% to about 70%; on high-hubness sets (skewness above 1.4) 1-NN accuracy gains about 1 to 8 points (one Twitter set +17.1), with no significant loss anywhere. It repeats the known argument that points near the data mean tend to be hubs.

Suggested test: only if Lead 3 finds high hubness (skewness above 1.4 at k = 5, or above 3 at k = 10): Gaussian mutual proximity between each query and its top fact, with each fact's distance distribution estimated from 30 sampled bank queries, as a third corrected score beside raw cosine and CSLS. No retrieval or abstention result in the paper.

## 4. Considered and set aside

From the lens pass:
- Estimating class separability of text embeddings with persistent homology (Gourgoulias et al., 2023, arXiv 2305.15016): monitors fine-tuning; not useful when the embedder is not trained.
- Topological Information Retrieval with Dilation-Invariant Bottleneck Comparative Measures (Cao, Vlontzos, Schmidtke, Kainz, Monod, 2021, arXiv 2104.01672): compares whole databases by PH; no per-query detection.
- A Novel Method of Extracting Topological Features from Word Embeddings (Gholizadeh, Seyeditabari, Zadrozny, 2020, arXiv 2003.13074) and Topological Data Analysis in Text Classification (Gholizadeh et al., 2020, arXiv 2003.13138): word-level features for classification; not a memory task.
- Summary and Distance between Sets of Texts based on TDA (Paluzo-Hidalgo, Gonzalez-Diaz, Gutierrez-Naranjo, 2019, arXiv 1912.09253): style distance between corpora; wrong granularity.
- Short-PHD (Wei, Mao, Fang, Chau, 2025, arXiv 2504.02873): PH dimension for spotting machine-written text; a different task, though it shows PH dimension can be a robust zero-shot score.
- Unveiling Intrinsic Dimension of Texts (Pedashenko et al., 2025, arXiv 2511.15210): intrinsic dimension varies by genre (about 8 to 10.5); a possible confound if local dimension is ever used as a detector on mixed text kinds. Kept as a caution.
- HalluZig (Samaga, Gonzalez Arroyo, Dey, 2026, arXiv 2601.01552), TOHA (Bazarova et al., 2025, arXiv 2504.10063), CodeTD (arXiv 2609.07779), a Forman-Ricci attention paper (arXiv 2609.21096): topology of attention maps inside a model; needs model internals at search time. HalluZig is the only zigzag-persistence application found; none on topic drift.
- A Comprehensive Review of the Mapper Algorithm (Madukpe, Ugoala, Zulkepli, 2025, arXiv 2504.09042): survey; no text memory result; a Mapper-on-text query returned nothing on arXiv.
- PAGR (Wang, Wu, 2026, arXiv 2609.06127): sheaf consistency with proof certificates over typed relations; purely theoretical.
- Adversarial Hubness Detector (arXiv 2602.22427) and Admission-Time Hubness Control (Pathak, Sharma, 2026, arXiv 2606.19692): hub detection against poisoning. The method (score new documents against sentinel queries at insert time) could be reused later for write-time novelty, but a private memory store is not adversarial.
- Bochner-Weitzenbock decomposition for sheaf Laplacians (arXiv 2610.28455), sheaf multi-agent frameworks (arXiv 2606.01663, 2606.00714), causal abstraction sheaves (arXiv 2509.25236, 2602.02623): theory far from the data.
- All-but-the-Top (Mu, Bhat, Viswanath, 2017, arXiv 1702.01417): removing the mean and top directions improves static word vectors; an older study (Sajjad et al., 2021, arXiv 2104.07456) questions such post-processing for contextual embeddings. Cheap to try inside Lead 2's test, but not a lead by itself.
- Persistent topological Laplacians survey (arXiv 2312.07563), a stable multi-scale kernel (arXiv 1412.6821), non-isotropic PH (arXiv 2310.16437), DP-TDA (arXiv 2305.03609): general tooling, nothing specific to text memory.

Full-text re-check of six set-aside papers (abstracts now read in full; every set-aside reason holds):
- 2003.13074 (https://www.arxiv.org/abs/2003.13074): PH on a document's word-embedding dimensions for long-document classification; claims it may beat conventional features; no numbers in the abstract.
- 2003.13138 (https://www.arxiv.org/abs/2003.13138): adding topological features to ensembles improves classification by up to 5%; topological features alone probably not enough. Agrees with the headline.
- 1912.09253 (https://www.arxiv.org/abs/1912.09253): TDA distance between sets of poems by three Spanish Golden Age poets; no numbers.
- 2504.02873 (https://www.arxiv.org/abs/2504.02873): Short-PHD; no numbers or embedding model in the abstract.
- 2504.10063 (https://www.arxiv.org/abs/2504.10063): TOHA, needs attention matrices; the arXiv page now notes acceptance to ACL 2026.
- 2504.09042 (https://www.arxiv.org/abs/2504.09042): the Mapper review (31 pages) does not mention text, embeddings or time-varying data.

Set aside in the full-text pass:
- A mirror with abstract only (https://arxiv.deeppaper.ai/papers/2605.26575v1), used before Lead 2's full text opened; other listing sites seen in search, not opened.
- Lead 4's code repository (https://github.com/fpachet/register-hubness-code): README read, no formula or k; the experiments folder was refused by robots rules.
- The temporal-mapper library page (https://pypi.org/project/temporal-mapper/1.0.2/; showed a bot check in the later source check): cites no paper, so recorded under Unverified rather than as a paper.
- Not opened (the cap of five new papers was reached, or off the lens), so these remain **open leads**: "How to Overcome Curse-of-Dimensionality for Out-of-Distribution Detection?" (arXiv 2312.14452, k-NN distance in high dimensions, image data as far as the title shows; the strongest candidate for a next paper); "Far Away in the Deep Space: Dense Nearest-Neighbor-Based Out-of-Distribution Detection" (arXiv 2211.06660); "Out-of-Distribution Detection through Soft Clustering" (arXiv 2407.13141); "Topology of Out-of-Distribution Examples in Deep Neural Networks" (arXiv 2501.12522); "Unveiling Topological Structures from Language" (arXiv 2411.10298); "Improving Mapper's Robustness by Varying Resolution According to Lens-Space Density" (arXiv 2410.03862); "Comment-level Topic Drift Analysis in the Reddit Corpus" (arXiv 2608.19133); "Discovering topic structures of a temporally evolving document corpus" (arXiv 1512.08008); a survey of anomaly, novelty, open-set and OOD detection (arXiv 2110.14051); Feldbauer and Flexer's comparison of hubness reduction (Knowledge and Information Systems, DOI 10.1007/s10115-018-1205-y); Radovanovic et al. 2010, "Hubs in space" (cited by Lead 3 and New 5, not opened, so the "hubs sit near the data mean" claim is second-hand here).

## 5. Unverified items: what the full text settled

1. **Venues for 2204.06507 (ICML 2022) and 1412.7197 (JMLR): confirmed.** The first is in PMLR volume 162 (found by search, PDF read); the second is JMLR 18 (2018), submitted 9/15, published 4/18, as printed on the PDF.
2. **"No paper shows Mapper or temporal Mapper on sentence embeddings for drift or supersession": corrected.** One paper (New 3) builds a time-lens Mapper graph on sentence embeddings of tweets, and a Python library, temporal-mapper 1.0.2 (17 Jan 2026, https://pypi.org/project/temporal-mapper/1.0.2/; showed a bot check in the later source check), does the same on SBERT embeddings of about 500,000 arXiv titles and abstracts, citing no paper. Neither tests supersession or drift detection against a baseline, and in the paper a plain BERTopic baseline had higher purity (0.89 against 0.74).
3. **"No paper compares PH with plain k-NN on text retrieval or abstention": corrected in part.** New 2 compares PH features with the plain embedding, both scored by k-NN, for OOD text: topology wins far shifts and loses near and same-domain shifts. No paper was found for retrieval or abstention specifically. 1705.10900 compares PH with tf-idf and averaged vectors, not k-NN.
4. **Six abstracts read only to 600 characters: resolved**; see Section 4.
5. **Whether a given embedding model shows strong hubness on a given store: still unverified** (it needs a measurement). Outside evidence now exists: Lead 4 reports N_10 skewness of 1.57 to 2.52 for nomic-embed-text-v1.5 with its prefixes on four public collections, below the skew-above-3 level where Lead 3 found reduction usually helped. That carries over only if the same model version is used.
6. **The 2026 preprints carry only their authors' claims: confirmed** for 2605.26575, 2612.20045, 2603.27116 and 2611.15729 (no venue printed; the same for 2610.24170 and 2606.28330). Inconsistencies found while reading: 2603.27116 (see Section 2); 2612.20045's text interval does not match its Table 5; 2610.24170 states a constant in a remark that does not follow from its own proposition; 2510.14327's class counts do not add up.

## 6. Still unverified

- The Price of Meaning: no proof of Theorem 2 in the text read; constants not given; the supplement section cited for Theorem 1 was not in the supplied material.
- 2311.18364: the exact mutual proximity and z-score formulas are in unread appendices; New 5 gives Schnitzer et al.'s definitions, which Lead 3 says it follows.
- 2005.12798: the harmonic extension formula is in the part not opened; Lead 10's "mean of the neighbors" statement is a derivation, not a quote.
- 2204.06507: two rows of its ImageNet table came out garbled; its "18.01%" improvement claim could not be reproduced from the table.
- Venues not printed on the copies read: 2311.18364, 1705.10900, 2005.12798 (no verdict depends on them). 1710.04087 is ICLR 2018 per its arXiv comments field only.
- The last 3,800 to 23,600 characters (appendices or references) of 2311.18364, 1412.7197, 2610.24170, 1710.04087 and 2311.13102 were not read.
- No paper tests any k-NN, density, hub or topological score as a detector of "nothing relevant stored" in a retrieval store.

## 7. Follow-up reading questions from the lens pass, and their answers

The lens pass listed three reading jobs. The full-text pass answered all three:
1. *Read The Price of Meaning in full: what is competitor mass, what is the lure condition, and does a density or DTM detector fall inside the proof's class?* Answered in Section 2: DTM and k-NN do not; a full kernel density does.
2. *Write the mixup-barcode algorithm step by step with ripser.py for a query-local cloud of 200 neighbors plus one query, with its cost.* Answered in Lead 7: the method needs image persistence, which ripser.py lacks, and the paper never scores a single point.
3. *Give the exact CSLS formula, the k used, and the query-centered hub statistic from 2605.26575 and 2612.20045.* Answered in Leads 2 and 4 and New 4: k = 10 everywhere; the hub statistic is a correlation, not a named score.
