"""Embeds backend/data/processed/stripe_subset_chunks.jsonl via GitHub Models
and persists a local Chroma vector index to backend/chroma_db/.

Embedding calls are batched (default 20 chunks/request) to stay well within
GitHub Models' free-tier rate limits (227 chunks -> ~12 calls, not 227).
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import chromadb
from llama_index.core import Document, StorageContext, VectorStoreIndex
from llama_index.core.node_parser import SentenceSplitter
from llama_index.embeddings.openai_like import OpenAILikeEmbedding
from llama_index.vector_stores.chroma import ChromaVectorStore

from app.config import settings

CHUNKS_PATH = Path(__file__).resolve().parent.parent / "data" / "processed" / "stripe_subset_chunks.jsonl"
EMBED_BATCH_SIZE = 20


def load_documents() -> list[Document]:
    documents = []
    with CHUNKS_PATH.open(encoding="utf-8") as f:
        for line in f:
            chunk = json.loads(line)
            documents.append(Document(text=chunk["text"], metadata=chunk["metadata"], doc_id=chunk["id"]))
    return documents


def main() -> None:
    documents = load_documents()
    print(f"Loaded {len(documents)} documents from {CHUNKS_PATH}")

    embed_model = OpenAILikeEmbedding(
        model_name=settings.embed_model,
        api_base=settings.github_models_base_url,
        api_key=settings.github_token,
        embed_batch_size=EMBED_BATCH_SIZE,
    )

    chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    chroma_client.delete_collection(settings.chroma_collection) if settings.chroma_collection in [
        c.name for c in chroma_client.list_collections()
    ] else None
    collection = chroma_client.get_or_create_collection(settings.chroma_collection)
    vector_store = ChromaVectorStore(chroma_collection=collection)
    storage_context = StorageContext.from_defaults(vector_store=vector_store)

    splitter = SentenceSplitter(chunk_size=512, chunk_overlap=50)

    print("Embedding and indexing (this makes the GitHub Models API calls)...")
    VectorStoreIndex.from_documents(
        documents,
        storage_context=storage_context,
        embed_model=embed_model,
        transformations=[splitter],
        show_progress=True,
    )

    print(f"Indexed {collection.count()} vectors into '{settings.chroma_collection}' at {settings.chroma_persist_dir}")


if __name__ == "__main__":
    main()
