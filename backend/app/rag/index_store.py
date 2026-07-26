import chromadb
from llama_index.core import PromptTemplate, VectorStoreIndex
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.vector_stores.chroma import ChromaVectorStore

from app.config import settings
from app.rag.embeddings import get_embed_model
from app.rag.llm import get_llm
from app.rag.prompts import SYSTEM_PROMPT

QA_TEMPLATE = PromptTemplate(
    SYSTEM_PROMPT
    + "\n\nContext from Stripe's API spec:\n"
    "---------------------\n"
    "{context_str}\n"
    "---------------------\n"
    "Question: {query_str}\n"
    "Answer: "
)

_query_engine: RetrieverQueryEngine | None = None


def load_query_engine() -> RetrieverQueryEngine:
    """Loads the persisted Chroma index once and builds a query engine.
    Called at FastAPI startup (see app/main.py lifespan)."""
    global _query_engine

    embed_model = get_embed_model()
    llm = get_llm()

    chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    collection = chroma_client.get_collection(settings.chroma_collection)
    vector_store = ChromaVectorStore(chroma_collection=collection)
    index = VectorStoreIndex.from_vector_store(vector_store, embed_model=embed_model)

    _query_engine = index.as_query_engine(
        llm=llm,
        similarity_top_k=5,
        text_qa_template=QA_TEMPLATE,
    )
    return _query_engine


def get_query_engine() -> RetrieverQueryEngine:
    if _query_engine is None:
        raise RuntimeError("Query engine not loaded yet - load_query_engine() must run at startup")
    return _query_engine
