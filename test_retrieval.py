
import time

from rag.reranker import retrieve_evidence


print("\n--- ROOTCAUSE AI RETRIEVAL TEST ---")
print("Enter a software error or type exit to quit.")

while True:
    query = input("\nEnter error: ").strip()

    if query.lower() == "exit":
        break

    if not query:
        continue

    start = time.perf_counter()

    results = retrieve_evidence(query)

    for index, result in enumerate(results, 1):
        print(f"\n--- RESULT {index} ---")
        print("Technology:", result["technology"])
        print("Title:", result["title"])
        print("Source:", result["source"])

        print(
            "Rerank score:",
            round(result["rerank_score"], 4)
        )

        print("Evidence:", result["text"])

    elapsed = time.perf_counter() - start

    print(f"\nRetrieval time: {elapsed:.2f} seconds")
