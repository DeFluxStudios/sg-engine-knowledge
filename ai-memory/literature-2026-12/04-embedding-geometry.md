# AI memory literature review, part 4: embedding geometry and background removal

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

Part of a four-lens review of research that could help a retrieval-based AI memory system (a store of short, dated text facts that an assistant searches before it answers). See [README.md](README.md) for how the review was run. This page asks why raw similarity scores in such a store can carry so little signal, and what cheap corrections exist: anisotropy, removing a common component, hubness, local intrinsic dimension, query-local score normalization, spectral methods and cosine in a narrow, one-topic store. Every test below is meant as a signal beside search, not a change to how results are ranked. Nothing on this page was tested on real data; every "test idea" is a proposal.

**Words used below.**
- **Embedding**: a list of numbers (often several hundred) standing for a text's meaning. **Cosine**: similarity of two embeddings by angle (1 means the same direction).
- **Anisotropy**: all embeddings point into a narrow cone, so every cosine is high. **Isotropy** is the opposite: directions are used evenly.
- **Hub**: an item that shows up in the nearest-neighbor lists of very many other items. **k-occurrence N_k(x)**: how many items list x among their k nearest neighbors. **k-skewness**: the skewness of those counts; high means a few strong hubs.
- **Reference bank**: a set of sample queries or items used to estimate how "popular" each stored item is, so its score can be corrected.
- **Whitening**: a transform that makes every direction of the embeddings equally spread and uncorrelated.
- **Intrinsic dimension**: how many directions the data really uses, often far fewer than its stored length.
- **AUC / AUROC**: the chance that a random true case scores above a random false case (0.5 means no signal).
- **"Nothing stored" detector**: a signal that says the store holds nothing useful for this query, so the assistant should not pretend it does.
- **Task prefix**: a short label such as `search_query:` that some embedding models expect in front of the text, telling them what the text is for.
- **PCA** (principal component analysis): finds the directions along which the data varies most, so the data can be described with fewer numbers.
- **Recall@1**: the share of queries whose correct item is ranked first.
- **Kurtosis**: how heavy the tails of a set of numbers are; here, high kurtosis of the k-occurrence counts means a few extreme hubs.
- **STS** (semantic textual similarity): a benchmark task that asks how close two sentences are in meaning, scored against human ratings.
- **BLEU**: a standard machine-translation score of how many word sequences a translation shares with reference translations (higher is better).
- **NMI** (normalized mutual information): a 0-to-1 score of how well a clustering matches known groups.
- **Kolmogorov-Smirnov test**: a test of whether two sets of numbers likely come from the same distribution, based on the largest gap between their running totals (cumulative distributions).
- **Softmax**: a function that turns a list of scores into positive shares that add up to 1, giving the larger scores much larger shares.
- **UMAP**: a method that squeezes points from many dimensions into a few while trying to keep near neighbors near each other.

## How this lens was searched and checked

- **Lens pass (abstracts only).** One bounded search of the ACL Anthology (paced) and PMLR proceedings. OpenReview returned a browser check, so nothing was read there; the CVF site returned an error. It produced 8 leads, a list of explanations, a set-aside list and 12 unverified bullets.
- **Full-text pass.** Every paper was fetched through an automated reading step, so formulas and numbers were extracted automatically (only some were checked again at the source; see [README.md](README.md)) and are as the step extracted them, with the table or figure it named; where it flagged a garbled table or a conflict, that is said. Requests went at most one per second per site. Result: 8 of 8 leads read in full; all 12 unverified bullets resolved as 14 entries (9 confirmed, 2 corrected, 2 confirmed from the abstract only, 1 still unverified); 5 new papers (4 read in full, 1 for methods only). Two arXiv papers could not be opened in full (arXiv 2612.20045 and 2605.26575) because the reading tool's own cap on arxiv.org refused every attempt; their abstracts were read. The lens 1 reading did open both in full, and its findings are summarized below.
- **Later source check.** Every arXiv id and non-arXiv link in the review was checked again (see [README.md](README.md)). The deep checks there confirmed, at the source, the hub-corrected cosine formula for arXiv 2605.26575, the query-centered hub finding of arXiv 2612.20045, and Li et al. 2024's per-query detectors.

## The specific question: hub-corrected cosine (CSLS) and query-centered hubs

CSLS (cross-domain similarity local scaling) lowers the score of items that are close to everything, so a true match stands out from a hub.

- **Original CSLS, Conneau et al. 2018** ("Word Translation Without Parallel Data", ICLR 2018; read in full at https://arxiv.org/pdf/1710.04087), Section 2.3, Equation 6: CSLS(x, y) = 2 cos(x, y) - r(x) - r(y), where r(x) is the mean cosine of x to its K nearest neighbors on the other side, and r(y) the mirror term. K = 10; results were "essentially the same" for K = 5, 10 and 50. (The tool noted that Sections 3.4 and 4.1 point to Section 2.2 for CSLS, but the definition is in 2.3.)
- **CSLS as written for retrieval in QB-Norm** (Bogolin et al. 2022, read in full; see the unverified items): the score of item j for query q is 2 times their similarity, minus the mean of the query's top-K item similarities, minus the mean of item j's top-K similarities to a query bank. K was not in the extracted text. Note: the query-side term is the same for every item of one query, so it does not change a ranking, but it does change the score, which matters for a "nothing stored" detector.
- **arXiv 2605.26575**, "Hubness, Not Anisotropy, Drives Cross-Lingual Retrieval Asymmetry in Multilingual Embedding Models" (Sakhawat, Sadab, Shahriar; submitted 26 May 2026). This lens could read only the abstract (via https://arxiv.deeppaper.ai/papers/2605.26575v1 and https://chatpaper.com/chatpaper/paper/286769). The abstract says CSLS is used as the hub-aware correction; hub mass has a 49.5% dominance share in a joint regression on reciprocity (1.68 times the next predictor); partial R-squared 0.302 for hub mass versus 0.003 for anisotropy; CSLS closes 63.5% of the worst-to-best reciprocity gap; its mean effect is 130 times that of a targeted hub-vector removal; and the authors conclude that hubness is a fault of the similarity measure rather than of particular hub vectors. Setup: five embedding models (the abstract calls all five commercial; the full text names one, qwen3-embedding-8b, which has open weights), four languages, 6,518 parallel idioms and proverbs. **From the lens 1 full reading (confirmed at the source):** Equation 3 is CSLS(x, y) = 2 cos(x, y) minus the mean cosine of x to its k nearest neighbors minus the mean cosine of y to its k nearest neighbors, with k = 10, swept over 1, 5, 10, 20, 50 and 100; k = 1 gives the largest gain and k = 10 keeps about 80% of it.
- **arXiv 2612.20045**, "Casual Queries, Formal Documents: Register Mismatch and Query-Centred Hubs in Dense Retrieval" (Pachet; submitted 12 December 2026). This lens read the abstract at https://arxiv.org/abs/2612.20045 : hubs lie closest to the center of the queries, not of the corpus as the usual explanation of hubness predicts, in all 44 collection-model pairs; casual queries against formal documents lower nDCG@10 (a ranking-quality score) in 40 of 44 pairs and pile results onto a few hub documents in 36, while the reverse mismatch does neither; and reducing hubness removes the hubs but leaves the loss in ranking quality, whereas rewriting the query into the style of the documents removes both. Collections: SciFact, NFCorpus, FiQA, LoTTE, rewritten into two registers with content fixed; eleven embedding models. **From the lens 1 full reading (confirmed at the source):** the paper has no CSLS equation; it lowers each document's similarity by the mean of its 10 highest similarities to a held-out bank of reference queries. "Query-centered hub" is not a named statistic: it is the Spearman correlation of each document's N_10 with its closeness to the query centroid, against the same for the document centroid (median 0.40 versus 0.21; the query centroid wins in 44 of 44 pairs).
- **A version that can be coded now (the review's own construction, not the paper's).** The usual explanation the abstract argues against is Radovanovic et al. 2010 (new paper 1), which measures hub position as the Spearman correlation between N_k(x) and the distance from x to the data center (k = 10). A query-side version: (1) compute each fact's N_10 over the top-10 lists of a set of past queries; (2) compute the mean vector of the queries and of the facts; (3) report the Spearman correlation of N_10 with cosine distance to each center. If the query-center correlation is the stronger (more negative) one, the store shows the paper's pattern.

## Leads

Each lead gives the lens note (from the abstract), the test idea, and then what the full-text pass confirmed, changed or dropped.

### 1. All Bark and No Bite: Rogue Dimensions in Transformer Language Models Obscure Representational Quality

William Timkey, Marten van Schijndel, 2021, EMNLP. https://aclanthology.org/2021.emnlp-main.372/

**Lens note.** A few dimensions (often one to three) dominate cosine and Euclidean similarity in transformer representations, and they do not match the dimensions that matter to the model's behavior. Simple standardization (z-scoring each dimension) removes their pull.

**Test idea.** Measure each dimension's share over the stored vectors; z-score the dimensions over the store, recompute the top-1 cosine for a graded query set, and check whether a "nothing stored" AUC moves.

**Full-text pass.** Read at https://aclanthology.org/2021.emnlp-main.372.pdf.
- Method: sample 85k tokens of English Wikipedia in 128-token sequences; sample 500k random token pairs; each dimension's contribution to cosine is u_i v_i / (|u| |v|), averaged over pairs, and the contributions add up to the mean cosine (the anisotropy estimate); rank dimensions by their share; remove the top 1, 3 or 5 and compare cosines with and without them (Table 2). Post-processing tested (Section 5.1): per-dimension standardization (subtract the corpus mean, divide by the corpus spread), "all-but-the-top" (subtract the mean, remove the top 7 principal components), rank transform, mean subtraction alone. Evaluated on word-similarity sets (RG65, WS353, SimLex999, SimVerb3500).
- Numbers: Table 1, share of mean cosine from the top dimension: GPT-2 layer 12 0.763; BERT layer 11 0.884; RoBERTa layer 12 0.663; XLNet layer 11 0.996; Word2Vec 0.031; GloVe 0.105. Table 2, agreement (r-squared) after removing the top dimension: BERT 0.046, XLNet 0.028, RoBERTa 0.566, GPT-2 0.819 (0.232 after the top 3). Section 5.3 and Figure 3: standardization was the most successful method in all layers except early BERT layers.
- Scope: token and word level only; no sentence encoders, contrastive models or retrieval.
- Verdict: **supported with a change.** Measure each dimension's contribution to the mean cosine over random fact pairs, not its variance share; that is the paper's statistic. Fit the mean and spread on the stored facts and apply the same z-scoring to query vectors. Expect a weaker effect: the paper tests raw language-model tokens, and SimCSE (unverified item 11) shows contrastive training flattens the spectrum. Zero-mean alone did not hurt a fine-tuned sentence model in Rajaee and Pilehvar (84.41 to 84.94), so z-scoring is a safe arm.

### 2. Hubness Reduction Improves Sentence-BERT Semantic Spaces

Beatrix Miranda Ginn Nielsen, Lars Kai Hansen, 2024, NLDL (PMLR vol. 233, pp. 181-204). https://proceedings.mlr.press/v233/nielsen24a.html

**Lens note.** Sentence-BERT spaces can show strong hubness. Hubness reduction (f-norm plus mutual proximity worked best) cut hubness by about 75% and nearest-neighbor classifier error by about 9% on one model.

**Test idea.** Compute k-occurrence skewness (k = 10) of the store and list the top hub facts; if skew is high, check whether hubs are the top hit for many queries, which would explain a flat top cosine.

**Full-text pass.** Read at https://proceedings.mlr.press/v233/nielsen24a/nielsen24a.pdf (first 100,000 of 117,434 characters; the rest is appendix).
- Method: (1) N_k with k = 10 and Euclidean distance; k-skewness after Radovanovic et al.; the "robin hood" score H_k = sum over x of |N_k(x) - k| / (2k(m - 1)) (Equation 1), between 0 and 1, computed with the scikit-hubness library. (2) f-norm (Algorithm 1): per dimension, draw m samples from a standard normal, sort both, replace each value by the normal sample of the same rank, then rescale each vector to length 1; test vectors are transformed together with the training set. (3) Mutual proximity, Gaussian form: turn a distance into the probability that each point is a near neighbor of the other, from a normal fit to each point's distances to about 30 sampled points. (4) Best: f-norm then mutual proximity. (5) Evaluated by nearest-neighbor classification error.
- Numbers: Table I.1: the abstract's 75% and 9% are multi-qa-distilbert-cos-v1 on 20 Newsgroups, k-skewness 7.58 to 1.89, error 0.318 to 0.289. Table 1 (f-norm plus mutual proximity): all-MiniLM-L12-v2 11.45 to 1.88, all-mpnet-base-v2 11.53 to 1.98, all-distilroberta-v1 6.61 to 2.05. Section 4 and Figure 1: the combination reduced error in all cases where base k-skewness exceeded 3, which the authors call "a useful rule of thumb". Gains were small on Yahoo Answers, which the models were trained on.
- Scope: 20 Newsgroups, AG News, Yahoo Answers; four pretrained Sentence-BERT models and 540 of the authors' own. **No retrieval experiment.** The authors note that f-norm may also remove rogue dimensions, and that k-skewness can rise after mutual proximity because of a few empty-text hubs.
- Verdict: **supported with a change.** Keep k = 10 and k-skewness, add the robin hood score, and use the paper's threshold (k-skewness above 3) to decide whether any hub correction is worth running. Compute N_10 twice: among the facts (as in the paper) and over past queries' top-10 lists (query side, after arXiv 2612.20045). The step "are hubs the top hit for many queries" is the review's own; the paper has no retrieval or query check.

### 3. Nearest Neighbor Normalization Improves Multimodal Retrieval

Neil Chowdhury, Franklin Wang, Sumedh Shenoy, Douwe Kiela, Sarah Schwettmann, Tristan Thrush, 2024, EMNLP. https://aclanthology.org/2024.emnlp-main.1257/

**Lens note.** A training-free correction subtracts a per-document bias computed from its k nearest neighbors in a reference query bank. It improved every contrastive model tested on MS-COCO and Flickr30k. The abstract gives no numbers.

**Test idea.** Use past queries as the reference bank; bias-correct the top-1 cosine for a graded query set and recompute a "nothing stored" AUC. Signal only; ranking untouched.

**Full-text pass.** Read at https://aclanthology.org/2024.emnlp-main.1257.pdf.
- Method: base score s(q, r) = q . r (cosine for unit vectors); for each candidate r, take the k reference queries with the highest s(q_j, r); bias b(r) = alpha times their mean score; corrected score = s(q, r) - b(r), with b(r) computed once offline. Sweep alpha over 0.25 to 1.5 and k over 1 to 512, choosing by Recall@1 on a held-out training split. Reference bank: 20% of training data. Vector-index trick: store the item with b appended and query with -1 appended, so a normal inner-product search returns the corrected score (55x to 161x faster than exhaustive search, at most 0.2% accuracy loss, Table A5).
- Numbers: Table 1 (image retrieval Recall@1): CLIP on COCO 30.43 to 37.53 (DBNorm 37.82); BEiT-3 Large on COCO 49.34 to 52.25; CLIP on Flickr30k 58.82 to 64.60 (DBNorm 65.26). Table 2 (text retrieval): BEiT-3 on COCO 61.12 to 69.12. A few cells drop slightly. With an out-of-distribution bank (COCO bank for Flickr30k), CLIP still rises 58.82 to 63.70; such settings pick smaller alpha (0.25 to 0.5) and k (8 to 16), in-distribution ones alpha = 0.75. A bank cut to 10% loses little (37.74 to 37.43). Hubness (kurtosis) for CLIP on COCO falls 59.8 to 9.5 (Table 3).
- Scope: MS-COCO, Flickr30k; CLIP, BLIP, ALBEF, SigLIP, BEiT-3. No text-to-text retrieval, no abstention; CSLS not mentioned. The paper says QB-Norm equals DBNorm with one of its two weights set to 0.
- Verdict: **supported with a change.** The paper supports the correction for ranking accuracy only; using the corrected top-1 as a "nothing stored" signal is an extrapolation. With a small graded set, do not tune alpha and k on it; fix them in advance from the paper's out-of-distribution choices (alpha 0.5, k 16) and report one or two other settings as sensitivity, with leave-one-out if any choice is made from data.

### 4. Balance Act: Mitigating Hubness in Cross-Modal Retrieval with Query and Gallery Banks

Yimu Wang, Xiangru Jian, Bo Xue, 2023, EMNLP. https://aclanthology.org/2023.emnlp-main.652/

**Lens note.** Hubs are highly similar to both queries and stored items, so normalizing against both banks (DBNorm, dual inverted softmax) beats a query bank alone.

**Test idea.** As lead 3, but with a dual bank (past queries plus stored facts); compare the AUCs.

**Full-text pass.** Read at https://aclanthology.org/2023.emnlp-main.652.pdf (first 100,000 of 109,247 characters; Appendix B.6, which compares CSLS, was not reached).
- Method: build a query bank Q and a gallery bank G. DualIS (Equation 1): two softmax-normalized scores, one against the gallery bank and one against the query bank, each with its own sharpness weight; the final score is their product. DualDIS (Equation 2): normalize a side only when the query's top-1 item is among the items that some bank point retrieves as its top-1; otherwise keep the raw similarity. Hubness: k-skewness with k = 10 (Equation 3). The sharpness values were not in the extracted text; Figure 8 reports low sensitivity to them.
- Numbers: Table 4 (Recall@1, baseline / IS / DIS / DualIS / DualDIS): MSCOCO CLIP 30.31 / 35.15 / 35.16 / 37.93 / 37.92; Flickr30k CLIP 58.98 / 57.78 / 59.02 / 58.02 / 59.02 (DualIS below baseline). Table 1, MSR-VTT 12.62 / 13.31 / 13.31 / 14.88 / 14.88. Table 6, skewness on MSR-VTT 1.38 to 0.37 with DualIS.
- Scope: text-video, text-image and text-audio sets. The authors say the gain over a single bank is not significant on some benchmarks, that skewness is not tightly tied to retrieval quality, and that a bank that fails to represent the space can make the corrections worse than raw similarity.
- Verdict: **supported with a change.** Same caveat as lead 3 (accuracy only, not abstention). Use the gated DualDIS rather than plain DualIS, because the ungated form fell below baseline on Flickr30k and QB-Norm shows ungated methods fall below baseline with a poor bank. Run it only after lead 3, as a second arm.

### 5. Do You Know What You Are Talking About? Characterizing Query-Knowledge Relevance For Reliable Retrieval Augmented Generation

Zhuohang Li, Jiaxin Zhang, Chao Yan, Kamalika Das, Sricharan Kumar, Murat Kantarcioglu, Bradley A. Malin, 2024, EMNLP. https://aclanthology.org/2024.emnlp-main.353/

**Lens note.** It flags out-of-knowledge queries with goodness-of-fit tests on query-to-retrieved similarity, judged against the distribution seen for in-knowledge queries, and also tests batches of queries for distribution shift. This is the closest published form of query-local score normalization: the test uses a distribution, not one top-1 number.

**Test idea.** Build the reference from the top-k similarity profiles of known answerable queries (the sorted top 200 cosines, not just top-1); score each graded query by a Kolmogorov-Smirnov or likelihood test against it; report the AUC beside the top-1 cosine.

**Full-text pass.** Read at https://aclanthology.org/2024.emnlp-main.353.pdf.
- Method: (1) embed corpus chunks and queries with one encoder; retrieve the top k = 32 by inner product. (2) A per-query statistic, higher meaning more likely out of knowledge: minus the top score; minus the k-th largest similarity; minus the mean of the top k; entropy of a softmax over the top k; "Energy", minus the log of the summed exponentials of the top-k scores (temperature 1); and two tests (Fisher, Simes) that combine per-neighbor p-values. (3) Compute the statistic on a set of in-knowledge queries and form its empirical distribution. (4) p-value = share of in-knowledge queries scoring at least as high (with a +1 correction); flag "out of knowledge" when p is at most 0.05. (5) If real in-knowledge queries are missing, generate them with GPT-3.5 (this loses the error bound). (6) Kolmogorov-Smirnov is used only to test a batch against the reference, **not per query**.
- Numbers: Table 1 (AUROC, k = 32, 300 in and 300 out, 10 runs): Textbooks corpus, Energy best: BioASQ 0.9740, MedMCQA 0.9490, MMLU-US 0.8595, TruthfulQA 0.9999. PubMed corpus, top score best: MedMCQA 0.8292, MMLU-US 0.7440, BioASQ 0.6567. Table 3: GPT-3.5 and GPT-4 relevance judgments score 0.1623 and 0.2088 on PubMedQA, against 0.9566 for Energy. Table 5: 100, 300 or 500 reference queries give nearly the same AUROC. Figure 4: entropy rises from 0.8511 to 0.9451 as k goes from 8 to 64, while the k-th similarity falls from 0.9543 to 0.9245. Figure 5 (batch test, 50 and 50 queries): batches with 30% CommonsenseQA are always rejected; MMLU-US needs at least 60%.
- Scope: medical textbooks and PubMed; eight question sets; encoders BM25, BGE base v1.5, Contriever (default), MedCPT, Nomic and Jina. "Out of knowledge" here means questions from other datasets, often another domain; near-domain sets are the hard cases.
- Verdict: **supported with a change.** Replace "a Kolmogorov-Smirnov or likelihood test of the top-200 profile per query" with the paper's per-query statistics on the top 32 (Energy, k-th similarity at k = 32, mean of the top k, top score) scored as p-values against an in-knowledge reference; Kolmogorov-Smirnov is for batches only. Questions about the same project as the stored facts are the paper's hard near-domain case, which fits a failing top-1 score. About 100 real in-knowledge queries suffice for the reference. If the stored reference queries were written at write time in another style from the real queries, also try a leave-one-out reference built from the answerable real queries, and report both.

### 6. Length is a Curse and a Blessing for Document-level Semantics

Chenghao Xiao, Yizhi Li, G Hudson, Chenghua Lin, Noura Al Moubayed, 2023, EMNLP. https://aclanthology.org/2023.emnlp-main.86/

**Lens note.** Contrastive encoders shift meaning with text length: longer texts raise similarity within a document, and isotropy holds only over the lengths seen in training.

**Test idea.** Regress the top-1 cosine on query length and fact length; if length explains much of it, remove that part and recompute the AUC.

**Full-text pass.** Read at https://aclanthology.org/2023.emnlp-main.86.pdf.
- Method: a "length attack" copies a sentence m times and joins the copies; similarity within a document is the mean cosine between each token vector and the averaged document vector, minus the model's anisotropy estimate; compare before and after the attack for a contrastively fine-tuned MiniLM and the plain model. Proposed fix, LA(SER)^3: train with a lengthened copy of the sentence as its own positive example (1 epoch, learning rate 3e-5, temperature 0.05, max length 256, batch 64).
- Numbers: Figure 1: "what is NLP?" against "what is computer vision?" rises from cosine 0.06 to 0.42 after the attack (fine-tuned model). Figures 3 and 4: after the attack the contrastive model's within-document similarity rises and its space becomes more anisotropic; the plain model moves the other way. Table 1: BEIR-14 average nDCG@10, SimCSE 0.2197 against LA(SER)^3 0.2594; largest gains on long-document sets (SciFact 0.2492 to 0.4317).
- Scope: trained on Wikipedia and MS MARCO, tested on BEIR-14; BERT-base, MiniLM, mpnet. It does not measure short-query against long-document cosine directly.
- Verdict: **supported with a change.** The paper shows the effect by repeating text, not by regression on natural length. Add its direct probe: embed each query repeated 1, 2 and 4 times and measure how much the top-1 cosine moves; if it moves, remove the length effect before the AUC. The regression on length stays as the review's own analysis.

### 7. Exploring Anisotropy and Outliers in Multilingual Language Models for Cross-Lingual Semantic Sentence Similarity

Katharina Hämmerl, Alina Fastowski, Jindřich Libovický, Alexander Fraser, 2023, Findings of ACL. https://aclanthology.org/2023.findings-acl.439/

**Lens note.** Compares removing outlier dimensions, cluster-based isotropy enhancement and ZCA whitening on a frozen model, without fine-tuning.

**Test idea.** On known replacement pairs, compare the margin between the true older fact's cosine and the next-best fact, before and after each of the three transforms.

**Full-text pass.** Read at https://aclanthology.org/2023.findings-acl.439.pdf.
- Method: anisotropy = mean cosine over random sentence pairs (Equation 1); per-dimension contribution as in lead 1 (Equation 2). Outlier dimensions: dimensions of the mean sentence vector beyond 3 standard deviations (5 as a stricter mark), zeroed one at a time and together. Cluster-based isotropy enhancement (CBIE): cluster the vectors (the number of clusters depends on sample size, no formula given), center each cluster, run PCA per cluster and zero the top 12 components. ZCA whitening fitted on the embedded evaluation data itself.
- Numbers: Table 4 (XLM-R, Tatoeba accuracy / BUCC F1): 50.35 / 59.1 raw; 60.09 / 64.4 with 18 outlier dimensions zeroed. Table 5: multilingual S-BERT anisotropy 0.35; Tatoeba 85.17 raw, 86.36 with CBIE, 87.35 with whitening; STS ar-en 0.772 raw, 0.722 with CBIE, 0.745 with whitening (S-BERT does better without the transforms on similarity scoring). XLM-R Tatoeba 50.35 to 70.03 with whitening.
- Scope: Tatoeba, BUCC 2018, multilingual STS 2017; XLM-R, mBERT, multilingual S-BERT. The transforms are post hoc and must be fitted on some embedded data.
- Verdict: **supported with a change.** For the one fine-tuned sentence model, whitening and CBIE moved retrieval accuracy up slightly and similarity scores down, so expect small, mixed effects on a contrastively trained encoder. Fit each transform on the whole store (not on the pairs being tested), use the 3-sigma outlier rule and 12 components for CBIE, and report the margin change as the paper's split predicts: possibly better ranking margin, worse raw cosine values. Lowest priority of the eight.

### 8. Redundancy, Isotropy, and Intrinsic Dimensionality of Prompt-based Text Embeddings

Hayato Tsukagoshi, Ryohei Sasano, 2025, Findings of ACL. https://aclanthology.org/2025.findings-acl.1330/

**Lens note.** Prompt-based embeddings are highly redundant: keeping the first 25% of dimensions loses little. Retrieval-prompt embeddings have higher intrinsic dimension and are more isotropic than classification or clustering ones.

**Test idea.** For a model that uses task prefixes, embed queries with `search_query:` and facts with `search_document:` (rather than embedding both as documents), then recompute the "nothing stored" AUC. The cheapest test on the page.

**Full-text pass.** Read at https://aclanthology.org/2025.findings-acl.1330.pdf.
- Method: keep the first d output dimensions and sweep d = 2, 4, 8 and so on, comparing with random d, PCA, UMAP and Isomap; isotropy by IsoScore (new paper 3); intrinsic dimension by TwoNN (from the ratio of first and second neighbor distances); 10,000 English Wikipedia paragraphs embedded with each model and prefix.
- Numbers: Table 1, nomic-embed-text-v1.5 intrinsic dimension / IsoScore by prefix: classification 27.75 / 0.1556; clustering 26.25 / 0.1362; `search_query:` 34.74 / 0.2112; `search_document:` 33.78 / 0.1930; no prefix 32.84 / 0.2127. For gte-Qwen2, Table 5 retrieval nDCG@10 is 69.22 at 3,584 dimensions, 68.15 at 896 (25%), 56.08 at 64, 20.34 at 16. Section 3.2: for instruction models, retrieval and similarity prompts have about 10 more intrinsic dimensions and about ten times the IsoScore of classification and clustering prompts.
- Scope: MTEB tasks (down-sampled); gte-Qwen2, E5-mistral, SFR-2, mE5-large-inst, nomic-embed-text-v1.5, E5, unsupervised SimCSE. The authors did not study effects of text length, domain or language.
- What the model's own sources say about prefixes, for nomic-embed-text-v1.5:
  - Model card (https://huggingface.co/nomic-ai/nomic-embed-text-v1.5): the text "must include a task instruction prefix". `search_document` is for texts stored as documents, for example in a retrieval index; `search_query` is for questions that documents could answer. The card says nothing about what happens with no prefix and gives no rule for document-to-document similarity. Its code applies layer norm, then truncation, then scaling to length 1.
  - Technical report (https://arxiv.org/pdf/2402.01613, Section 4.2.2): prefixes break the symmetry of the two-tower training, and without them the model gets conflicting training signals; "For symmetric tasks, the same prefix is appended to both the query and document." Sections 5.2.1 and 5.2.3: evaluation puts `classification:` on both sides for classification, pair classification, similarity and summarization; retrieval uses `search_query` on the query and `search_document` on the document. **No run without prefixes is reported**, so no source read here measures that case.
- Verdict: **supported with a change.** The test is backed by the model's own report and card, not by this paper (which never compares retrieval with and without prefixes, and finds only small geometry differences between nomic's query and document prefixes). Run three arms: (a) query `search_query:`, facts `search_document:` (the model's retrieval convention); (b) both `search_document:`; (c) both `classification:` (its convention for symmetric similarity). First confirm which prefix the stored vectors were actually made with.

## What these papers suggest about a flat top score

These are the lens pass's explanations, rewritten as general points.
- **When the top-1 cosine barely differs between queries that have a stored answer and queries that do not**, three published mechanisms can cause it: a shared common direction raises every cosine (Ethayarajh 2019, below), a few rogue dimensions dominate the value (lead 1), and hub facts sit near everything (lead 2). Any one of them makes the top-1 number mostly a property of the store rather than the query. In a store where every fact is on one topic, the shared domain direction is likely stronger than in the papers (an inference, not tested). The full-text pass kept all three, with two cautions: lead 1's effect is measured on raw tokens and may be weaker on contrastively trained encoders, and lead 2's rule of thumb (act only above k-skewness 3) decides whether hub correction is worth trying.
  - **How Contextual are Contextualized Word Representations? Comparing the Geometry of BERT, ELMo, and GPT-2 Embeddings.** Kawin Ethayarajh, 2019, EMNLP-IJCNLP. https://aclanthology.org/D19-1006/ Contextual representations are not isotropic in any layer.
- **Embedding a query as if it were a document may put it in the wrong space.** The task prompt changes the geometry (lead 8). The full-text pass found the stronger support is the model's own documentation, not this paper.
- **Long, fact-sized queries may push similarity toward length and writing style rather than content** (lead 6). Not proven for a real store.
- **Whitening is not a free win.** Forooghi et al. (set aside below) found it hurts classification, and the effect depends on model and task, so any geometry fix must be tested before anyone relies on it. The full-text pass added SimCSE, Rajaee and Pilehvar, and Ait-Saada and Nadif as further cautions.

## Unverified items from the lens pass, as resolved

1. **Conneau et al. 2018 (CSLS): confirmed.** Read in full. Formula and K = 10 above. Table 1 (precision@1, nearest neighbor / inverted softmax / CSLS): en-es 77.4 / 81.1 / 81.4; en-de 68.4 / 71.1 / 73.5; en-zh 40.6 / 35.7 / 42.7. CSLS is almost always better than inverted softmax (ru-en is an exception, 63.8 versus 63.7).
2. **Schnitzer et al., mutual proximity, JMLR 13 (2012): confirmed.** "Local and Global Scaling Reduce Hubs in Space", JMLR 13, pp. 2871-2902, read at https://jmlr2020.csail.mit.edu/papers/volume13/schnitzer12a/schnitzer12a.pdf . Empirical mutual proximity of x and y = share of objects that are farther from x than y is and farther from y than x is; an independent Gaussian form; local scaling exp(-d^2 / (s_x s_y)) with s the distance to the k-th neighbor; NICDM d / sqrt(mean_x mean_y). Hubness = skewness of N_k, k = 5 in the main tables. Average skewness 2.5 falls to 0.29 (mutual proximity) and 0.94 (NICDM) over 30 datasets; 34 significant accuracy gains among high-hubness sets, none significantly negative; low-hubness data gain little but are not harmed. Text set c1ka-twitter: skewness 14.63 to 1.79. Mutual proximity with 30 sampled points per object scales linearly.
3. **Bogolin et al., "Cross Modal Retrieval with Querybank Normalisation", CVPR 2022: confirmed.** Read at https://openaccess.thecvf.com/content/CVPR2022/papers/Bogolin_Cross_Modal_Retrieval_With_Querybank_Normalisation_CVPR_2022_paper.pdf . Query bank: 5,000 random training queries. Dynamic inverted softmax normalizes only when the query's top-1 item is the top-1 of some bank query (sharpness 20), else keeps the raw score. Table 2 (MSR-VTT Recall@1, baseline 14.9): in-domain bank, CSLS 16.8, inverted softmax 17.1, dynamic 17.0; **far-domain bank, CSLS 13.4, inverted softmax 11.6, dynamic 14.9**. The authors warn that "adversarial querybank selection and significant domain gaps can reduce the benefits of Querybank Normalisation". Table 3: skewness 0.939 to 0.509.
4. **Mu and Viswanath, All-but-the-Top, ICLR 2018: confirmed.** Read at https://arxiv.org/pdf/1702.01417. Subtract the mean, run PCA, remove the top D components (about d/100: 3 for word2vec, 2 for GloVe, d = 300). Table 6: GloVe STS 49.19 to 56.76. Figure 2: top components encode word frequency.
5. **Su et al. 2021, BERT-whitening: confirmed, with a correction of status.** "Whitening Sentence Representations for Better Semantics and Faster Retrieval", arXiv 2103.15316v1, no venue named; read at https://arxiv.org/pdf/2103.15316. Fitted on all STS sentences or on NLI text. Table 1: BERT-base STS-B 71.34 (whitening) against 70.72 (flow). Table 2: on a supervised SBERT-NLI model, whitening is often below flow (80.50 versus 81.03). Despite the title, **no retrieval experiment**.
6. **Li et al. 2020, BERT-flow: confirmed.** EMNLP 2020, https://aclanthology.org/2020.emnlp-main.733.pdf . A flow model maps frozen BERT vectors to a standard normal, trained by default on the target STS sentences. Table 2: STS-B 59.04 to 70.72. Table 3: BERT-base-NLI-flow 81.03 versus SBERT-base-NLI 77.03. Not tested on retrieval or contrastive encoders.
7. **Jung et al., "Isotropic Representation Can Improve Dense Retrieval" (arXiv 2209.00218): corrected.** Read at https://arxiv.org/pdf/2209.00218. Whitening and normalizing flows (NICE, Glow) improved a simplified ColBERT on every dataset (Table 1, MS-MARCO nDCG@10 0.590 to 0.630 with whitening, 0.638 with Glow) but not every RepBERT setting (Table 2: NICE -3.1% on Robust04, -5.2% on ClueWeb09b). Correct statement: whitening and flow improved ColBERT in all cases and RepBERT in most; NICE hurt RepBERT in two settings. The PAKDD 2023 venue is not stated on the arXiv copy.
8. **Vlachou and Macdonald, coherence-based query performance prediction (ICTIR 2024): confirmed, with precision.** "Coherence-based Query Performance Measures for Dense Retrieval", ICTIR 2024, pp. 15-24 (also arXiv 2310.11405), read at https://eprints.gla.ac.uk/328868/1/328868.pdf . Predictors build a similarity graph over the top-k retrieved embeddings. Table 1 (DL19, Kendall tau): ANCE, NQC 0.463, best coherence 0.403; TCT-ColBERT, NQC 0.243, A-pairRatio 0.259. Table 2 (DL20): ANCE NQC 0.082, WAND-embs 0.300. The authors find that "score-based predictors still remain very competitive for MAP@100"; query type explains up to 35% of variance for ANCE. Precision added: the claim is specific to MAP@100; only 43 and 54 queries; one conflict between Section 5.1 and the tables.
9. **arXiv 2612.20045: partly confirmed here, fully read on lens 1** (see the specific question above). The lens pass's inference that it "explains why bank normalization may not help ranking" is the review's own, not the paper's.
10. **arXiv 2605.26575: partly confirmed here, fully read on lens 1** (see above).
11. **SimCSE (EMNLP 2021): confirmed.** Read at https://aclanthology.org/2021.emnlp-main.552.pdf. Section 7 and Figure 3: "BERT-flow and BERT-whitening greatly improve uniformity but also suffer a degeneration in alignment" (alignment: positive pairs stay close; uniformity: embeddings spread evenly). Section 5 argues that contrastive training flattens the singular value spectrum (an argument, not a theorem). Table 5: STS average SimCSE 76.25, BERT-flow 66.55, BERT-whitening 66.28.
12. **Raunak et al. 2020: corrected.** "On Dimensional Linguistic Properties of the Word Embedding Space" (RepL4NLP 2020, https://aclanthology.org/2020.repl4nlp-1.19.pdf) says the top components carry syntactic information (Section 5.1) and that removing them hurt downstream tasks in 14 of 27 comparisons (Table 5) and machine translation (Table 6, 15.91 to 13.24 BLEU). It says nothing about frequency or retrieval; Mu and Viswanath (item 4) are the ones who link top components to frequency.
13. **"RAG-QPP (ACM 2026)": still unverified.** No paper by that name was found. The nearest, RAQG-QPP (ACM TOIS 44(6), August 2026, https://eprints.gla.ac.uk/385540/2/385540.pdf), uses score-based predictors and query variants and does not study embedding variance.
14. **Rajaee and Pilehvar 2021: confirmed.** "How Does Fine-tuning Affect the Geometry of Embedding Space: A Case Study on Isotropy" (Findings EMNLP 2021, https://aclanthology.org/2021.findings-emnlp.261.pdf). BERT and RoBERTa fine-tuned on STS-B in the Siamese setup. Table 1 (fine-tuned BERT): baseline 84.41; zero-mean 84.94; cluster-based 64.43; global 82.14. Pretrained BERT with cluster-based rises 54.14 to 74.01. Section 4's heading states that adjusting the fine-tuned space for isotropy hurts its performance.

(The lens pass listed 12 bullets; items 4 to 6 split one combined bullet, so 14 entries cover all 12.)

## New papers found in the full-text pass

### N1. Hubs in Space: Popular Nearest Neighbors in High-Dimensional Data (Radovanovic, Nanopoulos, Ivanovic, JMLR 11, 2010)

Found because lead 2 computes k-skewness after this paper, and it is the usual explanation of hubness that arXiv 2612.20045 argues against. Read at https://jmlr2020.csail.mit.edu/papers/volume11/radovanovic10a/radovanovic10a.pdf (first 100,000 of 120,000 characters).
- Method: N_k counts; skewness of N_k with k = 10 for real data; hub position as the Spearman correlation of N_10 with distance to the data mean and to the nearest cluster mean; shuffling each attribute to raise intrinsic dimension.
- Numbers: Table 2, across 50 real datasets, the correlation of skewness with embedding dimension is 0.62 and with estimated intrinsic dimension 0.80. Table 1, text sets (cosine on tf-idf): skewness movie-reviews 8.796, dexter 3.977, computers 2.061, mini-newsgroups 1.980; correlation with distance to the cluster center movie-reviews -0.739, dexter -0.781. Hubs tend to sit closer than other points to their cluster centers. Figure 10: PCA leaves skewness unchanged until the dimension falls to the intrinsic dimension. Stated limits: the theory assumes single-peaked, independent data; cosine on independent normal data shows no hubness.
- Test idea: compute skewness among the stored facts and its correlation with distance to the store's mean and to k-means cluster centers; repeat with the query-side center; also estimate the store's intrinsic dimension.

### N2. A comprehensive empirical comparison of hubness reduction in high-dimensional spaces (Feldbauer and Flexer, Knowledge and Information Systems 2019)

Found in a search for Schnitzer et al.; it compares mutual proximity with other corrections. Read at https://pmc.ncbi.nlm.nih.gov/articles/PMC7327987 (this page showed a bot check in the later source check), **methods only**: the copy stopped inside the dataset table, and the Springer page (doi 10.1007/s10115-018-1205-y) returned a server error. This PMC page later showed a bot check during the source check.
- Method: empirical and Gaussian mutual proximity; local scaling; NICDM; centering; localized centering (subtract each item's similarity to the mean of its k nearest neighbors, with kappa = 10 and gamma = 1.5 in the timing table); DisSim, global and local. Hubness = k-skewness with k = 10. Twelve methods, 50 datasets, nested cross-validation, random search over 30 settings.
- Results: not read. The abstract, as summarized by the tool, says scaling and density-gradient methods improve hubness and accuracy, while centering does so only in some settings.
- Test idea: none until the results are read. Local DisSim and localized centering are cheap query-local corrections that could join lead 3's arms, but this paper gives no result to support them yet.

### N3. IsoScore: Measuring the Uniformity of Embedding Space Utilization (Rudman et al., Findings ACL 2022)

Found because lead 8 measures isotropy with it. Read at https://aclanthology.org/2022.findings-acl.262.pdf.
- Method (Algorithm 1): rotate the point cloud by PCA keeping all components; take the variances along each axis; rescale them to a fixed length; measure their distance from perfectly even spread; turn that into a score between 0 (one direction used) and 1 (all used evenly).
- Numbers: Table 1: the mean random cosine fails four of six tests of an isotropy measure, so the authors say "average random cosine similarity is not a measure of isotropy". Table 3: under rotation IsoScore stays 0.216 while mean cosine moves 0.968 to 0.993. Figures 8 and 9: IsoScore below 0.18 for GPT, GPT-2, BERT and DistilBERT. The number of points should be orders of magnitude larger than the dimension.
- Test idea: report IsoScore of the stored vectors beside the mean random cosine, and compare with lead 8's nomic values (0.19 to 0.21 on Wikipedia) to see whether a one-topic store is narrower. Caution: a store of only a few thousand vectors may be below the paper's advice on sample size.

### N4. Out-of-Distribution Detection with Deep Nearest Neighbors (Sun et al., ICML 2022)

Found because lead 5's k-th similarity statistic belongs to this detector's family (that lead 5 cites it was not confirmed). Read at https://proceedings.mlr.press/v162/sun22d/sun22d.pdf.
- Method: scale each feature vector to length 1; index the in-distribution set; score = minus the distance to the k-th nearest neighbor; threshold so 95% of in-distribution data pass, using in-distribution data only; k = 50 (CIFAR-10), 200 (CIFAR-100), 1000 (ImageNet), chosen on validation; scaled down when only part of the data is indexed.
- Numbers: Table 1 (CIFAR-10, ResNet-18): false-positive rate at 95% true-positive rate / AUROC, nearest neighbor 30.77 / 94.15, Mahalanobis 37.94 / 86.50, energy 38.02 / 93.05, max-softmax 57.67 / 90.86. Table 4 (ImageNet): 38.47 / 90.91. Figure 3b: normalization improves the false-positive rate by 61.05%. Figure 3d: the k-th distance and the mean of the k distances perform on par. Images, not text.
- Test idea: score each query by its distance to its k-th nearest fact with k in 1, 10 and 50 (k = 1 is the plain top-1), threshold from answerable queries only, and report AUC. It shows one way a top-1 score can fail: k = 1 was never the paper's choice. The transfer to text is the review's assumption.

### N5. Is Anisotropy Truly Harmful? A Case Study on Text Clustering (Ait-Saada and Nadif, ACL 2023 short)

Found because it cites Rajaee and Pilehvar, Mu and Viswanath and Ethayarajh. Read at https://aclanthology.org/2023.acl-short.103.pdf.
- Method: BERT and RoBERTa; isotropy by partition function and by mean cosine over 5,000 random pairs; raw, PCA, whitened PCA and UMAP to 10 dimensions; k-means and spherical k-means; correlation of isotropy with clustering quality.
- Numbers: Table 2: correlation of clustering quality (NMI) with mean-cosine isotropy -0.05 (k-means), -0.09 (spherical); Table 3: p = 0.647. The authors conclude that "transformations that exacerbate the anisotropy phenomenon may also improve the results".
- Test idea: none new; a caution. If leads 1 and 7 raise isotropy without moving a "nothing stored" AUC, that matches this paper.

## Considered and set aside

From the lens pass:
- **WhiteningBERT: An Easy Unsupervised Sentence Embedding Approach.** Junjie Huang, Duyu Tang, Wanjun Zhong, Shuai Lu, Linjun Shou, Ming Gong, Daxin Jiang, Nan Duan, 2021, Findings of EMNLP. https://aclanthology.org/2021.findings-emnlp.23/ Whitening (under 10 lines of code) consistently helped similarity scoring on raw pretrained models. Set aside because it concerns raw BERT pooling, while modern embedding models are already contrastively trained; lead 7 covers whitening as one arm.
- **Whitening Not Recommended for Classification Tasks in LLMs.** Ali Forooghi, Shaghayegh Sadeghi, Jianguo Lu, 2024, RepL4NLP. https://aclanthology.org/2024.repl4nlp-1.21/ Whitening degrades embeddings for classification, depending on model and task. Kept as a caution, not a lead.
- **Ethayarajh 2019.** Explanatory only; word-level representations from older models.
- **Spectral methods (diffusion maps, graph wavelets, heat-kernel signatures) for gap detection.** No text-retrieval paper was found and read. A second graph-diffusion layer as a gap detector has no published retrieval evidence that could be checked. Left to [lens 1](01-topology.md).
- **LOF and k-nearest-neighbor distance novelty on text embeddings.** Search found only innovation-management and arXiv work (not fetched). Plausible for "is this new fact novel" at write time, not for "nothing stored" at read time. The full-text pass reopened the read-time use as a cheap test, since N4 gives a published k-th neighbor distance detector.
- **Local intrinsic dimension as a relevance signal.** Found only in nearest-neighbor search benchmarks, where it predicts search difficulty, not relevance. Lead 2's skewness covers the cheap part; a per-query intrinsic dimension of the top 200 could be added to lead 5's profile at no cost.
- **Mutual proximity on its own.** One knowledge-graph study (seen only in a search summary) found it no better than nothing and slowest. Use it only paired with f-norm, as in lead 2.

From the full-text pass:
- **RAQG-QPP** (Tian, Ganguly, MacDonald, ACM TOIS 2026; https://eprints.gla.ac.uk/385540/2/385540.pdf, read): checked as a candidate for "RAG-QPP"; it is about query variants and score-based predictors (Table 2: NQC 0.1673 to 0.4033 Kendall tau), not embedding geometry. Belongs to [lens 2](02-nothing-stored.md) if anywhere.
- **Abstract-only mirrors for arXiv 2605.26575** (arxiv.deeppaper.ai, chatpaper.com): used only to confirm the abstract.
- **"Your Retriever Already Knows: Distribution-Shape QPP for RAG Retrieval Sufficiency"** (arXiv 2609.11646): seen only as a search result; lens 2's topic.
- **"Hubness Reduction with Dual Bank Sinkhorn Normalization for Cross-Modal Retrieval"** (arXiv 2508.02538): seen only as a search result; a cross-modal follow-up to lead 4.
- **"Isotropy, Clusters, and Classifiers"** (arXiv 2402.03191) and an ACL 2024 short paper on the same theme: search results only; the new papers already cover the isotropy caution.
- **Coherence QPP, arXiv 2310.11405**: same work as the ICTIR paper; read through the Glasgow copy instead.

## Still unverified

- **arXiv 2612.20045 and 2605.26575**: not opened in full by this lens; the formula, k and statistic above come from the lens 1 full reading, later confirmed at the source.
- **"RAG-QPP (ACM 2026)"**: no paper found under that name.
- **Jung et al. venue (PAKDD 2023)**: not stated on the arXiv copy.
- **Feldbauer and Flexer 2019 results**: the served copy ended before the results.
- **Balance Act Appendix B.6 (CSLS comparison) and its sharpness values**: beyond the part read.
- **QB-Norm's K for CSLS**: not in the extracted text.
- **Which prefix a given store's vectors carry**: must be checked in that store's own code before lead 8's test.
- **Other per-paper numbers on this page** were extracted by a reading tool; the later source check re-read titles and links, plus the deep checks named above, not every number.
