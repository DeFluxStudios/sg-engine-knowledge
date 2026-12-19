# AI memory literature review, part 2: knowing when nothing relevant is stored

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

**What this page is.** A literature review done for a retrieval-based AI memory system: a store of short, dated text facts searched by keyword search (BM25, a classic word-matching score), embedding similarity and a reranker (a second model that reorders the first results). The question: how can a detector that runs **beside** search say "nothing relevant is stored" instead of returning the nearest facts anyway? The motivating case is a small set of graded queries, some with nothing helpful stored, where a threshold on the top similarity score may give little usable signal. Nothing here was run on any data. It is a fit for any game or engine with a searchable memory, such as an in-game AI character that has to say it does not remember something rather than invent an answer from loosely related notes.

It merges two passes:
- **Lens pass**: one bounded search. The planned paper index (Semantic Scholar's API) refused every request for about 15 minutes (its shared pool for callers without a key was full), so abstracts were fetched from the Hugging Face papers API (huggingface.co/api/papers/ followed by the arXiv id, paced 4 seconds apart). Only three papers could be found there with full title and abstract; everything else seen in web-search summaries was marked unverified.
- **Full-text pass**: the papers were opened in full through an automated reading step, so numbers were extracted automatically and only some were checked again at the source (see [README.md](README.md)). Exact wording of long passages was not always available, so numbers were asked for table by table, and disagreements are noted. Requests were paced at no more than one per second per site, with one exception: three requests to arxiv.org may have come less than a second after another request to that site (two here, for arXiv 2609.22056 and 1705.08500, and one in the lens 1 reading). Each was a single request and no refusal followed.

**Full-text pass counts.** 3 leads read in full; 12 unverified items resolved (10 papers and 2 venue claims): 8 confirmed, 3 corrected, 1 partly confirmed; 10 new papers. One item could not be opened in full (Roitman 2019) and two were read only in part.

## Words used below

- **AUC (AUROC)**: the chance that a randomly picked "nothing stored" query gets a lower score than a randomly picked answerable one (0.5 = coin toss, 1.0 = perfect).
- **QPP (query performance prediction)**: guessing, without labels, how well a search worked for one query.
- **Abstention**: declining to answer (here: saying "nothing stored") instead of showing results.
- **Conformal prediction**: a recipe that picks a threshold from a labeled calibration set so that, on new data drawn the same way, a stated share of true items is kept (for example 95%). The promise holds on average over queries, not for each one.
- **Calibration set**: the labeled examples used to set a threshold, kept apart from the examples used to measure it.
- **nDCG, AP, reciprocal rank**: standard scores of how good a ranked list is.
- **Pearson correlation**: how well two sets of numbers line up on a straight line (1 = perfectly, 0 = not at all).
- **Spearman and Kendall correlation**: rank-based versions that only ask whether two lists put items in the same order; Spearman compares rank positions, Kendall counts pairs ordered the same way.
- **Reader / judge**: a language model that reads the retrieved text and decides whether it is enough.
- **Ridge regression**: a straight-line fit that keeps its weights small, so it does not overfit when there are few examples.
- **Leave-one-out**: testing on each labeled example in turn while fitting on all the others, so every example is used for testing once.
- **Bootstrap resampling**: redrawing the examples at random, with repeats allowed, many times and recomputing a number each time, to see how much it could vary by chance.
- **F1**: one score that combines precision (the share of flagged items that are right) and recall (the share of right items that get flagged); 1 is perfect.

## Bottom line

- All three planned tests survive, each with a change. The score-list abstainer (L1) must be fitted on queries like the ones it will judge, with few features, and must beat plain spread. The reader check (L2) needs a large model: the same prompt on a 1.5B model is near chance. The conformal threshold (L3) must be calibrated per query on queries like the graded ones, and only promises a bound on hidden answers, not that empty queries are caught.
- Two papers explain why a top-score threshold fails in a one-subject store: The Magnitude Mirage (the top score measures topical closeness and is near chance in narrow or reasoning-heavy domains) and Better Retrievers, Worse Labels (pooled "nothing found" labels are often wrong).
- Small labeled sets see only strong signals. With 50 labeled queries split evenly between empty and answerable, AUC intervals are about plus or minus 0.16 and only true signals near AUC 0.73 or above can reliably be seen; with 100 queries, about plus or minus 0.11 and 0.66 (worked numbers under N10).

## 1. Leads, with what the full text showed

### L1. Towards Trustworthy Reranking: A Simple yet Effective Abstention Mechanism (arXiv 2402.12997)

Hippolyte Gisserot-Boukhlef, Manuel Faysse, Emmanuel Malherbe, Celine Hudelot, Pierre Colombo. 2024. Read: [arXiv 2402.12997 PDF](https://arxiv.org/pdf/2402.12997) (v5, 25 Sep 2024).

**Lens finding.** A lightweight, black-box abstention mechanism for the reranking step, a protocol for evaluating abstention, and open code. It abstains from the shape of the reranker's whole top-k score list, not just the top score, which is exactly a sidecar beside search.

**Full text.** The best method ("u_lin", reference-based):
1. Take the reranker's scores for each query's 10 candidates and sort them; these 10 raw numbers are the only features.
2. Build a labeled reference set of queries. The target is each query's own ranking quality (average precision in the main runs), a continuous number, not yes or no.
3. Fit a linear ridge regression (penalty 0.1) on the sorted scores.
4. Pick a threshold on the reference set for a target abstention rate (10%, 50%, 90%); abstain below it. No formula for this step is given.
5. Label-free baselines: the top score (u_max), the standard deviation of the 10 scores (u_std), top minus second (u_1-2). An appendix also tries logistic regression, random forest, a small neural net and a Mahalanobis distance.

Evaluation: mean quality against abstention rate, rescaled so a random abstainer scores 0 and a perfect one 100 (nAUC); 80/20 splits, 5 repeats.
- Average nAUC on AP: u_max 27.5, u_std 28.5, u_1-2 21.5, u_lin 37.4 (on NDCG 38.0 against 29.4; on reciprocal rank 40.7 against 34.6).
- A ranker's quality without abstention correlates with its abstention quality: Pearson r 0.73 overall (0.38 to 0.94 by dataset). Better rankers give better abstention.
- Reference queries u_lin needs before it beats u_std: 9 to 80 by dataset, 38 on average; the authors call about 50 tractable.
- Under domain shift (fit on one dataset, used on another) u_lin averages 27.8 against 30.4 for u_std; fitted on SciDocs it falls to 11.6.
- Threshold error at a 90% target: u_std 3.09, u_lin 1.51.
- Data: SciDocs, AskUbuntu, StackOverflow, Alloprof (French), CMedQAv1 and MMARCO (Chinese), 10 candidates per query; 22 open rerankers.
- Important: every query in their data has at least one relevant item in its top 10. The abstainer predicts "this ranking is poor", not "no answer exists": close to the memory question but not the same.

**Verdict: supported with a change.** The model is ridge regression on raw sorted scores, not logistic regression on hand-made features; with only a few dozen labeled queries and leave-one-out, a memory test sits at the edge of where it helps; and it fails under shift, so it must be fitted on the graded queries themselves, not on longer fact-sized texts. Fit u_lin with leave-one-out using the 0/1 label as target, on the reranker scores and separately on BM25 scores; always report u_std, u_max and u_1-2 beside it, plus the Magnitude Mirage features (U1); keep u_lin only if it beats u_std. The r 0.73 link also predicts: if a reranker gains little near the top of the list, its abstention will be weak.

**Suggested test.** For each graded query take the top-10 reranker and BM25 scores; build features (max, standard deviation, max minus mean, top-1 minus top-2, the sorted vector); fit with leave-one-out; report AUC and precision at the first threshold that hides no answerable query.

### L2. Sufficient Context: A New Lens on Retrieval Augmented Generation Systems (arXiv 2411.06037)

Hailey Joren, Jianyi Zhang, Chun-Sung Ferng, Da-Cheng Juan, Ankur Taly, Cyrus Rashtchian. ICLR 2025 (the PDF says "Published as a conference paper at ICLR 2025"). Read: [arXiv 2411.06037 PDF](https://arxiv.org/pdf/2411.06037).

**Lens finding.** Defines "sufficient context" and a way to classify whether retrieved text is enough to answer; finds that strong commercial models answer well with sufficient context but often answer wrongly instead of abstaining when it is not. It moves the decision from retrieval scores to a judge reading the top results, and its high-precision setting suits a memory store.

**Full text.** A query and its retrieved text have sufficient context if some plausible answer can be given from the text alone (the answer need not be correct; no reference answer is needed; multi-step reasoning is allowed, unstated links are not).
- The autorater is a large commercial model given one worked example. The prompt asks it to list the step-by-step sub-questions, answer them from the text, explain, and output a JSON label. For long contexts a 24B rater model (FLAMe) reads 1,600-token chunks; the context counts as sufficient if any chunk is.
- Selective generation: combine the sufficiency label with the answering model's own confidence in a logistic regression that predicts a wrong answer, and abstain below a threshold.
- Rater accuracy on 115 hand-labeled cases: one-shot commercial rater 0.93 (F1 0.935), zero-shot F1 0.878, FLAMe 24B F1 0.892, an 11B entailment model that needs the answer F1 0.818, "contains the reference answer" F1 0.810.
- With insufficient context the strongest model abstained 50.0%, answered wrongly 40.4%, correctly 9.6%; with sufficient context it was correct 84.1%.
- Selective generation added over 10% accuracy for an open 27B model on HotpotQA in high-accuracy regions; small gains on Musique.
- Share of cases with sufficient context at 6,000 tokens: FreshQA 77.4%, HotpotQA 46.2%, Musique 44.6%.
- Limits stated: question answering only; retrieval effects not studied; binary labels only.

**Verdict: supported with a change.** The paper validates a reader that judges "is this enough" without the answer, but only with large models (24B and up; zero-shot already drops). The RINSE paper (U8) reports the same prompt on a local 1.5B model at 0.540, near chance. Use the paper's prompt shape (one worked example, list sub-questions, answer each from the facts, JSON label) with the largest local model available, from a different model family than the one that made the test labels, and report its accuracy before trusting it. The paper uses the label as one feature with confidence, not as a standalone detector; a standalone detector is untested.

**Suggested test.** Give a local model each query plus its top 5 facts and the question "could a careful reader answer from this text alone?"; report the precision of "insufficient" at the point where no answerable query is hidden. If the same model made the labels, use a different prompt and ideally a different model, to avoid circular grading.

### L3. Principled Context Engineering for RAG: Statistical Guarantees via Conformal Prediction (arXiv 2511.17908)

Debashish Chakraborty, Eugene Yang, Daniel Khashabi, Dawn Lawrie, Kevin Duh. Read: [arXiv 2511.17908 PDF](https://arxiv.org/pdf/2511.17908) (v2, 19 Jan 2026). No venue stated.

**Lens finding.** Conformal prediction as a coverage-controlled filter on retrieved evidence, with embedding-based and model-based scores, tested on NeuCLIR and RAGTIME. It gives a calibrated way to set a threshold so that real answers are kept at a stated rate, which is the guarantee a memory store wants (do not hide real answers).

**Full text.**
1. Cut retrieved documents into 500-character snippets overlapping by 100, keeping sentence boundaries.
2. Score each snippet (lower = more relevant): 1 minus the cosine from an open 8B embedding model, or 1 minus a large commercial model's 0-to-1 rating.
3. Label calibration snippets with a 70B open model (10% hand-checked).
4. Threshold = the ceil((n+1)(1 - alpha))-th smallest score among the n relevant calibration snippets.
5. Keep snippets at or under the threshold.
6. Promise: a relevant snippet is kept with probability at least 1 - alpha, averaged over all query-snippet pairs, if calibration and test pairs are drawn the same way. Not per query.
- Both scorers meet or slightly exceed the target coverage for alpha 0.05 to 0.40; the embedding scorer removes 25 to 55% of snippets at alpha 0.20 or below, the model scorer 46 to 70%.
- NeuCLIR answer-quality F1 (unfiltered 0.69): embedding filter 0.720 with 22.2% removed at alpha 0.05, 0.680 with 52.8% at 0.20.
- A fixed cosine threshold of 0.50 kept 76% plus or minus 20% of relevant snippets: fixed thresholds swing widely between queries.
- Data: NeuCLIR (TREC 2024) and RAGTIME (TREC 2025), a few thousand snippets.
- Limits: the promise assumes a relevant snippet exists; queries with nothing relevant are not discussed; labels come from a model.

**Verdict: supported with a change.** The recipe is exactly the planned split-conformal quantile and holds coverage in practice, but its unit is a snippet and it says nothing about queries with nothing relevant. Changes: (1) make the unit one query, with the score being the best reranker score among that query's true targets; (2) calibrate on queries drawn the same way as those to be judged (long fact-sized texts embedded as documents are not exchangeable with short queries), for example the answerable graded queries with leave-one-out, or a fresh set of short queries with known targets; (3) the promise then reads "at most alpha of answerable queries get a false 'nothing stored'". It does not promise any empty query is caught; that must be measured. With a few dozen calibration queries, the smallest alpha a split-conformal rule can target is about 0.02 to 0.05 (see N9).

**Suggested test.** Calibrate a split-conformal threshold on the scores of true targets for known-answer queries; call "nothing stored" only when no candidate beats it at 95% coverage; measure how many empty queries it catches. Expect few, but the false "nothing" rate is bounded by construction.

## 2. Papers that explain a failed top-score threshold

From the lens pass:
- A store that covers one narrow subject gives every query close neighbors whether or not its answer is there, so the top similarity of empty and answerable queries can be almost identical. The Magnitude Mirage (U1) is the published version of this.
- L1's link between ranking quality and abstention quality suggests abstention from scores is only as good as the ranking.
- With a few dozen labeled queries, an AUC interval is roughly plus or minus 0.15 or wider (see N10), so a flat result means "no evidence of signal", not proof of none. Conformal and related methods (L3, TRAQ) are the standard answer to small calibration sets (corrected for TRAQ in U5).

The full-text pass added a second, independent explanation: Better Retrievers, Worse Labels (U7), which shows "nothing found" labels built by pooling several search methods are often wrong.

## 3. Unverified items from the lens pass, resolved

### U1. The Magnitude Mirage: Rethinking Confidence for Reasoning-Intensive Retrieval (arXiv 2609.15578): confirmed, the strongest explanation

Jamie Holdcroft, Abdelrahman Abdallah, Adam Jatowt; submitted 14 Sep 2026, no venue. Read: [abstract](https://arxiv.org/abs/2609.15578) and [full PDF](https://arxiv.org/pdf/2609.15578).

Compares six label-free confidence scores from the sorted top-k score list (headline k = 25, mean mu): MaxScore (the top score); Score Gap (top minus the 25th, not top minus second); top-k standard deviation; NQC (that deviation divided by the mean absolute top-k score); the largest standard deviation over the top i scores for i from 2 to k (the notation was ambiguous in the extract; check the paper before coding); and LSMV (top score times standard deviation). A query counts as a success if a relevant document is in the top k.
- MaxScore is near chance for dense models on reasoning benchmarks (BRIGHT 0.520 to 0.571; the temporal benchmark TEMPO 0.536 to 0.544) and fair on plain topical search (BEIR about 0.75).
- Best gains: up to +0.158 AUROC (0.583 to 0.741 with LSMV for one model on BEIR); 0.536 to 0.661 with Score Gap on TEMPO; +0.060 to +0.091 for dense models on BRIGHT. Correlation with ranking quality: MaxScore against Score Gap on TEMPO 0.028 against 0.303.
- Answer accuracy when only the most confident 10% are answered: MaxScore 65.8, Gap@25 74.1, no abstention 63.5.
- BM25 behaves differently: on BEIR MaxScore 0.701 against Gap 0.695; on TEMPO MaxScore 0.472, NQC 0.602 (linked to heavy-tailed word-count scores).
- 11 retrievers (including BM25) on 28 datasets; an end-to-end figure also includes a Nomic embedding model (the paper counts 14 models there against 11 in the text).
- Why it matters: in a narrow store the top score measures topical closeness, not whether the specific fact is there. The paper's fix is spread and gap signals, which fit L1. Caution: gains are 0.06 to 0.16 AUROC, and its "failure" means "relevant document not in the top 25", not "nothing stored".
- Suggested test (added to L1): Gap@25, standard deviation@25, NQC@25 and LSMV@25 on the embedding list and on BM25 scores (NQC for BM25); AUROC with intervals.

### U2. Can LLM Rerankers Predict Their Own Ranking Performance? (arXiv 2606.03535): confirmed

Read: [full PDF](https://arxiv.org/pdf/2606.03535). Authors as extracted: Jiafeng Guo, Jingtong Wu, Zengxin Han and a fourth name the extraction garbled; no date or venue. A language-model reranker over the top 100 BM25 passages predicts its own quality by self-consistency: one greedy ranking plus 20 sampled ones, averaged agreement. Training-free Spearman correlation with NDCG@10 (TREC DL 19 to 22): 0.337 (Llama 3.1 8B) and 0.394 (Qwen2.5 32B) against 0.268 and 0.295 for an earlier method (QPP-Gen). Asking the model for a 0-to-1 confidence is badly overconfident (most answers above 0.8). Trained variants reach 0.563. Score-list predictors are not compared. Use: low unless the reranker is generative; it does say not to trust a model's stated confidence. Kept as resolved, not as a lead.

### U3. QPP-GenRE, Query Performance Prediction using Relevance Judgments Generated by Large Language Models (arXiv 2404.01012): corrected (venue year)

Chuan Meng, Negar Arabzadeh, Arian Askari, Mohammad Aliannejadi, Maarten de Rijke. Read: [full PDF](https://arxiv.org/pdf/2404.01012). The PDF gives ACM Transactions on Information Systems, 2024 (the lens page said 2025; the issue year was not checked). A fine-tuned LLaMA-7B labels each top-n result relevant or not, and the query's quality is computed from those labels. Pearson with reciprocal rank on BM25: 0.538, 0.560, 0.524, 0.350 on TREC DL 19 to 22, against 0.194 (NQC) and 0.113 (WIG) on DL19; 0.567 on a dense retriever against 0.452 for Dense-QPP. Cost 453 ms per query at n = 10. Errors lean toward predicting quality too low. Use: the "reader judges each top result" version of L2: say "nothing stored" when no fact in the top 10 is judged relevant. Same circularity caution.

### U4. Coherence-based predictors for dense QPP (arXiv 2310.11405): corrected (title and venue)

Read: [full PDF](https://arxiv.org/pdf/2310.11405) and the [Glasgow eprints record](https://eprints.gla.ac.uk/328868). arXiv 2310.11405 is "On Coherence-based Predictors for Dense Query Performance Prediction" (Maria Vlachou, Craig Macdonald, v1 17 Oct 2023, no venue). The ICTIR 2024 paper by the same authors is "Coherence-based Query Performance Measures for Dense Retrieval" (pages 15 to 24, DOI 10.1145/3664190.3672518); only the preprint was read. Method (A-PairRatio): build the matrix of similarities among the top k result embeddings, weight each entry by both results' similarity to the query, and divide the mean of the top block by the mean of the lower block. It beats NQC in some cells and loses in others (one cell: NQC 0.443 against 0.348); no predictor wins everywhere; only 43 and 54 queries per set. Use: one cheap embedding feature for L1, not a standalone test.

### U5. TRAQ: Trustworthy Retrieval Augmented Question Answering via Conformal Prediction (arXiv 2307.04642): corrected (not a small-sample method)

Shuo Li, Sangdon Park, Insup Lee, Osbert Bastani; v2 5 Apr 2024, no venue. Read: [full PDF](https://arxiv.org/pdf/2307.04642). The lens page called it a method for small calibration sets. It does give a PAC version (the promise holds with probability 1 - delta over the draw of the calibration set), but uses 300 calibration, 300 tuning and 400 test questions per dataset and does not study small sets. It also assumes the relevant passage is in the top 20 and filters the data to such questions, so it does not cover "nothing stored". Method: a conformal threshold on the retriever's score of the annotated passage; an answer set from 30 sampled answers clustered by meaning; the error budget split between the two and tuned by Bayesian optimization (16.2% smaller answer sets than an even split); the PAC threshold allows the largest number of calibration misses whose binomial probability stays under delta. Use: the PAC rule to copy for "with 90% confidence, at most 5% false 'nothing stored'" (see N9 for the cost at small n).

### U6. Uncovering the Limitations of Query Performance Prediction: Failures, Insights, and Implications for Selective Query Processing (arXiv 2504.01101): confirmed

Adrian-Gabriel Chifu, Sebastien Dejean, Josiane Mothe, Moncef Garouani, Diego Ortiz, Md Zia Ullah; v1 1 Apr 2025, no venue. Read: [full PDF](https://arxiv.org/pdf/2504.01101). On four collections and four rankers, classic predictors mostly correlate below 0.5 with quality (BM25 on ROBUST: UQC 0.407, NQC 0.354, WIG 0.342; none significant for BM25 on MS MARCO). The collection explains far more variance than the ranker; regression R squared is negative for all predictors; choosing a ranker per query by prediction gains about 4% at best. Use: a sober prior. Expect small gains on a one-subject store and never carry a threshold over from a public benchmark.

### U7. Better Retrievers, Worse Labels: How Incomplete Relevance Judgments Distort Abstention Evaluation in Conversational RAG (arXiv 2610.40966): confirmed, and it bears directly on test labels

Ivan Kochergin, Vasily Konovalov; no date or venue (a reproducibility paper). Read: [full PDF](https://arxiv.org/pdf/2610.40966). When "insufficient" means "no judged-relevant document retrieved", stronger retrievers find relevant text nobody judged (near-duplicates, sibling chunks), so the label calls good contexts insufficient.
- Precision of the "no gold" label falls from 0.68 (BM25) to 0.10 (a hybrid retriever) under a model judge; contexts labeled "none" that a judge finds sufficient rise from 28% to 72%; a 4B reader answers 62 to 67% of these false misses correctly.
- On the hybrid retriever every detector looks near chance (0.50 to 0.54) under the original labels and reaches 0.72 under a content-based label; 75 of 258 comparisons flip sign or significance when the label changes. A second dataset (MTRAG) replicates it.
- Why it matters: a "nothing helpful" label that means "none of several search methods found one" is exactly this kind of pooled label. Some empty queries may in fact have a helpful fact nobody surfaced, which pushes any detector's AUC toward 0.5.
- Suggested test: before any detector test, re-judge the empty queries by content: give judges from two model families the query and the top 20 of the union of all search methods, count how many have a helpful fact after all, and report detector AUC under both labels.

### U8. Relevance Is Not Sufficient Evidence: Detecting Evidence Gaps Before Generation in RAG (arXiv 2609.37469): confirmed

Suting Chen, Peichun Hua, Yunming Xiao; v1 27 Sep 2026, a preprint under review. Read: [full PDF](https://arxiv.org/pdf/2609.37469). Method (RINSE): three frozen readers, standardized and summed with equal weights: (1) content coverage: cut the question into overlapping 4-wordpiece windows, find each window's best match in any single passage by rare-word-weighted (IDF) overlap and by a small reranker, and feed the coverage profile to a small logistic model; (2) a span reader (best answer-span score minus no-answer score); (3) one pass of a 1.5B model, with its internal state projected on a fixed "sufficient minus insufficient" direction. Each score is corrected for the number of passages, then z-scored.
- Pairwise accuracy (chance 0.5, six datasets): RINSE 0.837; Self-RAG 0.746; UPR 0.721; the Sufficient Context prompt on a frontier API model 0.784; the same prompt on the local 1.5B model 0.540. With real BM25 and dense retrieval: RINSE 0.813, frontier prompt 0.800. Content reader alone 0.758. Twelve generators told to abstain still answer 40.0 to 99.3% of insufficient records. Median 36.5 ms per record on one A100.
- Use: the content-coverage reader can be built without training data (does any single fact cover each piece of the query?), and is close to a simple rare-word overlap baseline. The 0.540 result is a warning for L2 with a small model. Pairwise accuracy needs paired sufficient and insufficient contexts for the same question; with plain labels, report AUC.

### U9. Beyond Correlations: A Downstream Evaluation Framework for Query Performance Prediction (arXiv 2601.17339): confirmed

Pavel Santra, Partha Basuchowdhuri, Debasis Ganguly; no date or venue. Read: [full PDF](https://arxiv.org/pdf/2601.17339). Judges predictors by how much they help weighted fusion of 8 rankers on TREC DL 2019 and 2020. Score-based predictors beat supervised ones; RSD is best downstream (AP@100 0.523 against 0.500 unweighted on DL19) while NQC has the highest correlation (0.386); the two orderings of predictors agree only moderately (Kendall 0.48 and 0.68). Learned priors underperformed, put down to too few queries. Use: judge a "nothing stored" detector by the decision it drives (precision of "nothing" at a fixed hidden rate), not by AUC alone.

### U10. Normalized Query Commitment Revisited (Roitman, SIGIR 2019): confirmed from the publisher's record only

Haggai Roitman, SIGIR 2019, DOI 10.1145/3331184.3331334. Read: [IBM Research record](https://research.ibm.com/publications/normalized-query-commitment-revisited) (found by web search; dblp has a record too; could not be reopened in the later source check). It revisits NQC through a scaled extension of a discriminative QPP framework. The full text was not opened (the ACM copy was not tried, to avoid a sign-in or human-check page). Nothing from it is used.

### U11. L1's venue (TMLR) and its r = 0.73: r confirmed, venue partly confirmed

r = 0.73 is in L1's Table 2. The PDF carries the line "Reviewed on OpenReview: https://openreview.net/forum?id=iMKUMWfRIj" (that OpenReview page showed a bot check in the later source check), which TMLR papers carry, and the final arXiv version is dated 25 Sep 2024, which fits "TMLR 09/2024". The journal name was not seen, and the OpenReview page answered with a human-check page (not attempted).

### U12. L2's venue (ICLR 2025): confirmed

The PDF says it was published at ICLR 2025.

## 4. New papers found in the full-text pass

Ten papers, grouped by topic.

### (a) Predicting query quality from score lists and embeddings

**N1. Noisy Perturbations for Estimating Query Difficulty in Dense Retrievers (Dense-QPP).** Negar Arabzadeh, Radin Hamidi Rad, Maryam Khodabakhsh, Ebrahim Bagheri. CIKM 2023, DOI 10.1145/3583780.3615270. Read: [full text on the authors' lab site](https://ls3.rnet.torontomu.ca/cikm2023_dense_qpp__arabzadeh) (copy found by web search; this link was dead in the later source check); code at github.com/Narabzad/Dense-QPP, not opened. Found through U3, which uses it as a baseline.
- Method: add small Gaussian noise to the query vector (variance about 5 to 7% of the mean squared component worked best), make 30 noisy copies, search again with each, and score the overlap of the noisy rankings with the original (rank-biased overlap). A stable ranking means an easy query. Not stated: the overlap's settings and how the 30 values are combined (the mean is the natural reading).
- Numbers (Pearson / Kendall with nDCG@10): S-BERT on TREC DL 2019 0.683 / 0.437 against NQC 0.560 / 0.419; ANCE on DL 2020 0.443 / 0.332, where a variant of NQC is slightly higher; the authors call the losses not significant. The fetch tool warned it had not checked the table's column alignment.
- Suggested test: 30 noisy copies of each query vector, top-10 overlap with the original; an empty query should have an unstable list. The paper shows stability tracks ranking quality, not that it detects "no answer exists". Cost: 30 extra vector searches per query.

**N2. Am I on the Right Track? What Can Predicted Query Performance Tell Us about the Search Behaviour of Agentic RAG.** Fangzheng Tian, Jinyuan Fang, Debasis Ganguly, Zaiqiao Meng, Craig Macdonald. IR-RAG workshop at SIGIR 2025. Read: [full PDF](https://arxiv.org/pdf/2507.10411). Found through a search for U4, which it uses.
- Two 7B search agents on 3,610 Natural Questions with BM25, BM25 plus reranking, and dense retrieval; label-free predictors (NQC, MaxScore, A-Pair-Ratio, and a "Dense-QPP" defined here as the volume of the smallest box holding the query and top 3 vectors, a different method from N1).
- Spearman between the first search's predictor and answer F1: all positive but weak, 0.0096 to 0.2497; the authors note this is far below the usual level (above 0.5). Better retrievers give better answers with fewer searches.
- Use: calibrates expectations. A single score feature reaching about AUC 0.65 on a small test set would be in line with the literature, not a failure of the data.

**N3. Combining Query Performance Predictors: A Reproducibility Study.** Sourav Saha, Suchana Datta, Dwaipayan Roy, Mandar Mitra, Derek Greene. v1 Mar 2025, no venue. Read: [full PDF](https://arxiv.org/pdf/2503.24251). Found through a search for U10.
- Normalize 10 pre-retrieval and 10 post-retrieval predictors and fit linear and penalized regressions to predict quality.
- On Robust (250 queries) one penalized method reached correlation 0.758 against 0.640 for the best single predictor (the only significant gain); on TREC DL (97 queries) every combination was worse than the best single predictor (0.594 against about 0.45). An earlier paper's 30% gains were not reproduced (at most +1.83%).
- Rule for small sets: with a few dozen labeled queries, do not trust a fitted combination of many features over the best single feature unless it wins by more than the AUC interval. Use two or three features with ridge or lasso.

### (b) Abstention and unanswerable queries in retrieval-augmented generation

**N4. Corrective Retrieval Augmented Generation (CRAG).** Shi-Qi Yan, Jia-Chen Gu, Yun Zhu, Zhen-Hua Ling. v3, no venue. Read: [full PDF](https://arxiv.org/pdf/2401.15884). Found as a baseline in U8.
- A fine-tuned T5-large (0.77B) scores each question-document pair from -1 to 1. Two thresholds per dataset, set by hand: "Correct" if any document is above the upper one, "Incorrect" if all are below the lower one, otherwise "Ambiguous"; then refine, search the web, or both.
- Judging retrieval quality on PopQA: the small fine-tuned evaluator 84.3% against a prompted general chat model at 58.0% (62.4% with step-by-step reasoning, 64.7% few-shot). End to end, PopQA 52.8 to 59.8 and PubHealth 39.0 to 75.6 over plain retrieval.
- Limits: needs a trained evaluator; hand-set thresholds with no sensitivity study.
- Suggested test: use the existing reranker as the evaluator with the three-way rule: "nothing stored" only when every top-10 fact is below a low threshold, "found" when any is above a high one, show results in between; set both on answerable queries so that the low one hides none. It also warns against relying on an untuned general model to judge relevance.

**N5. Unanswerability Evaluation for Retrieval Augmented Generation (UAEval4RAG).** Xiangyu Peng, Prafulla Kumar Choubey, Caiming Xiong, Chien-Sheng Wu. v3; ACL 2025 per its ACL Anthology listing in search results (that page was not opened). Read: [full PDF](https://arxiv.org/pdf/2412.12300). Found by a topic search.
- Six kinds of unanswerable request, including "out-of-database". Those are built by taking key phrases from the knowledge base, collecting recent outside articles on them, having a model write a question and answer from each, retrieving the 6 most similar chunks, and keeping the question only if no chunk contains the answer. Metrics: unanswered ratio, acceptable ratio (model judge), and a weighted joint score with correctness on answerable questions.
- A strong commercial reranker raised the acceptable ratio from 49.0% to 54.3% but cut correctness from 88.4% to 77.6%; a stricter prompt raised one dataset's acceptable ratio to 88.0% while correctness fell to 16.0%. Model judges agree with humans 81 to 84%. No setup was best on both datasets.
- Suggested test (to enlarge a small "nothing" set): when facts are dated, take facts written after a chosen day, turn each into a short query, and keep it only if a judge finds no fact dated on or before that day answers it. This could add many content-checked empty queries. The dating trick is the notes' own idea. Caution: such queries are about later work and may share fewer words with the store than real empty queries; report them separately.

### (c) Conformal and selective methods for retrieval

**N6. Streamlining Conformal Information Retrieval via Score Refinement.** Yotam Intrator, Regev Cohen, Ori Kelner, Roman Goldenberg, Ehud Rivlin, Daniel Freedman. No venue. Read: [full PDF](https://arxiv.org/pdf/2410.02914). Found by a topic search.
- Sort the top 2,000 cosine scores, divide by the top score, apply a rank-based refinement, then calibrate a conformal threshold per query on the best relevant document's score and return everything under it.
- Much smaller result sets at alpha 0.10: FEVER 1.18 against 4.81 documents (coverage 0.87 against 0.90); FiQA 56.72 against 417.77; SciFact 14.07 against 231.17. Several cells fall slightly below the target coverage.
- Limits: assumes every query has a relevant document.
- Use: confirms L3's change (calibrate per query on the best true target). It also warns that dividing by the top score erases exactly the magnitude information a "nothing stored" detector needs, so do not copy that step.

**N7. Predictable Failure in Multi-Hop Retrieval: Score-Distributional Confidence Scoring and Abstention.** Andre Bacellar; no date or venue. Read: [full PDF](https://arxiv.org/pdf/2609.22056). Found by a topic search following L1.
- Method (RegimeAbstain): from the top 50 sorted scores, features s1, s1 minus s2, mean of the top 3, normalized entropy, "lift" (s1 divided by the mean of the top 50), and query length (plus second-hop features); z-score them, fit a logistic model; choose the threshold with Selection with Guaranteed Risk (N8).
- Area under the accuracy-coverage curve with dense retrieval: MuSiQue 0.556 against 0.510 for max score; 2Wiki 0.649 against 0.480; HoVer 0.873 against 0.839.
- Over 2,000 random resplits, "pick the threshold on the validation set" missed its target error in 56 to 67% of splits; the certified rule missed in 4 to 7%. With about 500 tuning queries, error targets of 20% or less usually cannot be certified. Query length was the most useful single feature on MuSiQue; entropy added nothing.
- Suggested test: add lift and query length to L1's features. More important: a threshold picked by eye on a few dozen queries will usually miss its stated error on new queries; report any threshold with an exact bound (N9, N10).

**N8. Selective Classification for Deep Neural Networks (Selection with Guaranteed Risk).** Yonatan Geifman, Ran El-Yaniv. v2 Jun 2017, no venue named. Read: [full PDF](https://arxiv.org/pdf/1705.08500). Found through N7.
- Method (paraphrased): sort labeled examples by confidence; binary search over thresholds for ceil(log2 m) steps; at each step compute the error among accepted examples and an exact binomial upper bound at confidence delta divided by the number of steps; move toward more coverage if the bound is under target. With probability at least 1 - delta, no step's true risk exceeds its bound.
- CIFAR-10 (delta 0.001): target 0.01, test risk 0.0092, coverage 0.7856; ImageNet top-5: target 0.02, risk 0.0179, coverage 0.5351. These use 5,000 and 25,000 examples.
- Use: state any "nothing stored" threshold with a guarantee instead of a point estimate; at small sizes the bound is loose (N10).

### (d) Evaluating with small labeled sets

**N9. A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification.** Read: [HTML v6](https://arxiv.org/html/2107.07511v6) and [PDF](https://arxiv.org/pdf/2107.07511) (the last part, including the Learn then Test appendix, not read). Authors not checked in this pass. Found through L3 and U5.
- Split conformal quantile: ceil((n+1)(1 - alpha))/n, giving coverage between 1 - alpha and 1 - alpha + 1/(n+1).
- Coverage given one calibration set is random (a Beta distribution); the paper's example is that 1,000 calibration points give coverage typically between 0.88 and 0.92 at alpha 0.1, and about 2,491 points are needed for 1-point slack at delta 0.1.
- Conformal risk control (for a bounded loss) and selective classification (the same binomial bound as N8) are also covered.
- Worked numbers for example sizes (computed from the paper's Beta formula, not in the paper): the smallest alpha a split-conformal rule can target is about 1/(n+1), so 0.048 with n = 20 calibration queries, 0.020 with 50, 0.010 with 100 and 0.002 with 500. The share of answerable queries kept is itself random from one calibration set to the next. At alpha 0.05 its average, and the level that 5% of calibration draws fall below, are: n = 20, 0.952 and 0.861; n = 50, 0.961 and 0.909; n = 100, 0.950 and 0.911; n = 500, 0.950 and 0.933. At alpha 0.10: n = 20, 0.905 and 0.784; n = 50, 0.902 and 0.826; n = 100, 0.901 and 0.848; n = 500, 0.900 and 0.877. So with a few dozen answerable queries "at most 5% hidden" is the average promise, and one calibration could easily hide 9% to 14%. The paper's "within about 2 points" needs about 1,000.

**N10. The Meaning and Use of the Area under a ROC Curve.** Hanley and McNeil, Radiology 1982. Read: [PDF copy on a university site](https://math.ucdavis.edu/~saito/data/roc/hanley-mcneil-auc.pdf) (equations garbled in extraction; the fetch tool restated them). Found by a web search for the standard AUC standard-error formula.
- AUC equals the Mann-Whitney statistic: the probability that a random positive outranks a random negative. The paper gives a standard-error formula for AUC (its Equations 1 and 2) and sample sizes for comparing two areas (for example 176 per group for 0.825 against 0.900 at 80% power).
- Worked numbers for example sizes (normal approximation, labeled queries split evenly between empty and answerable; computed for this review, not in the paper): with no signal the AUC standard error for m empty and n answerable queries is about sqrt((m + n + 1)/(12 x m x n)) (a standard formula, not from this paper), and the smallest true AUC that can reliably be seen (80% power, 5% two-sided) is about 0.5 + 2.8 times that standard error.
  - 20 queries (10 and 10): standard error 0.132, 95% interval about plus or minus 0.26, smallest reliably seen AUC about 0.87.
  - 50 queries (25 and 25): 0.083, plus or minus 0.16, about 0.73.
  - 100 queries (50 and 50): 0.058, plus or minus 0.11, about 0.66.
  - 500 queries (250 and 250): 0.026, plus or minus 0.05, about 0.57.
- Exact binomial (Clopper-Pearson) bounds for example sizes, computed for this review: if a threshold hides 0 of n answerable queries, the one-sided 95% upper bound on the true hidden rate is 13.9% for n = 20, 5.8% for 50, 3.0% for 100 and 0.6% for 500 (with 1 hidden: 21.6%, 9.1%, 4.7% and 0.9%). If a detector says "nothing" on 5 queries and all 5 are right, the 95% lower bound on its precision is only 0.55 (10 of 10: 0.74).
- To compare two signals on the same queries, resample queries with replacement at least 2,000 times and recompute both AUCs each time, rather than comparing two separate intervals. This is standard practice; no source for it was read in this pass.

## 5. Considered and set aside

From the lens pass:
- Classic pre-retrieval QPP (clarity, IDF-based): predicts ranking quality across a collection, not whether an answer exists in a small store of short notes in one vocabulary. Not fetched; still unread.
- NQC and WIG (Shtok, Kurland, Carmel, ICTIR 2009 and TOIS 2012, per web search): score-spread predictors, covered by L1's feature set (standard deviation, gap), so test them there.
- Coherence QPP for dense retrieval (Vlachou and Macdonald, ICTIR 2024): could be one feature in L1 (see U4).
- OOD detection on dense retrievers: empty queries in a one-subject store are in-domain, so detectors aimed at off-topic queries do not fit.
- Anisotropy correction or whitening of embeddings (see [part 4](04-embedding-geometry.md)): may lift cosine contrast; lower priority than L1 and L2. No paper fetched.

From the full-text pass:
- Distribution-Free Uncertainty Quantification for Continuous AI Agent Evaluation (arXiv 2605.19779, read in full, [PDF](https://arxiv.org/pdf/2605.19779)): conformal intervals for agent leaderboard scores; no retrieval and no sample-size rule (its own power note: 0.38 at n = 11, above 0.90 at n = 35).
- U2 kept as resolved, not as a lead (needs a generative reranker). U9 and U6 kept as resolved items that set expectations, with no test of their own.
- Detecting Non-covered Questions in Frequently Asked Questions Collections (Springer 2017, seen only as a search result): close to the problem (a closed set of answers, is the question covered) but behind a publisher page; not opened. **Open lead**, worth a later look.
- Seen only as titles in search results and not opened, as they point at generation-side abstention, agent search or knowledge graphs rather than a detector beside search: Guaranteeing Faithful Evidence Extraction in Speculative RAG (arXiv 2609.10046), Over-Searching in Search-Augmented Large Language Models (arXiv 2601.05503), When to Speak, When to Abstain: Contrastive Decoding with Abstention (arXiv 2412.12527), DeclineCraft (arXiv 2610.28340), Adaptive Retrieval, Selective Answers: Evaluating Conformal Factuality in Agentic RAG (arXiv 2610.34872), CHASE: Conformal Heuristic Search for Multi-hop Evidence Retrieval on Knowledge Graphs (arXiv 2612.09862), Optimal Re-Ranking Depth (arXiv 2611.05908).
- Classic sources not re-fetched: DeLong's paired AUC test and the Mann-Whitney null variance, used only as standard formulas.

## 6. Still unverified

- Roitman (SIGIR 2019): only the publisher's abstract record was read; no formula from it is used.
- L1's journal name (TMLR): the review line and date fit, but the journal name was not seen.
- Whether the ICTIR 2024 coherence paper matches the 2310.11405 preprint in method and numbers: only the preprint was read.
- QPP-GenRE's journal year (2024 in the PDF, 2025 on the lens page).
- Dense-QPP (N1) table numbers: column alignment not checked by the fetch tool.
- The Learn then Test appendix of N9 was not read.
- L1 venue (TMLR) and the r = 0.73 figure were first seen only in web-search summaries; r is now confirmed (U11).
- Pacing: three requests to arxiv.org may have come less than a second after another request to that site (the fetches of arXiv 2609.22056 (N7) and 1705.08500 (N8) here, and one in the lens 1 full-text pass). All other requests were paced.

## 7. Follow-up jobs suggested by the lens pass

These were listed as self-contained jobs; they stay open:
1. Given a table of labeled queries with their top-10 reranker and BM25 scores, fit leave-one-out abstainers with L1's features and report AUC, a bootstrap 95% interval, and precision at zero hidden answers.
2. Write and blind-test a "sufficient context" judge prompt (L2) on query-plus-top-5 bundles, without seeing the labels, and score it afterwards.
3. Compute a split-conformal or PAC threshold (L3, TRAQ) from known-answer queries' true-target scores and state the guarantee in plain words for the calibration sizes available (see N9 for what small sizes allow).
