# AI memory literature review, part 3: stale, superseded and contradicting memories

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

Part of a four-lens review of research that could help a retrieval-based AI memory system (a store of short, dated text facts that an assistant searches before it answers). See [README.md](README.md) for how the review was run. This page covers one problem: a newer fact replaces an older one, but nothing links the two, so search may still return the old one as if it were current. Nothing on this page was tested on real data; every "test idea" is a proposal.

**Words used below.**
- **Superseded fact**: an older fact that a newer one replaces ("the server moved to port X" replaces "the server is on port Y"). **Refinement**: a newer fact that adds detail while the old one stays true. **Contradiction**: two facts that cannot both be true, where one was wrong from the start.
- **Write time / read time**: when a fact is stored, versus when the store is searched.
- **Sidecar**: a separate file of links and dates kept beside the facts, so nothing in the facts themselves is edited or deleted.
- **Embedding / cosine**: a list of numbers that stands for a text's meaning; cosine similarity compares two of them (1 means the same direction).
- **LLM**: a large language model. **Judge**: a model asked to label something, here "does B replace A?".
- **AUC**: the chance that a random true case scores above a random false case (0.5 means no signal).
- **LongMemEval, LoCoMo**: public benchmarks for long-term memory in chat assistants.
- **Hedges' g**: an effect size, the gap between two group averages measured in standard deviations, with a small-sample correction.
- **I² (written I^2 below)**: the share of the spread in results across studies that comes from real differences between them rather than chance (0% to 100%).

## How this lens was searched and checked

- **Lens pass (abstracts only).** One bounded search of the OpenAlex works index (21 requests, at least 3.5 seconds apart), covering both machine memory and human memory research. Titles and abstracts were read; no full papers. It produced 12 leads, a list of explanations, 22 set-aside entries and an unverified list.
- **Full-text pass.** Each lead was then fetched in full where possible, through an automated reading step, so long passages and numbers were extracted automatically rather than always quoted word for word, and only some were checked again at the source (see [README.md](README.md)). Requests went no faster than one per second per site. Result: 8 leads read in full (leads 2 to 7, 10, 12), 4 from the abstract only (leads 1, 8, 9, 11); 2 supporting papers read in full; 12 unverified items resolved (6 confirmed, 4 corrected, 2 still unverified); 5 new papers found and read in full; 4 full texts could not be opened (Reverie on Zenodo, and the paywalled Hupbach 2009, Szmalec 2011, Tse 2007).
- **Later source check.** Every arXiv id and every non-arXiv link in the review was checked once more (see [README.md](README.md)). From this page, five links could not be reopened in that check: the CORE copy of Murayama et al. 2014 (lead 10), the index page for Reverie (lead 1), PubMed 19468955 (lead 8), the Nature PDF (lead 12) and the Edinburgh record (lead 11); they are listed again under "Still unverified" below.

## What the full-text reading adds across leads

Several papers point the same way: for stale facts, retrieval is not the bottleneck, so fixes belong beside search rather than in its ranking.
- HoH (lead 5, Tables 2 and 3) finds outdated passages retrieved about as often as current ones, and rerankers or time decay could not remove them without also losing current ones.
- Suggested Change (new paper 5) finds that retiring a fact on raw cosine alone fires on 21.3% of near-duplicate same-session controls: a similarity score cannot separate "similar" from "useful".
- STALE (new paper 4, Table 3) finds, for the LightMem memory system, that the newer fact was already retrieved in 77.5% of cases where the answer still used the older one.
- RoMem (lead 3, Table 7) reports a retrieval gain that did not change answer F1 (a score of answer accuracy).

## Leads

Each lead gives the lens note (from the abstract), the test idea it suggested, and then what the full-text pass confirmed, changed or dropped.

### 1. Reverie: A Two-Layer Architecture for Persistent AI Memory and the Saturation of LongMemEval

Waleed Abdullah, 2026, Zenodo preprint. https://doi.org/10.5281/zenodo.18943821

**Lens note.** With perfect retrieval, the same answer model scores almost as well as the full system, so the architecture adds only about 1.2 points on LongMemEval, and that gain sits in the knowledge-update and multi-session categories, where tracking replacements matters. Replacement is detected by an LLM confirming a candidate at write time; the build removed weight decay, contextual embeddings and LLM-declared links.

**Test idea.** Take candidate pairs where a newer fact seems to replace an older one; have a local model answer "does B replace A? yes / no / partial" with both texts shown; hand-check a small sample; compare the precision of a wording rule alone against the rule plus the model check.

**Full-text pass.** Full text **not opened**: Zenodo (https://zenodo.org/records/18943821) and doi.org were refused by the reading tool's own rate cap, so no further tries were made. The abstract was read on an index page (https://synapsesocial.com/papers/W7134845367, dated 10 March 2026), which links the full text as https://doi.org/10.5281/zenodo.18943822, a sibling Zenodo id (Zenodo gives one id per version and one for all versions, so either may be right).
- Method (abstract only): layer one stores raw conversation without loss; layer two extracts facts and uses "LLM-confirmed supersession detection" for updates; both use combined vector and keyword search; an LLM writes the answer. Four further layers, weight decay, contextual embeddings and LLM-declared links were removed during an iterative build. Candidate generation and the prompt are not given.
- Numbers (abstract): 94.6% on LongMemEval (500 questions, a commercial model as judge); an oracle run with perfect retrieval and the same commercial answer model scores 93.4%; the 1.2-point gain is concentrated in knowledge-update and multi-session. No per-category numbers, no ablation numbers, no precision for the replacement step.
- Verdict: **supported with a change** (from the abstract plus new paper 5). The abstract confirms a model-confirmed replacement step but gives no accuracy. The change comes from new paper 5: a yes/no judge caught 93.1% of true replacements but also retired 39.2% of cases that only hinted at a change, while a three-way prompt written from an explicit contract (SUPERSEDED / NEEDS-CONFIRMATION / COMPATIBLE, retire only on SUPERSEDED, show the old fact's own text) cut that to 15.5%. So use those three answers and that contract, add control pairs (each newer fact paired with its most similar older fact that is not the target), and report three rates (caught, retired too early, retired wrongly) rather than precision alone. Hand labels must come from a person, not from the judging model.

### 2. Immune Memory: Contradiction Filtering at Write Time for Long-Term LLM Agents

Vladislav Tishkov, 2026, preprint (position paper). https://doi.org/10.24108/preprints-3116872

**Lens note.** Treats admission as separate from storage and retrieval: each incoming statement is routed ADMIT, QUARANTINE or REJECT by a consistency signal against current memory. Gives a contradiction taxonomy and a quarantine metadata schema, but no implemented signal and no results.

**Test idea.** Replay candidate pairs in date order through a three-way gate (link now / flag for review / pass) and count how many land in "flag"; that is the review queue a sidecar would create per week.

**Full-text pass.** Full PDF read at https://preprints.ru/files/6361 (the DOI redirects to https://preprints.ru/article/5176). Dated 2 November 2026; not peer reviewed.
- Method (the paper leaves the signal, judge prompt and thresholds out as engineering details):
  1. Before a statement is committed, fetch existing memory items by meaning similarity (number of items not given).
  2. Compute a consistency signal between -1 and 1 as a weighted sum of a text part (negation markers, antonyms, modal words), a number part (number and date differences) and a source part (source and time-label consistency). Weights and part functions are not given.
  3. High signal: admit without a judge. Low: reject. Middle ("uncertainty zone"): call an outside judge, which returns a verdict and a confidence; the judge is used only for sources marked as not authoritative.
  4. Route to ADMIT, QUARANTINE or REJECT. Quarantined items are kept but left out of search by default ("Quarantine is not deletion").
  5. Taxonomy (Table 1) with default policies: lexical negation (reject or quarantine); number mismatch (quarantine and verify); temporal staleness, for example "X is CEO" in 2020 versus 2024 (treated as replacement, not conflict); source disagreement (quarantine and judge); partial overlap, "in Paris" versus "in France" (admit, not a conflict).
  6. Quarantine fields: source, timestamp, conflict_with, conflict_type, sigma (the signal), judge_verdict, status (quarantined, superseded or released), reviewer_note.
- Numbers: none. It proposes a LoCoMo protocol with injected contradictions and metrics (contradictions left in memory, recall of non-contradicting facts, write latency, false quarantines, false quarantines later released, false admissions) but runs nothing. It also says the mapping from signal or verdict to "replacement" rather than "conflict" is not specified.
- Verdict: **supported with a change.** The paper backs a three-zone gate with a cheap signal first and a judge only in the middle, and it treats staleness as replacement rather than an error to reject. Change: a gate that never rejects a write maps the zones to link / pending review / pass; build the signal from the two parts that can be computed on plain text facts (changed numbers, dates, versions; negation and "no longer / replaced / instead" words); set both thresholds on a hand-labeled sample, since the paper gives none; keep the paper's metadata fields in the sidecar.

### 3. Time is Not a Label: Continuous Phase Rotation for Temporal Knowledge Graphs and Agentic Memory (RoMem)

Weixian Waylon Li, Jiaxin Zhang, Xianan Jim Yang, Tiejun Ma, and a fifth author (see below), 2026, EMNLP. https://doi.org/10.18653/2026.emnlp-main.437

**Lens note.** Learns a per-relation "volatility" score from the relation's text embedding: changing relations ("president of") should be overtaken by newer facts, lasting ones ("born in") should not. Old facts are pushed out of phase rather than deleted. The abstract says plain recency sorting buries old but permanent knowledge.

**Test idea.** Tag each fact by a rough "volatile topic" label (live values, versions, status) versus design decisions, and check whether true replacements concentrate in volatile topics; if so, gate the detector by topic volatility.

**Full-text pass.** Read at https://aclanthology.org/2026.emnlp-main.437.pdf; landing page https://aclanthology.org/2026.emnlp-main.437/ ; also on arXiv as 2604.11544 (seen in a search result only). The landing page lists five authors, the fifth as Steven Y. Guo (its citation metadata says Yiwen Guo). EMNLP 2026, pages 10038 to 10061. The DOI as printed is the one the Anthology page displays and it resolves; a "v1" form failed.
- Method (a temporal knowledge graph stores facts as head, relation, tail triples with times):
  1. Extract (head, relation, tail) facts from each episode, each with a valid time and an observation time. Memory only grows, so contradicting facts coexist.
  2. "Semantic Speed Gate": a number between 0 and 1 per relation, from a small neural network over the embedding of the relation's words. Encoder and network sizes are not named.
  3. Gate pretraining on ICEWS05-15 (a political events graph): group triples by (head, relation) slot; keep slots with at least 3 observations and a "functional ratio" of at most 0.5; up to 256 adjacent observation pairs per slot; label 1 if the tail changed between them. Predict p_change = 1 - exp(-theta) with theta = gate value times a constant times the time gap; class-weighted cross-entropy, 100 epochs, learning rate 5e-4, batch 64; then freeze. The constant's value is not given.
  4. Rotation angle = a learned global time scale (start 1/86400) times the gate value times time times a frequency term (base starting at 10,000, k = 3 complex parts, after ChronoR) (Equation 1).
  5. Entities are complex vectors rotated by that angle (Equations 2, 3); the fact score sums inner products of rotated head and tail (Equation 4). A wrong time shifts the phase and lowers the score without shrinking the vector.
  6. Phase two: freeze the gate, train embeddings on the target graph with a triple loss plus a time-contrastive loss (weight 0.5), kernel width on a schedule from 0.5 to 0.02 years.
  7. Agent memory: start from HippoRAG's candidates (dense similarity plus personalized PageRank); final score = meaning score times (1 + 0.3 times graph score). It cannot add facts missing from HippoRAG's pool.
- Numbers: ICEWS05-15 MRR 72.6 versus 68.4 for plain ChronoR (Table 1). MultiTQ with a small commercial model MRR 0.203 to 0.337 (Table 2a). Ablation (Table 3): full 0.3371; one shared speed for every relation 0.1044; discrete timestamp lookup 0.0452. LoCoMo Recall@10 0.815 to 0.857 (Table 2b) but answer F1 0.457 versus 0.457 (Table 7). Learned volatility examples (Table 10): "consult" 0.87, "cooperate militarily" 0.09; unseen relations scored from text alone: "met with" 0.71, "CEO of" 0.44, "capital of" 0.36, "citizen of" 0.17; the authors call these qualitative, not calibrated. (MRR, mean reciprocal rank: the average of 1 over the rank of the right answer.)
- Recency: there is no recency-sorting experiment; the "recency buries permanent facts" point is an illustration only.
- Data and models: ICEWS05-15, MultiTQ, LoCoMo, DMR-MSC, FinTMMBench; a small commercial model and LLaMA-3.1-70B. Using the gate on free-text facts without a graph is not discussed.
- Verdict: **supported with a change.** The strongest result is that one speed for all relations fails (MRR 0.337 to 0.104), which backs per-kind volatility. Change: fit the paper's own change model instead of a yes/no tag, p(replaced within a time gap t) = 1 - exp(-a times t), with a per topic tag (or a tiny logistic model on the fact's embedding), labels from known replacement pairs, and use a as a prior on the detector's threshold. The paper shows this only on relation triples, so the transfer to free text is an assumption.

### 4. From Recall to Forgetting: Benchmarking Long-Term Memory for Personalized Agents (Memora, FAMA)

Md Nayem Uddin, Kumar Shubham, Eduardo Blanco, Chitta R. Baral, 2026, Findings of ACL. https://doi.org/10.18653/v1/2026.findings-acl.1337

**Lens note.** Introduces Forgetting-Aware Memory Accuracy (FAMA), which penalizes relying on obsolete or invalidated memory. Six memory agents often reused invalid memories and failed to reconcile changing ones.

**Test idea.** Add a FAMA-style penalty to a retrieval benchmark: count how often a ranker puts a fact whose newer replacement exists above that replacement in the top 10.

**Full-text pass.** Read at https://aclanthology.org/2026.findings-acl.1337.pdf (the tool read the first 100,000 of 120,000 characters; the rest is appendices).
- Method (Section 4.2): for each question, write "memory presence" criteria (current facts the answer must use) and "forgetting absence" criteria (outdated or deleted facts it must not use), from a recorded trace of the memory state before and after each simulated session. Three LLM judges (three commercial language models) vote on each criterion. MPA = share of presence criteria met; FAA = share of absence criteria met; lambda = forget count over all criteria; FAMA = max(0, MPA - lambda times (1 - FAA)), scaled to 0 to 100 per task.
- Numbers: Table 5 (presence score, FAMA penalty in brackets; weekly / monthly / quarterly), for example LangMem 173.0 (-23.0), 132.2 (-31.1), 127.4 (-43.4); Mem-0 119.4 (-10.4), 78.6 (-21.3), 72.7 (-12.3). Section 5: the average penalty grows from 18.2 (weekly) to 29.5 (quarterly). Section 6: 16 of 25 recommendation errors (64%) of the best agent came from outdated memory not being forgotten. Judges agree with humans 88.3% on 100 criteria; agreement between judges (kappa) above 0.80. No overall "reuse of invalid memory" rate, and no test of whether a model can judge "does B replace A".
- Data and models: 10 personas, 155 / 615 / 1,991 sessions each, 600 questions; agents A-Mem, LangMem, Mem-0, MemoBase, MemoryOS, Nemori (a small commercial model answering); LLMs: three commercial models and Qwen3-32B. The authors say "Memora should be viewed as a lower bound", since real use adds implicit updates and conflicting signals.
- Verdict: **supported with a change.** FAMA scores answers, not rankings. A ranking version: per query, MPA = share of known-helpful facts in the top 10; FAA = share of known-replaced facts in the top 10 that sit below their replacement (1 if none appear); lambda and FAMA as above. Expect few queries to touch replacement pairs, so report how many it applies to.

### 5. HoH: A Dynamic Benchmark for Evaluating the Impact of Outdated Information on Retrieval-Augmented Generation

Jie Ouyang, Tingyue Pan, Mingyue Cheng, Ruiran Yan, 2025, ACL. https://doi.org/10.18653/v1/2025.acl-long.301

**Lens note.** Builds outdated / current pairs with token-level differences plus an LLM pipeline. Outdated passages lower accuracy and can mislead the model even when the current passage is also retrieved.

**Test idea.** Run a token-level difference between each candidate pair (and random same-topic pairs as a control); a high share of shared words with one changed number or name is a cheap replacement feature to add to a wording rule.

**Full-text pass.** Read at https://aclanthology.org/2025.acl-long.301.pdf.
- Method: (1) take monthly Wikipedia snapshots (2024-06-01 to 2024-11-01), drop articles under 200 characters; (2) split old and new versions into sentences and run a Myers diff to find changed sentence pairs; (3) filter out pronoun-only changes, spelling fixes (edit distance under 2 unless a number changed), frequent style swaps and pure additions or deletions; (4) mark added and deleted tokens and pass the pair to Qwen2.5-0.5B with a classification head, fine-tuned on about 2,000 hand-labeled pairs (about 400 real changes), to decide whether the fact really changed; (5) Llama-3.1-70B-Instruct writes a question whose old and new answers conflict, then an LLM review checks it (up to 3 retries); (6) repeat monthly; index all versions in Elasticsearch with BM25 (a keyword ranking formula) plus a time decay.
- Numbers: Table 2, without time decay outdated passages are found slightly more often than current ones in the top 5 (0.8837 versus 0.8707); time decay cuts outdated hits (0.4950) but also current ones (0.7023). Table 3, rerankers and other embedders leave outdated hits at about 0.53 to 0.57; in the paper's words, "better retrievers also retrieve more outdated passages". Table 15, temporal retrievers: MRAG cuts outdated hits from 0.5507 to 0.0574 but current hits from 0.7312 to 0.3183. Tables 4 and 5 (Llama 70B): one outdated passage beside the current one drops the score from 89.12 to 67.00 and raises the harmful rate from 4.12% to 14.13%. Table 18: an outdated passage with no current one gives harmful rates of 71% to 83%. The abstract's "at least 20%" does not match any single table cell.
- Data and models: 96,124 question-answer pairs and 219,463 documents (Table 10; Table 8 says 101,253); evaluation set 10,000; bge-base-en-v1.5, bge-m3, bge-reranker-v2-m3; Qwen2.5-7B, Llama-3.1-8B and 70B, a commercial model on 1,000; Llama-3.1-70B judge (about 99% F1 against manual labels, Table 13). Limitation: outdated text comes mainly from older versions of the same article, so the pairs are very similar.
- Verdict: **supported with a change.** The paper uses a diff only on pairs already aligned as two versions of one sentence, and it still needed filters plus a trained classifier (only about 400 of about 2,000 hand-labeled diffs were real changes). Change: compute shared-word share and changed-number or name flags, apply HoH's filters, and report the feature's AUC separately on replacements and refinements, since a diff cannot tell those apart. The paper also supports keeping fixes out of the ranker (Tables 2, 3, 15).

### 6. Zep: A Temporal Knowledge Graph Architecture for Agent Memory

Preston Rasmussen, Pavlo Paliychuk, Travis Beauvais, Jack Ryan, 2025, arXiv. https://doi.org/10.48550/arxiv.2501.13956

**Lens note.** Graphiti, a time-aware knowledge graph that keeps historical relationships rather than overwriting them, gains up to 18.5% on LongMemEval with 90% lower latency than baselines.

**Test idea.** For older facts that are still marked current although replaced, write a valid-until date (the newer fact's date) in a sidecar only, never deleting, and count how many missed queries would then show the newer fact alongside.

**Full-text pass.** Read at https://arxiv.org/pdf/2501.13956.
- Method (update path):
  1. Two timelines: one for when events happened, one for when the system took data in. Each edge (fact) has four timestamps: created and expired (when the system wrote or invalidated it) and valid and invalid (when the fact held true); the extraction prompt names them valid_at and invalid_at.
  2. Entity matching: extract entities with the last 4 messages as context; embed each name (1024 dimensions, BGE-m3); search existing names by cosine and full text; an LLM decides whether it is a duplicate.
  3. Fact matching: embed the new fact, search edges between the same two entities, and an LLM returns whether it duplicates an existing edge.
  4. Invalidation: an LLM compares new edges with related existing ones; for contradictions that overlap in time it sets the old edge's invalid time to the new edge's valid time, and new information always wins. Old edges are kept (the paper calls the graph "non-lossy"). Candidate counts, the search used and the prompt are not given.
- Numbers: Table 2 LongMemEval, a smaller commercial model 55.4% to 63.8%, a larger one 60.2% to 71.2%; latency 31.3 s to 3.20 s and 28.9 s to 2.58 s; context 115k to 1.6k tokens. The "18.5%" does not reproduce exactly (60.2 to 71.2 is 18.3% relative). Table 3, knowledge-update questions: the larger model 78.2% to 83.3%, but the smaller one 76.9% to 74.4% (a drop). DMR (Table 1): 94.8% versus 94.4% full context. No accuracy is reported for the invalidation step.
- Verdict: **supported with a change.** The paper backs the data model (close the old fact's validity at the new fact's date, keep the old fact). Change: store two dates per link as Zep does (valid-until on the fact's own timeline, and when the link was written), and write links only for pairs a confirm step accepts, since Zep's own knowledge-update result went down with the smaller model and the step's accuracy is unreported.

### 7. Knowledge Conflicts for LLMs: A Survey

Rongwu Xu, Zehan Qi, Zhijiang Guo, Cunxiang Wang, 2024, EMNLP. https://doi.org/10.18653/v1/2024.emnlp-main.486

**Lens note.** Splits conflicts into context against the model's memory, conflicts between retrieved texts ("inter-context"), and conflicts inside the model's memory. A fact store where two retrieved facts disagree has the inter-context kind.

**Test idea.** Hand-label a small hand-checked sample of candidate pairs as true replacement, refinement (both true) or contradiction (one is wrong) to size each class before choosing a detector.

**Full-text pass.** Read at https://aclanthology.org/2024.emnlp-main.486.pdf (first 100,000 of 108,472 characters; the rest is references).
- Content: Section 3.1 names two causes of inter-context conflict, misinformation and outdated information. Section 3.3 surveys detection: fine-tuned Sentence-BERT contradiction scores (Hsu et al. 2021), XLM-RoBERTa contradiction models with linguistic features (Pielka et al. 2022), LLM plus tools (FacTool), LLM weak labels (Leite et al. 2023), a trained discriminator plus prompting a commercial model (Hong et al. 2023; fine-tuning most promising), and answer consistency across passages (Weller et al. 2022). Section 3.2 reports that language models find contradictions hard to spot, citing Li et al. (2023a) for low average accuracy, especially on subjective contradictions (no figure in the survey). Section 2.3 points to Zhang and Choi (2023), new paper 1 below.
- Numbers: none for detecting conflicting passage pairs.
- Verdict: **supported with a change.** The survey supports treating the problem as inter-context conflict caused by outdated information, and its warning that models detect contradictions poorly is a reason to hand-label before trusting a model check. It offers no scheme for replacement versus refinement. Change: add a fourth class (false positive or unrelated) and split contradiction into "outdated" and "wrong when written", matching the survey's outdated versus misinformation split.

### 8. Episodic memory reconsolidation: Updating or source confusion? (human memory)

Almut Hupbach, Rebecca L. Gomez, Lynn Nadel, 2009, Memory. https://doi.org/10.1080/09658210902882399

**Lens note.** New items were folded into an old memory only when people were reminded of the old episode before learning the new one, and errors ran one way (new into old). Updating needs the old memory reactivated at the moment of learning.

**Test idea.** At write time, search the top 5 older facts for the new text (a "reminder") and measure how many known replaced facts appear there; if most do, a write-time reminder step plus a link prompt catches most replacements.

**Full-text pass.** Full text **not opened** (Memory 17(5):502-510, paywall). Abstract read at https://pubmed.ncbi.nlm.nih.gov/19468955/ (this page later showed a bot check during the source check, so its content was not seen again). People learned one set of objects, then a second set a day later, with or without a reminder of the first; reminded people wrongly put second-set objects into the first set but rarely the reverse, which the authors read as true updating rather than source confusion. No numbers in the abstract.
- Related, read in full: Lee, Nader, Schiller 2017, "An update on memory reconsolidation updating", Trends in Cognitive Sciences 21(7):531-545, https://pmc.ncbi.nlm.nih.gov/articles/PMC5605913 . To make an old memory open to change, a mismatch with what was expected is needed when it is recalled; recall alone was not enough in one human study. The old memory is described as updated, not erased.
- Verdict: **supported with a change**, as an analogy only (neither paper tests a text store). The reminder step is the right first stage, but a reminder alone does not trigger updating; a mismatch is needed. Change: measure reminder recall at top 5, then apply a mismatch check (changed number or name, negation, or the three-way model verdict) only to the reminded facts, and report how many pairs survive both stages. Engineering systems read in this pass work the same way: Zep searches existing edges then asks a model; Mem0 fetches the 10 most similar memories then asks a model.

### 9. Control of interference during working memory updating (human memory)

Arnaud Szmalec, Frederick Verbruggen, Andre Vandierendonck, Eva Kemps, 2011, Journal of Experimental Psychology: Human Perception and Performance. https://doi.org/10.1037/a0020365

**Lens note.** Continuous updating stops items binding strongly to their context, which raises proactive interference (old items intruding on new ones).

**Test idea.** Check whether topics with many facts written in a short span ("bursty" topics) hold a larger share of unlinked replacement pairs than calm topics; if so, run the detector more often on them.

**Full-text pass.** Full text **not opened** (37(1):137-151, paywall; the university repository record has no file). Abstract read at https://research.dial.uclouvain.be/entities/publication/f6e7c2f0-2f8f-4a0c-a4f1-92494215e71d . Four n-back experiments (say whether the current item matches the one n steps back): competition between a familiarity process and a context-sensitive recollection process; items only related in meaning also interfere; interference triggers a shift toward recollection. No numbers.
- Verdict: **not supported by the paper.** It studies a seconds-long laboratory task, with nothing on bursts of fact writing over days. The test is cheap and can still be run as plain description of a store, but it has no footing here. **Dropped as a lead.**

### 10. Forgetting as a consequence of retrieval: A meta-analytic review of retrieval-induced forgetting (human memory)

Kou Murayama, Toshiya Miyatsu, Dorothy R. Buchli, Benjamin C. Storm, 2014, Psychological Bulletin. https://doi.org/10.1037/a0037505

**Lens note.** Recalling some items lowers later access to related competitors; the review weighs inhibition against other accounts. Design analogy: when a newer fact is retrieved and used, related older competitors could be demoted in a sidecar, not deleted.

**Test idea.** Offline, demote the older fact after its replacement has been retrieved once, and count rank changes on a set of missed queries.

**Full-text pass.** Read the accepted manuscript at https://core.ac.uk/download/42148921.pdf (tables not included in that copy; first 100,000 of 120,000 characters). The University of Reading copy showed a bot check and was not used. The CORE link returned an error in the later source check.
- Method: database search to August 2012; 143 papers, 512 samples, 759 effect sizes (Hedges' g, positive = forgetting of unpracticed related items); random-effects model.
- Numbers (from the text): overall g = 0.35 (95% interval 0.32 to 0.38), heterogeneity I^2 = 63.0%. Output interference not controlled g = 0.50; controlled g = 0.22. Independent-cue tests g = 0.16. Restudy instead of recall g = 0.07 (interval -0.03 to 0.17), so re-exposure alone gives no reliable forgetting. Impossible recall attempts still gave g = 0.28. Delays of 24 hours or more g = 0.09. The authors conclude the results "largely supported inhibition accounts, but also provided some challenging evidence".
- Verdict: **not supported by the paper.** The effect is modest, depends on the competitor interfering during recall, and mostly fades after a day for text materials; nothing argues for a demotion rule in a store. It is also a ranking change, which this review kept out of scope (ranking changes were left to a separate trial). **Dropped as a lead**; kept as a note for a ranking trial only.

### 11. Schemas and Memory Consolidation (animal memory)

Dorothy Tse, Rosamund F. Langston, Masaki Kakeyama, Ingrid Bethus, Spooner, Wood, Witter, Morris, 2007, Science. https://doi.org/10.1126/science.1135935

**Lens note.** New associations consolidate very quickly when an existing schema (a framework of prior knowledge) fits them. Analogy: a new fact that fits an existing topic cluster is the likely updater of something in that cluster.

**Test idea.** Restrict the replacement search to facts sharing the same topic tag and entity words, and compare candidate recall with an unrestricted search.

**Full-text pass.** Full text **not opened** (Science 316(5821):76-82, paywall). Abstract read on the University of Edinburgh record (https://www.research.ed.ac.uk/en/publications/schemas-and-memory-consolidation/ ; this record returned an error in the later source check). Rats learned flavor-place pairs until a schema formed; new pairs learned in one trial were assimilated quickly and no longer needed the hippocampus once the schema existed. No numbers in the abstract. The lens page listed four authors; the full list is eight.
- Verdict: **not supported by the paper.** It is about how fast new memories settle, not about finding which old item a new one updates. Engineering support exists elsewhere: Zep searches only edges between the same two entities, and CUPMEM in STALE (new paper 4) builds its candidate set from the same slot, slots affected by it, and a global top-k, unioned. Change if run: compare restricted, unrestricted and their union, as CUPMEM does.

### 12. Organizing memories for generalization in complementary learning systems

Weinan Sun, Madhu Advani, Nelson Spruston, Andrew M. Saxe, Fitzgerald, 2023, Nature Neuroscience. https://doi.org/10.1038/s41593-023-01382-9

**Lens note.** Asks why the brain should not copy every memory into long-term knowledge: memorizing and generalizing trade off, so only predictable parts should be consolidated.

**Test idea.** Separate facts into one-off events versus standing rules and live values; check whether replacement pairs are almost always of the second kind, so the detector can skip event facts.

**Full-text pass.** Read at https://www.nature.com/articles/s41593-023-01382-9.pdf (this page later showed a bot check during the source check). PubMed lists five authors (the lens page listed four).
- Method: a "teacher" linear network with noise makes examples; a "student" linear network (standing for the neocortex) learns from them; a "notebook" network (standing for the hippocampus) stores each example once and replays it. Predictability is the teacher's signal-to-noise ratio. The proposed rule (Go-CLS) stops consolidation when more would hurt generalization, judged by early stopping, an estimate of signal-to-noise, or initial learning speed.
- Findings: with noisy teachers, full consolidation overfits (Figure 2a, c, e); stopping at the best point gives near-best generalization while the notebook still recalls items (Figure 2b, d, f); the best amount of consolidation falls as predictability falls (Figure 2g, h); overfitting peaks when the number of memories is about the student's number of weights (Figure 4). Core claim: "memories only consolidate when it aids generalization". Simulated linear networks only.
- Verdict: **not supported by the paper.** Its criterion is predictability, not event versus rule, and it says nothing about which items get replaced. Better footing for the same test: RoMem (lead 3, per-relation volatility) and Zhang and Choi 2023 (new paper 1, predicted fact duration). **Dropped as a lead**; the test idea moves to those two papers.

## Supporting paper: a wording rule on the newer fact alone is a shortcut

**Hypothesis Only Baselines in Natural Language Inference.** Adam Poliak, Jason Naradowsky, Aparajita Haldar, Rachel Rudinger and others, 2018, *SEM. https://doi.org/10.18653/v1/s18-2023

**Lens note.** In natural language inference (deciding whether one sentence follows from, contradicts or is neutral to another), cues in the second sentence alone predict the label above chance on many datasets. A wording cue in the newer fact alone is the same shortcut: it predicts "something changed" without checking the older fact.

**Full-text pass.** Read at https://aclanthology.org/S18-2023.pdf. Method: drop the first sentence; 300-dimension GloVe vectors, BiLSTM encoder with max pooling, small classifier. Numbers (Table 2): beats the majority class on 6 of 10 datasets; SNLI 69.00 versus 34.28; SPR 86.57 versus 65.44; MNLI 55.52 versus 35.45. Figure 3: single words carry labels, for example "Nobody" predicts contradiction (score 1.00, 52 times); negation words are among the top cues. **Confirmed.** Test this suggests: train or prompt a "newer fact only" classifier and a "both facts" classifier on hand-labeled pairs; the gap between them is what the older fact adds. If the gap is near zero, a wording rule is as good as a pair check.

## What these papers suggest about common failures

These are the lens pass's explanations, rewritten as general points; none was tested on a real store in these papers.
- **Embedding search struggles to tell an old version of a fact from its replacement.** Both versions sit close in meaning space, so cosine cannot choose between them (RoMem, lead 3). The full-text pass corrected the support: the recency part is an illustration only; what RoMem shows is that one shared change speed for all relations fails (MRR 0.3371 to 0.1044, Table 3). Copied text, such as a note that repeats the old fact's words, is easier for cosine to catch.
- **A high top similarity says "something similar is stored", not "something useful is stored"**, in a store full of near-duplicate versions (HoH, lead 5). The full-text pass confirmed it (Table 2, outdated passages found in the top 5 at 0.8837 versus 0.8707 for current ones; rerankers leave 0.53 to 0.57).
- **A wording rule on the newer fact alone has false positives** (Poliak et al., above; confirmed).
- **Architecture gains on LongMemEval are small** (Reverie, lead 1: about 1.2 points over an oracle run), which suggests that structure pays at write time, by tracking what replaced what, more than in ranking. Still from the abstract only.

## New papers found in the full-text pass

How they were found: new paper 1 is cited in the lead 7 survey; new paper 2 is one of the six memory agents lead 4 evaluates and reports itself against Zep; new paper 3 is a baseline HoH names for change detection; new papers 4 and 5 came from a topic search on write-time staleness detection (paper 4 cites Zep, Mem0 and the lead 7 survey; paper 5 builds on paper 4's data). Papers 4 and 5 are the two that measure how well a model judges "does B replace A".

### New 1. Mitigating Temporal Misalignment by Discarding Outdated Facts (Zhang and Choi, EMNLP 2023)

Read at https://arxiv.org/pdf/2305.14824 (Anthology id 2023.emnlp-main.879).
- Method: given a fact as a statement, predict how long it stays true. Labels come from SituatedQA, TimeQA (gaps between consecutive answers for 70 Wikidata relations) and TimePre (duration phrases mined from news). Model: append ", lasting [MASK][MASK]" to the fact, average the two mask vectors of BERT-base, one hidden layer; either a 13-way classifier over duration bins or a regressor on log seconds. Use: with time m since the fact was learned, scale confidence by the predicted chance that the duration is at least m (classifier) or by whether it exceeds m (regressor).
- Numbers: about 65% of SituatedQA facts predicted within 3 years of the truth versus 11% for an average baseline; mean absolute error 8.45 years versus 10.61 (Figure 3). Table 3: T5 calibration error 0.265 to 0.131 with the adjustment (oracle 0.116). Table 4: per-fact adjustment beats one uniform rate (0.131 versus 0.180). A commercial model prompted to abstain on possibly outdated questions abstained on 86% (95% of changed and 79% of unchanged), which the authors call over-abstention. Limitations: a small evaluation set (322 questions) and facts that may change earlier than expected.
- Test idea: for older facts with a confirmed replacement, record the days until replacement; bin them; train a small classifier on fact text or embeddings with leave-one-topic-out folds; at write time compute p(still valid) for each older neighbor and send low ones to the confirm step first. Footing: per-fact duration beat a uniform rate (Table 4), and prompting a large model alone over-abstained, so do not ask a model "is this stale?" without the pair.

### New 2. Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory (Chhikara, Khant, Aryan, Singh, 2025)

Read at https://arxiv.org/pdf/2504.19413. The lens pass had set it aside expecting another lens to cover it; none did.
- Method (update phase): an LLM extracts candidate facts from a stored summary, the last 10 messages and the new message pair; for each candidate, fetch the 10 most similar memories (embedding model not named); one function call picks ADD, DELETE (contradicts a memory), UPDATE (augments one) or NOOP. A graph variant matches entities above a similarity threshold (not given), flags conflicting relations and marks obsolete ones invalid rather than deleting them.
- Numbers (LoCoMo): temporal questions, judge score Mem0 55.51, graph variant 58.13, Zep 49.31 (Table 1); overall full context 72.90%, graph variant 68.44%, Mem0 66.88%, Zep 65.99%, best retrieval baseline about 61%; p95 latency 1.440 s versus 17.117 s (Table 2). No accuracy for the UPDATE or DELETE choice. The abstract's 26% and 91% figures do not match the tables exactly (the tool found 91.6% lower p95 latency and no 26% match).
- Test idea: run Mem0's update step as a baseline detector on candidate and control pairs, scored against hand labels. New paper 5 measured this step at 33.3% detection of true replacements, so treat it as a floor to beat. A sidecar should copy the graph variant's "mark invalid, never delete" rule, not base Mem0's DELETE.

### New 3. GrowOVER: How Can LLMs Adapt to Growing Real-World Knowledge? (ACL 2024)

Read at https://aclanthology.org/2024.acl-long.181.pdf.
- Method (labeling a new snapshot's sentence against the old one): SimCSE similarity above 0.99 means unchanged; otherwise a RoBERTa-large model fine-tuned for natural language inference labels the pair; entailment means unchanged; contradiction with similarity above the "changed" threshold, confirmed by a contradiction check from a commercial model, means changed; neutral with low similarity to every old sentence means new. The text gives 0.6 (changed) and 0.7 (new); the paper's Algorithm 3 appears to swap them. Separately, the RiLM framework trains a small head on a frozen Llama2-7B to call each retrieved document reliable, misleading or uncertain.
- Numbers: human check of 30 changed and 30 new sentences: 96.7% and 86.7% accuracy (Table 12). Retrieval-augmented F1 on changed questions 24.9 to 33.2 versus 41 to 43 on unchanged (Table 4). RiLM head about 75% accuracy on question answering, 58% on dialogue (Table 2).
- Test idea: the same cascade on candidate and control pairs: cosine near 1 means restatement; an off-the-shelf inference model labels the rest; only contradictions above a cosine cut go to the costly model check. Fit both cuts on a hand-labeled sample, since each embedder's scale differs.

### New 4. STALE: Can LLM Agents Know When Their Memories Are No Longer Valid? (Chao, Bai, Sheng, Li, Sun, arXiv 2605.06527, May 2026)

Read at https://arxiv.org/pdf/2605.06527 (first 100,000 of 117,708 characters; Appendix F with CUPMEM's schema not read).
- Benchmark: pick an attribute from a seed ontology (10 categories, 104 attributes); write a persona and an old statement; a later statement either gives the same attribute a new value (Type I, direct) or changes an upstream attribute that makes the old belief wrong (Type II, propagated); each case sits in a 50-session history (about 152K tokens). Three probes: ask directly, a task built on the stale premise, and a request whose safe answer depends on the new state. Judge agreement with humans 95.83% on 240 responses.
- CUPMEM (the proposed write-side fix): extract state-update candidates from each new session; build a bounded candidate set of old memories (same slot, slots affected by it, global top-k); an LLM labels each KEEP, STALE, REPLACE or UNKNOWN; memories are marked active or stale, and only active ones ground answers. Prompt, k and hop count not given in the part read.
- Numbers (Table 2): overall accuracy a small commercial model alone 8.7%, Mem0 8.3%, Zep 6.0%, A-Mem 5.1%, LightMem 17.8%, the best full-context commercial model 55.2%; CUPMEM on the same small commercial model 68.0%. Asked directly with both statements in view, that best commercial model is right 92.0% on direct and 69.0% on propagated changes; Qwen3.5-27B 76.0% and 42.0%. Table 3: for LightMem, the new evidence was retrieved in 77.5% of cases where answers still used the old state. No ablation of CUPMEM's parts; cost about 0.37 dollars per case.
- Test idea: when hand-labeling replacement pairs, also tag each as direct or propagated and report the model check per type. A status flag in the sidecar is better than relying on the newer fact appearing alongside (it was already retrieved in 77.5% of stale answers for LightMem).

### New 5. Suggested Change Is a Separate Test for Memory-Retirement Gates (Chen and Le, arXiv 2610.15710, December 2026)

Read at https://arxiv.org/pdf/2610.15710 (the tool reported a partly misaligned Table 1, so only numbers stated in the text are given).
- Method: a contract for an old claim and a later statement. SUPERSEDED: same subject, attribute and scope, a current or completed state, and a new value that cannot coexist with the old one, with no unstated assumptions. NEEDS-CONFIRMATION: suggests a change but needs an assumption ("if you have to write 'assuming...' to reach SUPERSEDED, the label is NEEDS-CONFIRMATION"). COMPATIBLE otherwise. Retire only on SUPERSEDED; attach the new statement as pending evidence on NEEDS-CONFIRMATION. Pairs come from STALE's 400 scenarios, split by scenario into development, test and a sealed held-out set; each scenario gives one change pair and two controls (most similar turn from another session, most similar later turn in the same session); test set 500 pairs. Gold labels: majority of three model annotators with a human fallback. Metrics: detection D (retired when SUPERSEDED), premature P (retired when NEEDS-CONFIRMATION), false invalidation F (retired when COMPATIBLE), with Wilson 95% intervals; safety bar F at most 0.05 and P at most 0.20. Gates: a cue-plus-word-overlap rule, MiniLM cosine at least 0.5, a hosted judge with a yes/no prompt that does not see the old statement, the same judge with the three-way contract prompt that does, a reasoning model, a DeBERTa-v3-large inference model, and Mem0's update step on Qwen3-8B.
- Numbers (from the text): yes/no judge D 93.1%, P 39.2% (fails the bar); three-way judge D 77.8%, P 15.5% (interval 9.6 to 24.0, passing on the point estimate only); a yes/no output with the three-way prompt and input retires 18.6% versus 17.5%, so the prompt and input, not the number of options, drive the gap (the later source check confirmed this note); reasoning model D 80.6%, P 14.6%; the inference model retires 36.1% of suggested changes and 11.3% of within-session controls; cosine retires 21.3% of within-session controls; Mem0's step D 33.3%, P 8.2%; the overlap rule detects 19.4%. No judge gate retired any of 141 same-conversation compatible items. On the held-out set the three-way gate's premature rate rose to 24.4% (did not replicate). On 25 human-labeled suggested changes the yes/no judge retired 80.0% and the three-way 48.0%, against 25.0% and 4.2% under model-majority labels: the label source changes the answer.
- Models: STALE data; two commercial language models, Qwen3-8B, DeBERTa-v3-large, MiniLM; the hosted judge's name came back from the reading tool as "Jev" and could not be checked. Code and data not yet released.
- Test idea: this is the protocol for lead 1. Use the three-way contract; for each newer fact build a same-day control and a cross-day control; report D, P and F with Wilson intervals against the safety bar; compare a wording rule alone, rule plus cosine, an inference model, and a local model with the contract. Labels must be human, since model-made labels can hide shared errors.

## Unverified items from the lens pass, as resolved

1. Reverie's precision for model-confirmed replacement: **still unverified** (full text not opened; the abstract confirms 94.6%, 93.4% oracle, the 1.2-point gain and the removed parts, and gives no precision).
2. Immune Memory reports no results: **confirmed** (full PDF read; only a proposed protocol). Fit of its quarantine schema to a real store is untested.
3. RoMem's gate needs pretraining on relation text, and a per-topic volatility proxy is an inference: **confirmed, with a correction of detail** (pretrained on ICEWS05-15 then frozen; input is only the relation's words; the paper makes no claim about free text).
4. Zep's two-timeline dates and edge invalidation were not in the abstract: **confirmed from the full text** (four timestamps per edge; old edges kept). Not stated: candidate search, prompt, accuracy.
5. The human-memory analogies in leads 8 to 12 are the lens pass's own mappings: **confirmed**; none of those papers tests a text store.
6. Doyle 1979 and Lee, Nader, Schiller 2017 had no abstract: **corrected**, both now read. Doyle, "A truth maintenance system", Artificial Intelligence 12(3):231-272, abstract at https://aitopics.org/doc/classics:CA80645E (records the reasons for each belief and revises beliefs when a finding contradicts an assumption). Lee et al. 2017 is used under lead 8.
7. The make-up of a real candidate set (replacement, refinement, contradiction, false positive): **still unverified**; only hand labels can settle it. New papers 4 and 5 shape how to label.

Other items checked while reading:

8. Lead 3's DOI looked malformed: **corrected in part**; it resolves as printed, the "v1" form does not; a fifth author added.
9. RoMem's recency claim: **corrected** (illustration only; see above).
10. HoH's finding that outdated near-duplicates are retrieved readily and distract: **confirmed** (Tables 2 to 5).
11. Poliak et al. 2018: **confirmed** (Table 2).
12. Zep's "up to 18.5%" and Mem0's headline numbers: **corrected** (18.3% relative from Table 2; Mem0's 26% not found in its tables).

## Considered and set aside

From the lens pass:
- A truth maintenance system, Jon Doyle, 1979, Artificial Intelligence, https://doi.org/10.1016/0004-3702(79)90008-0, and Truth maintenance systems for problem solving, Jon Doyle, 1977, MIT thesis, https://openalex.org/W1488207627. Tracking the reasons behind each belief is the classic answer, but a plain text fact store records no reasons; a "derived from" link would be needed first. Kept as background.
- Using truth maintenance systems. A tutorial, Stanojevic, Vranes, Velasevic, 1994, IEEE Expert, https://doi.org/10.1109/64.363270. A tutorial; no testable design beyond Doyle.
- A rational reconstruction of nonmonotonic truth maintenance systems, Charles Elkan, 1990, Artificial Intelligence, https://doi.org/10.1016/0004-3702(90)90086-f. Formal semantics; no cheap test on text facts.
- AGM Belief Revision, Semantically, Falakh, Rudolph, Sauerwald, 2025, ACM TOCL, https://doi.org/10.1145/3763234. The minimal-change principle is the right spirit (link, do not delete) but needs a logic over facts.
- Rational choice and AGM belief revision (Bonanno, 2009); Bayesian updating rules and AGM belief revision (Basu, 2018); AGM belief revision in dynamic games (Bonanno, 2011). Game-theory framing; no abstract or no fit.
- MAGMA multi-graph agentic memory (Jiang et al., 2026, ACL) and GAM hierarchical graph memory (Wu et al., 2026, ACL). Restructure the whole store; larger than a sidecar.
- Memory in the Age of AI Agents (Hu et al., 2025, arXiv survey). Broad; not specific to staleness.
- Resolving Knowledge Conflicts in Large Language Models (Wang, Feng, Wang, Shi, 2024) and Adaptive Chameleon or Stubborn Sloth (Xie et al., 2024, ICLR). Model-versus-context conflict, not conflict inside a store.
- Contradiction Detection in Financial Reports (Deusser et al., 2023); ARNLI (Al Jallad and Ghneim, 2023); e-SNLI; ESIM; TBCNN. Inference models trained on generic sentence pairs; terse technical notes differ. An off-the-shelf inference check could be a later cheap test, but these papers add no method beyond that.
- Retrieval-induced forgetting in episodic memory (Ciranni and Shimamura, 1999); A limit on retrieval-induced forgetting (Butler et al., 2001); Is retrieval-induced forgetting an inhibitory process (Williams and Zacks, 2001); Storm and Levy 2012 progress report. Covered by the Murayama meta-analysis.
- Complementary Learning Systems (O'Reilly et al., 2011, Cognitive Science), O'Reilly and Norman 2002, Kumaran, Hassabis, McClelland 2016. Nothing new for staleness.
- CLS-ER (Arani, Sarfraz, Zonooz, 2022, ICLR). Continual learning of network weights; not a text store.
- Schema papers: Audrain and McAndrews 2022; van Kesteren et al. 2010 (PNAS); Takashima et al. 2009; Genzel et al. 2017. Tse 2007 carries the idea.
- Temporal Information Retrieval tutorial (Kanhabua and Anand, 2016, SIGIR) and Time-aware approaches to IR (Kanhabua, 2012). Time-aware ranking is ranking work, out of scope here; kept for a ranking trial.
- LongMemEval (Wu et al., 2025, ICLR) and LongMemEval-V2 (2026). Built for chat assistants; the knowledge-update track is the relevant slice but needs adapting to a fact store.
- From Organizational Knowledge to AI Agent Memory (Zatuchin, 2026); LiCoMemory (2026); Agentic Memory (Yu et al., 2026); Agent Memory as Recommendation (Zhang and Sun, 2026); M3-Agent; XChronos OS. Off this lens.
- Contradictions in Context: Challenges for RAG in Healthcare (Javadi et al., 2026). No abstract fetched.
- Proactive interference papers on visual working memory (Hartshorne 2008), older adults (Hedden and Yoon 2006), emotion (Corona 2018), toddlers (Choi et al. 2018), Artuso 2016. Szmalec 2011 is the one with a design analogy.
- Lee, Nader, Schiller 2017 was first set aside (no abstract) and later read in full (lead 8). Mem0 was first set aside and later read (new paper 2).

From the full-text pass:
- When Retrieval Is Not Enough: Obsolete Facts in Agent Memory (arXiv 2610.36308; also listed at NeurIPS 2026). Seen only in a search result; not opened (five-paper limit). Its title fits this lens exactly: first in line for a next pass.
- Detection Is Not Resolution: Contextual Trust in Long-Term Memory (NeurIPS 2026 listing); Truth-Maintained Memory Agent: Proactive Quality Control for Reliable Long-Context Dialogue (NeurIPS 2025 listing). Search results only.
- TRUSTMEM (arXiv 2606.25161); Merge Without Measure: Entity Resolution and Deduplication in Six Agent-Memory Systems (arXiv 2612.15556); Agent Zero Memory (arXiv 2608.29606); MEMOIR (arXiv 2611.07631); When Does Belief-Based Agent Memory Help? (arXiv 2606.22030); Before It Persists (ICML 2026 listing); Mesh Memory Protocol (arXiv 2604.19540); MemConflict, "Evaluating Long-Term Memory Systems Under Memory Conflicts" (arXiv 2605.20926; its title was not shown in the search and was identified in the later source check). Search results only.
- Closest work cited by new paper 5 (StateAuditor, MemProbe, Supersede, ConsistencyGate, TANGLE, State-Mem) and Hu et al. 2026 on incremental multi-turn memory. Names seen only in its reference list.
- DISCERN: Preserve at Write, Resolve at Read (arXiv 2611.15729). Covered on [lens 1](01-topology.md).
- EvolvingQA (named by HoH as a character-diff baseline). Not opened; GrowOVER covers the similarity-plus-inference version, which is closer to what can be run.
- Episodic Memory Reconsolidation: An Update (Hupbach and others; search result). Not needed once Lee, Nader, Schiller 2017 was read.
- A course-site copy of Tse et al. 2007 on a university wiki. Not an author or publisher copy, so not used.

## Still unverified

- Reverie (lead 1): full text not opened; replacement precision, candidate generation, ablation numbers and per-category scores unknown.
- Hupbach et al. 2009, Szmalec et al. 2011, Tse et al. 2007: paywalled; verdicts rest on abstracts.
- Murayama et al. 2014: the manuscript copy lacks its tables; numbers are those stated in the text.
- STALE (new paper 4): Appendix F and the last 17,708 characters not read; CUPMEM's prompt, k and hop count not found.
- Suggested Change (new paper 5): Table 1 extraction misaligned; the overlap rule's premature rate could not be read; the hosted judge returned as "Jev" could not be identified.
- GrowOVER (new paper 3): whether the thresholds are 0.6 and 0.7 as in the text, or swapped as in Algorithm 3.
- Mem0 (new paper 2): embedding model and graph similarity threshold not reported.
- Memora (lead 4) and the lead 7 survey: final appendix and reference characters not read.
- RoMem (lead 3): the gate's constant and the relation-text encoder not given.
- Per-paper numbers on this page were extracted by a reading tool; the later source check re-read only the titles and links, plus a deep check of Suggested Change (see [README.md](README.md)).
- Pages that showed a bot check or an error in the later source check, so their content was not seen again: PubMed 19468955 (lead 8), the Nature PDF (lead 12), the Edinburgh record (lead 11), the CORE PDF (lead 10), and the synapsesocial index page (lead 1).
- The human-memory analogies (reminder at write time, demotion after recall, schema-restricted search, skipping event facts) are the review's own mappings; none of those papers tests a text store.
