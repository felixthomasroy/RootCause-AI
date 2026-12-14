
from qdrant_client import QdrantClient, models

from config.settings import (
    QDRANT_PATH,
    QDRANT_COLLECTION
)

from rag.embeddings import generate_embeddings


def build_vector_store(chunks):
    if not chunks:
        raise ValueError("No document chunks available.")

    client = QdrantClient(path=QDRANT_PATH)

    try:
        if client.collection_exists(QDRANT_COLLECTION):
            client.delete_collection(QDRANT_COLLECTION)

        client.create_collection(
            collection_name=QDRANT_COLLECTION,
            vectors_config=models.VectorParams(
                size=384,
                distance=models.Distance.COSINE
            )
        )

        batch_size = 64

        for start in range(0, len(chunks), batch_size):
            batch = chunks[start:start + batch_size]

            texts = [
                f'{c["title"]}\n{c["text"]}'
                for c in batch
            ]

            vectors = generate_embeddings(texts)

            points = [
                models.PointStruct(
                    id=chunk["id"],
                    vector=vector,
                    payload=chunk
                )
                for chunk, vector in zip(batch, vectors)
            ]

            client.upsert(
                collection_name=QDRANT_COLLECTION,
                points=points
            )

            print(
                f"Indexed {min(start + batch_size, len(chunks))}"
                f"/{len(chunks)} chunks"
            )

        print("Vector database created successfully")

    finally:
        client.close()


def semantic_search(query, limit=15):
    vector = generate_embeddings([query])[0]

    client = QdrantClient(path=QDRANT_PATH)

    try:
        results = client.query_points(
            collection_name=QDRANT_COLLECTION,
            query=vector,
            limit=limit,
            with_payload=True
        ).points

        return [
            {
                **point.payload,
                "semantic_score": float(point.score)
            }
            for point in results
        ]

    finally:
        client.close()
