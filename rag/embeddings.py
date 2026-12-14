
from functools import lru_cache

from sentence_transformers import SentenceTransformer
from config.settings import EMBEDDING_MODEL


@lru_cache(maxsize=1)
def get_embedding_model():
    return SentenceTransformer(
        EMBEDDING_MODEL,
        device="cpu"
    )


def generate_embeddings(texts):
    model = get_embedding_model()

    return model.encode(
        texts,
        batch_size=32,
        normalize_embeddings=True,
        show_progress_bar=len(texts) > 1
    ).tolist()
