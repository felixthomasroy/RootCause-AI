
from collections import Counter

from knowledge_base.collect_data import collect_documents
from knowledge_base.preprocess import preprocess_documents
from rag.vector_store import build_vector_store


def main():
    print("\n--- BUILDING ROOTCAUSE KNOWLEDGE BASE ---")

    print("\n[1/3] Collecting documents...")
    documents = collect_documents()

    if not documents:
        raise RuntimeError(
            "No documents collected. Check internet access."
        )

    print("\n[2/3] Preprocessing documents...")
    chunks = preprocess_documents()

    print("\n[3/3] Building vector database...")
    build_vector_store(chunks)

    print("\n--- KNOWLEDGE BASE SUMMARY ---")
    print("Documents:", len(documents))
    print("Chunks:", len(chunks))

    coverage = Counter(
        doc["technology"] for doc in documents
    )

    for technology, count in coverage.items():
        print(f"{technology}: {count} documents")

    expected = {
        "Python", "Flutter", "Node.js",
        "PostgreSQL", "Prisma"
    }

    missing = expected - set(coverage)

    if missing:
        print("Missing technologies:", ", ".join(missing))

    print("\nKNOWLEDGE BASE BUILD COMPLETED!")


if __name__ == "__main__":
    main()
