from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.models.schemas import ChatRequest, ChatResponse, SourceCitation
from app.rag.index_store import get_query_engine, load_query_engine

_index_loaded = False


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global _index_loaded
    load_query_engine()
    _index_loaded = True
    yield


app = FastAPI(title="Stripe API Assistant", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "index_loaded": _index_loaded}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    if not _index_loaded:
        raise HTTPException(status_code=503, detail="Index not loaded yet")

    query_engine = get_query_engine()

    try:
        response = query_engine.query(request.question)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Upstream model error: {exc}") from exc

    sources = [
        SourceCitation(
            type=node.metadata.get("type", "unknown"),
            path=node.metadata.get("path"),
            method=node.metadata.get("method"),
            operation_id=node.metadata.get("operation_id"),
            summary=node.metadata.get("summary"),
            schema_name=node.metadata.get("schema_name"),
            score=node.score or 0.0,
            snippet=node.text[:300],
        )
        for node in response.source_nodes
    ]

    return ChatResponse(answer=str(response), model=settings.chat_model, sources=sources)
