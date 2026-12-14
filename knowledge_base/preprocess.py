
import json
import uuid
from pathlib import Path

INPUT = Path("data/raw/documents.json")
OUTPUT = Path("data/processed/chunks.json")


def preprocess_documents(
    chunk_size=100,
    overlap=20
):
    documents = json.loads(
        INPUT.read_text(encoding="utf-8")
    )

    chunks = []

    for document in documents:
        words = document["text"].split()

        for start in range(
            0, len(words), chunk_size - overlap
        ):
            end = start + chunk_size

            text = " ".join(words[start:end])

            if len(text.split()) < 15:
                continue

            chunk_id = str(uuid.uuid5(
                uuid.NAMESPACE_URL,
                f'{document["source"]}:{start}'
            ))

            chunks.append({
                "id": chunk_id,
                "technology": document["technology"],
                "title": document["title"],
                "source": document["source"],
                "text": text
            })

            if end >= len(words):
                break

    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    OUTPUT.write_text(
        json.dumps(
            chunks,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print(f"Total chunks created: {len(chunks)}")

    return chunks


if __name__ == "__main__":
    preprocess_documents()
