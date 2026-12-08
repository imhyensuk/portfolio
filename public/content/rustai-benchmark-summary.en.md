> A summary of the "How it compares" section of the rustai v0.3.0 README. Every figure can be re-run from the repository's `benches/` and Colab notebooks.

## The question

When web results are fed to a local model, answer quality is decided less by the search than by **what fills the small context window**. rustai does search → fetch → extraction → ranking → token-budget compression in one call.

## Against extraction libraries

| | rustai | trafilatura | resiliparse |
|---|---|---|---|
| Extraction F1 (20 real pages) | 72.6% | **75.1%** | not scored |
| Serial extraction | 64 docs/s | 5 docs/s | **103 docs/s** |
| Across cores | 77 docs/s | 4 docs/s | **116 docs/s** |
| Search routing | 13 provider kinds | — | — |
| Ranking to a token budget | built in | — | — |
| Tokens needed to answer a question | **1,884** | 18,968 | 18,968 |

## Reading the results

- **trafilatura extracts better.** About two thirds of its 2.5-point lead is Wikipedia reference lists that rustai drops; the remaining third is prose, and that part is a genuine deficit.
- **resiliparse extracts faster (1.6× here).** The ranking flips with hardware: it was 2.4× ahead on an Apple M1 and has come out 5% behind on Colab's x86.
- **The context that still contains the answer costs about a tenth of the tokens**, because extraction is not the last stage.

> For the best article text, use trafilatura. For the fewest tokens that still answer the question, use rustai.

## Pipeline scale

- 200 documents: rustai **0.11 s / 51.9 MB**, a Python crawler stack 0.78 s / 55.6 MB
- Hybrid ranking (0.3.0): over nine queries, pure BM25 found the answer 96% of the time, pure cosine 96%, the blend 100% → default weight 0.5

## Reproduce

```bash
pip install rustai
python benches/benchmark.py
python benches/hybrid.py
```
