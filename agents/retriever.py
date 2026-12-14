
from rag.reranker import retrieve_evidence


def retrieve_documents(state):
    results = retrieve_evidence(
        state["query"],
        top_k=5
    )

    evidence = []

    for index, document in enumerate(results, 1):
        evidence.append({
            "id": f"L{index}",
            "title": document["title"],
            "source": document["source"],
            "text": document["text"],
            "technology": document["technology"],
            "score": document["rerank_score"],
            "type": "local"
        })

    return {
        "evidence": evidence,
        "trace": state.get("trace", []) + [
            f"Retrieved {len(evidence)} local evidence chunks"
        ]
    }
