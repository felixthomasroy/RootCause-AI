
import json
import re
from functools import lru_cache
from pathlib import Path

from rank_bm25 import BM25Okapi
from rag.vector_store import semantic_search


def tokenize(text):
    return re.findall(
        r"[a-z0-9_]+",
        text.lower()
    )


@lru_cache(maxsize=1)
def load_bm25():
    chunks = json.loads(
        Path("data/processed/chunks.json")
        .read_text(encoding="utf-8")
    )

    corpus = [
        tokenize(
            f'{c["title"]} {c["text"]}'
        )
        for c in chunks
    ]

    return chunks, BM25Okapi(corpus)


def keyword_search(query, limit=15):
    chunks, bm25 = load_bm25()

    scores = bm25.get_scores(tokenize(query))

    indices = sorted(
        range(len(scores)),
        key=lambda i: scores[i],
        reverse=True
    )[:limit]

    return [
        {
            **chunks[i],
            "keyword_score": float(scores[i])
        }
        for i in indices
        if scores[i] > 0
    ]


def hybrid_search(query, limit=15):
    semantic_results = semantic_search(query, limit)
    keyword_results = keyword_search(query, limit)

    combined = {}
    scores = {}

    # Reciprocal Rank Fusion
    k = 60

    for results in [
        semantic_results,
        keyword_results
    ]:
        for rank, document in enumerate(results, 1):
            doc_id = document["id"]

            combined.setdefault(doc_id, {}).update(
                document
            )

            scores[doc_id] = (
                scores.get(doc_id, 0)
                + 1 / (k + rank)
            )

    ranked_ids = sorted(
        scores,
        key=scores.get,
        reverse=True
    )

    return [
        {
            **combined[doc_id],
            "hybrid_score": scores[doc_id]
        }
        for doc_id in ranked_ids[:limit]
    ]
