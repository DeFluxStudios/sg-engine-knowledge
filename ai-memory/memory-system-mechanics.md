# Memory system mechanics: vector memory, hybrid search, card game bots and image sameness

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

This note explains the math and algorithms behind a few building blocks that show up when you build an AI memory system (a store of facts an AI model can search and recall) and some nearby tool problems: card game bots that cannot see the opponent's hand, and checking whether a batch of generated art all looks the same. Each idea is linked to its main paper so that debugging and tuning can start from the source. The tools that go with these ideas (search libraries, image checkers, linters) are listed in [gap-areas-resource-pack.md](../research-tools/gap-areas-resource-pack.md).

Claims are split into **Verified**, **Unverified** and **Suggestions and speculation**. "Verified" here means the paper's title, authors and ID were checked from web search summaries on 18 Dec 2026, not by reading the full paper (see Unverified, item 1). The arXiv links below were built from the arXiv IDs given in the notes.

**Words used below.**
- **Vector**: a list of numbers. Here often a long list of bits (0s and 1s).
- **Hamming distance**: the share of bit positions where two bit vectors differ. 0 means identical, 0.5 means unrelated random vectors.
- **Inverted index / postings**: the core of a search engine. For each word it keeps the list ("postings") of documents that contain it.
- **Commutative, associative, idempotent**: order does not matter (a+b = b+a), grouping does not matter ((a+b)+c = a+(b+c)), and doing the same update twice has the same effect as once.

## 1. Verified

### 1.1 Mechanics behind a retrieval-based AI memory system

#### A. Binary vector symbolic architectures and the noise of bundling

**What it is.** Vector symbolic architectures (VSA), also called hyperdimensional computing (HDC), store structured facts in very long random vectors. With binary vectors, **binding** (joining a role to a value, such as "color" to "red") is done with XOR (bit-by-bit "exclusive or"). **Bundling** (storing several bound pairs in one vector) is done with a majority vote per bit. A cyclic rotation of the vector can be used to make nested bindings order-sensitive.

**Mechanic to understand.** Binding gives a vector that looks unrelated to both inputs while keeping distances intact. Bundling is a noisy overlay. As you bundle K equal-weight pairs, the signal left for any one pair shrinks roughly as 1/√K, so the normalized Hamming distance between the bundle and a stored item drifts smoothly toward 0.50, the noise floor of unrelated vectors. The spread of that noise floor (one standard deviation) is 0.5/√D for D bits; for example, 0.5/√10,000 = 0.5/100 = 0.005 at D = 10,000 bits. When an item's distance is no longer clearly below the noise floor, it can no longer be recovered reliably.

**Main references.**
- Kleyko, Rachkovskij, Osipov and Rahimi, *A Survey on Hyperdimensional Computing aka Vector Symbolic Architectures*, Part I: Models and Data Transformations ([arXiv:2111.06077](https://arxiv.org/abs/2111.06077)) and Part II: Applications, Cognitive Models, and Challenges ([arXiv:2112.15424](https://arxiv.org/abs/2112.15424), *ACM Computing Surveys*).
- Kleyko, Davies, Frady, Kanerva, Rachkovskij, Rahimi, Sommer and others, *Vector Symbolic Architectures as a Computing Framework for Emerging Hardware* ([arXiv:2106.05268](https://arxiv.org/abs/2106.05268)).
- Frady, Kent, Olshausen and Sommer, *Resonator networks for factoring distributed representations of data structures* ([arXiv:1906.11684](https://arxiv.org/abs/1906.11684), *Neural Computation*), and the companion paper by Kent, Frady, Sommer and Olshausen, *Resonator Networks outperform optimization methods at solving high-dimensional vector factorization* ([arXiv:2007.03748](https://arxiv.org/abs/2007.03748)). The notes record that the two IDs were once swapped and were corrected after checking titles against the arXiv API.

**Why resonator networks matter.** When unbinding nested or heavily bundled pairs gets noisy, a resonator network repeats two steps: unbind, then "clean up" by snapping the guess to the nearest known vector in a codebook (the list of known role and value vectors). This splits compound vectors far more reliably than a single unbinding step.

#### B. Modern Hopfield networks for associative completion

**What it is.** A Hopfield network is an associative memory: give it a partial or noisy pattern and it returns the closest stored one. "Modern" (continuous-state) Hopfield networks can store a number of patterns that grows exponentially with the vector size.

**Mechanic to understand.** One update step of a modern Hopfield network is the same math as the attention step (the part that decides how much each stored item counts for the current query) in a Transformer (the network design behind most modern language models): softmax(β · Xᵀq), where softmax turns a list of scores into weights that are positive and add up to 1, X holds the stored patterns and q is the query. The inverse temperature β is the main control knob. A high β snaps to a single stored episode; a low β returns a blended average (a prototype) of related episodes. The notes describe the network as converging in a single update step.

**Main reference.** Ramsauer, Hochreiter and others, *Hopfield Networks is All You Need* ([arXiv:2008.02217](https://arxiv.org/abs/2008.02217)).

#### C. Cellular sheaf Laplacian for finding contradictions

**What it is.** A cellular sheaf attaches a small vector space (here, a belief state) to each point of a graph, and a linear map to each edge that says how the two ends should agree. The **sheaf Laplacian** is a version of the ordinary graph Laplacian (a matrix that measures how much neighbors differ) built from those maps.

**Mechanic to understand.** The kernel of the sheaf Laplacian (the set of inputs it sends to zero, written H⁰) is exactly the set of belief assignments that agree everywhere. Any local contradiction shows up as non-zero "Dirichlet energy" (a disagreement score) on the edges that conflict. That tells you *which* edges disagree, not just that something somewhere is inconsistent.

**Main reference.** Hansen and Ghrist, *Toward a Spectral Theory of Cellular Sheaves* ([arXiv:1808.01513](https://arxiv.org/abs/1808.01513), *Journal of Applied and Computational Topology*).

#### D. CRDT belief updates and hybrid logical clocks

**What it is.** Conflict-free replicated data types (CRDTs) let several copies of the same data, for example on two machines, be edited separately and still end up identical once they swap updates ("strong eventual consistency"). Hybrid logical clocks (HLCs) give each event a timestamp made from wall-clock time plus a logical counter.

**Mechanic to understand.** CRDTs only guarantee that the copies agree when the merge step is commutative, associative and idempotent (mathematically, a join-semilattice). A common trap is clamping a running total inside the update step: clamp(clamp(x + a) + b) is not always equal to clamp(clamp(x + b) + a), so the result depends on the order in which updates arrive. HLCs give causal ordering (an event is always stamped after the events it depends on) and consistent snapshot reads without needing the machines' clocks kept tightly in step by network time sync.

**Main references** (the notes give no links for these two):
- Shapiro, Preguiça, Baquero and Zawirski, *Conflict-Free Replicated Data Types* (2011), <https://doi.org/10.1007/978-3-642-24550-3_29>.
- Kulkarni, Demirbas, Madappa, Avva and Leone, *Logical Physical Clocks* (OPODIS 2014), <https://doi.org/10.1007/978-3-319-14472-6_2>.

### 1.2 Hybrid retrieval mechanics

The notes studied these ideas next to a small keyword search over a memory store (a lexical search: it matches words, not meanings). The general mechanics are:

- **One-step graph diffusion (A -> C -> B).** Spreading a query's score one step from matched documents to their neighbors in a document graph is closely related to **Personalized PageRank** (PPR: a random walk that keeps jumping back to the query's starting nodes). HippoRAG showed that single-step or PPR traversal over an indexed graph handles multi-hop questions, even ones where the question and the answer share no words, much more cheaply than repeated calls to a language model.
- **Learned sparse expansion.** Word and prefix matching still misses true synonyms ("graphics card" versus "gpu"). **SPLADE v2** maps documents and queries into sparse weights over the vocabulary (most weights are zero), adding related words while still working with a fast inverted index.
- **Rank fusion without score calibration.** When you combine two search methods, their raw scores are on different scales that drift from query to query. **Reciprocal Rank Fusion** (RRF) adds up 1 / (k + rank) for each document over each ranked list, usually with k = 60, so only ranks matter and no score tuning is needed.

**Main references.**
- Gutiérrez and others, *HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models* ([arXiv:2405.14831](https://arxiv.org/abs/2405.14831)).
- Formal, Lassance, Piwowarski and Clinchant, *SPLADE v2: Sparse Lexical and Expansion Model for Information Retrieval* ([arXiv:2109.10086](https://arxiv.org/abs/2109.10086)).
- Cormack, Clarke and Buettcher, *Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods* (SIGIR 2009), <https://doi.org/10.1145/1571941.1572114>.

### 1.3 Mechanics behind the other gap areas

#### A. Search for card game bots with hidden information

**Mechanic to understand.** In card games with hidden hands and decks, a simple approach is "determinization": guess a random opponent hand, then run ordinary Monte Carlo tree search (MCTS: try many random playouts and grow a tree toward the moves that win most). This suffers from **strategy fusion** (picking moves that only work if the bot somehow knows which hidden card is there) and **non-locality** (the value of a position depends on parts of the game tree the bot did not reach). **Information Set MCTS** (IS-MCTS) instead builds one shared search tree whose nodes are *information sets*: all the game states that look the same to the player about to move. It updates statistics across many guessed hands in that one tree.

**Main references.**
- Cowling, Powley and Whitehouse, *Information Set Monte Carlo Tree Search* (*IEEE Transactions on Computational Intelligence and AI in Games*, June 2012), <https://doi.org/10.1109/TCIAIG.2012.2200894>.
- Open-source framework with MCTS and IS-MCTS players (features not checked): [GAIGResearch/TabletopGames](https://github.com/GAIGResearch/TabletopGames) (MIT, last push 16 Dec 2026; only its GitHub metadata was checked, through the GitHub API).

#### B. Catching "samey" generated art

**Mechanics to understand.**
- **Vendi Score (batch diversity with no reference set).** Build an N × N similarity matrix K for a batch of N generated images or texts, scaled so its trace (the sum of its diagonal entries) divided by N is 1. The Vendi Score is exp(−Σ λᵢ log λᵢ): the exponential of the entropy (a measure of how evenly spread a set of shares is) of the eigenvalues λᵢ of K/N (which add up to 1; eigenvalues are numbers that describe how much the matrix stretches along each of its main directions). The result reads as the **effective number of distinct items** in the batch, from 1 (all identical) up to N (all completely different). A low score flags a batch that has collapsed into the same look.
- **DreamSim (mid-level visual similarity).** Pixel hashes such as pHash and dHash (short fingerprints of an image's rough pixel layout) catch near-exact copies. CLIP embeddings (number lists from the CLIP image and text model, which places matching images and captions close together) alone can lean too much on high-level meaning ("both are dragons"). DreamSim is trained on synthetic triplets judged by people to capture **mid-level similarity**: layout, pose, composition and style.

**Main references.**
- Friedman and Dieng, *The Vendi Score: A Diversity Evaluation Metric for Machine Learning* ([arXiv:2210.02410](https://arxiv.org/abs/2210.02410), *TMLR*, July 2023). Code: [vertaix/Vendi-Score](https://github.com/vertaix/Vendi-Score) (MIT).
- Fu, Tamir, Sundaram, Chai, Zhang, Dekel and Isola, *DreamSim: Learning New Dimensions of Human Visual Similarity using Synthetic Data* ([arXiv:2306.09344](https://arxiv.org/abs/2306.09344), NeurIPS 2023). Code: [ssundaram21/dreamsim](https://github.com/ssundaram21/dreamsim) (MIT).

## 2. Unverified

These were kept as leads and were **not** checked against the full papers or by running code:

1. **Full paper checks.** Titles, authors, years and arXiv IDs above were checked from web search summaries on 18 Dec 2026. The theorems and equations inside the papers were not checked.
2. **Links added during adaptation.** The notes cite Shapiro and others (2011), Kulkarni and others (2014), Cormack and others (2009) and Cowling and others (2012) by title only; their DOI links were found on 19 Dec 2026 through a paper metadata service, and the papers themselves were not reopened.
3. **Links to cognitive and search-quality research.** A power-law recency decay of the form (1 + Δt/τ)^(−α) and a rule that answers "unknown" when the best result does not stand out enough from the rest (a score-gap test) relate in concept to ACT-R base-level activation (Anderson and Schooler, 1991) and to query performance prediction measures such as NQC (Shtok and others, 2012) and WIG (Zhou and Croft, 2007). ACT-R is a computer model of human thinking and memory; its base-level activation is a number for how easy a memory is to recall, which rises with use and fades with time. Query performance prediction means estimating, without knowing the right answers, how good a search's results are likely to be. NQC (normalized query commitment) looks at how spread out the top result scores are, and WIG (weighted information gain) at how far the top scores stand above the score of the collection as a whole. The notes cite these three works by name only, without a link, and they were **not** rechecked.
4. **Real-world performance.** SPLADE++ (an improved version of the SPLADE model above, as packaged in fastembed), FlashRank and the Vendi Score were not benchmarked on any real fact store or image batch.

## 3. Suggestions and speculation

Ideas to try next, kept apart from the facts above:

1. **Fix order-dependent belief updates the CRDT way.** Keep belief updates as an unclamped running sum (for example a 64-bit integer total or a PN-counter, a CRDT counter that tracks increases and decreases separately) in the shared state, and apply the minimum/maximum clamp **only when reading** the value. That restores commutativity and associativity across machines without changing what is sent between them.
2. **Try resonator networks before making vectors longer.** If a bundling-based memory needs to hold more items per bundle than it can recover cleanly, test a short resonator cleanup loop (3 to 5 rounds) over the known codebook before raising the vector length D.
3. **Run a held-out retrieval test.** Split a set of question and answer pairs into a true held-out test set. Use [ranx](https://github.com/AmenRa/ranx) paired significance tests to compare a lexical search alone against the same search fused by RRF (k = 60) with SPLADE++ sparse vectors from [fastembed](https://github.com/qdrant/fastembed), and measure how many logged search misses the fusion fixes.
4. **Use FlashRank as a first-stage filter.** If a cross-encoder reranker (a model that scores each query and document pair together, accurate but slow) over a few hundred candidates is most of the search time, benchmark [FlashRank](https://github.com/PrithivirajDamodaran/FlashRank), a tiny CPU reranker, to cut a few hundred candidates to a few dozen first. Measure both how many of the top 10 survive and the total time.
5. **Pair Vendi Score, DreamSim and APCA for art quality checks.** Use DreamSim embeddings with the Vendi Score to flag batches where generated art or icons collapse into the same poses or style, and [APCA-W3](https://github.com/Myndex/apca-w3) to check text readability on glowing or dark interfaces without punishing bold color choices.
6. **IS-MCTS for card game AI players.** Try IS-MCTS players in hidden-information card games, scoring playouts by the game's own win condition. [TabletopGames](https://github.com/GAIGResearch/TabletopGames) may be useful for testing card game AI players.

**Fit for a game or engine like SmokinGames.** Items 5 and 6 apply directly to art pipelines and card or tabletop game AI; items 1 to 4 apply to any in-game or tool-side memory that an AI model searches.
