from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    question: str
    history: list[ChatMessage] = []


class SourceCitation(BaseModel):
    type: str
    path: str | None = None
    method: str | None = None
    operation_id: str | None = None
    summary: str | None = None
    schema_name: str | None = None
    score: float
    snippet: str


class ChatResponse(BaseModel):
    answer: str
    model: str
    sources: list[SourceCitation]
