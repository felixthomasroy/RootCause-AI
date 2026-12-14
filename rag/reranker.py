
from functools import lru_cache

from sentence_transformers import CrossEncoder
from config.settings import RERANKER_MODEL
from rag.hybrid_search import hybrid_search


@lru_cache(maxsize=1)
def get_reranker():
    return CrossEncoder(
        RERANKER_MODEL,
        device="cpu"
    )


def retrieve_evidence(query, top_k=5):
    candidates = hybrid_search(
        query,
        limit=15
    )

    if not candidates:
        return []

    model = get_reranker()

    pairs = [
        (
            query,
            f'{doc["title"]}\n{doc["text"]}'
        )
        for doc in candidates
    ]

    scores = model.predict(
        pairs,
        batch_size=16,
        show_progress_bar=False
    )

    for document, score in zip(candidates, scores):
        document["rerank_score"] = float(score)

    ranked = sorted(
        candidates,
        key=lambda doc: doc["rerank_score"],
        reverse=True
    )

    return ranked[:top_k]
