
import torch
import sqlite3

from config.settings import *
from langchain_google_genai import ChatGoogleGenerativeAI
from sentence_transformers import SentenceTransformer, CrossEncoder
from qdrant_client import QdrantClient
from tavily import TavilyClient

print("\n--- ROOTCAUSE AI SETUP TEST ---\n")

# 1. PyTorch
print("PyTorch:", torch.__version__)
print("Device: CPU")

# 2. Gemini API
llm = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GOOGLE_API_KEY
)

response = llm.invoke("Reply only with: Gemini connected")
print("Gemini:", response.content)

# 3. Tavily API
tavily = TavilyClient(api_key=TAVILY_API_KEY)

results = tavily.search(
    query="Python official exception documentation",
    max_results=1
)

print("Tavily: Connected")
print("Search results:", len(results["results"]))

# 4. Embedding model
embedding_model = SentenceTransformer(
    EMBEDDING_MODEL,
    device="cpu"
)

vector = embedding_model.encode(
    "Database connection timeout"
)

print("Embedding dimensions:", len(vector))

# 5. Reranking model
reranker = CrossEncoder(
    RERANKER_MODEL,
    device="cpu"
)

score = reranker.predict([
    ("Database timeout", "Database connection failed")
])

print("Reranker: Working")

# 6. Qdrant database
client = QdrantClient(path=QDRANT_PATH)
client.get_collections()
client.close()

print("Qdrant: Connected")

# 7. SQLite database
connection = sqlite3.connect(SQLITE_PATH)
connection.close()

print("SQLite: Connected")

print("\nPHASE 1 COMPLETED SUCCESSFULLY!")
