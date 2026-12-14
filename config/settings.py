
import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

GEMINI_MODEL = os.getenv("GEMINI_MODEL")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL")
RERANKER_MODEL = os.getenv("RERANKER_MODEL")

QDRANT_PATH = os.getenv("QDRANT_PATH")
QDRANT_COLLECTION = os.getenv("QDRANT_COLLECTION")

SQLITE_PATH = os.getenv("SQLITE_PATH")
