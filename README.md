# Stripe API Assistant

A retrieval-augmented (RAG) chatbot that answers developer questions about the Stripe API, grounded strictly in Stripe's official [OpenAPI spec](https://github.com/stripe/openapi). Every answer cites the exact endpoint or object it came from — and it declines rather than guessing when the retrieved context doesn't cover the question.

Built as a learning project to go end-to-end on RAG: fetching real API documentation, chunking it sensibly, embedding it, storing it in a vector database, and wiring retrieval + generation into a product-quality UI — on a completely free stack.

## Why this exists

Most "chat with a PDF" RAG demos use a toy dataset. This one is grounded in a real, actively-used API specification (Stripe's), scoped deliberately to a subset (Payments, Customers, Subscriptions — not all 400+ endpoints) so the index stays small, accurate, and fast to iterate on.

## Live demo

- Frontend: [frontend-seven-topaz-una4i9p0hf.vercel.app](https://frontend-seven-topaz-una4i9p0hf.vercel.app)
- Backend: [stripe-api-assistant-backend.onrender.com](https://stripe-api-assistant-backend.onrender.com)

The Render free tier cold-starts after inactivity, so the first request (or first message in the assistant) may take 30-60 seconds.

## Architecture

### Setup pipeline (run once, to build the index)

```mermaid
flowchart LR
    A[fetch_stripe_spec.py] -->|downloads| B[(data/raw/spec3.json)]
    B --> C[build_chunks.py]
    C -->|227 chunks| D[(data/processed/*.jsonl)]
    D --> E[build_index.py]
    E -->|embed calls| F[GitHub Models Embeddings API]
    F -->|1536-dim vectors| E
    E -->|persists| G[(chroma_db/)]
```

### Live request flow

```mermaid
sequenceDiagram
    participant U as Browser
    participant FE as Next.js /api/chat
    participant BE as FastAPI main.py
    participant IDX as index_store.py
    participant DB as chroma_db (Chroma)
    participant LLM as GitHub Models

    U->>FE: "how do I create a payment intent?"
    FE->>BE: POST /api/chat
    BE->>IDX: query_engine.query(question)
    IDX->>DB: embed + similarity search (top 5)
    DB-->>IDX: relevant chunks + scores
    IDX->>LLM: prompt(chunks + question)
    LLM-->>IDX: generated answer
    IDX-->>BE: answer + sources
    BE-->>FE: JSON response
    FE-->>U: rendered answer + citations
```

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| RAG framework | [LlamaIndex](https://www.llamaindex.ai/) | Purpose-built for retrieval + query engines |
| Vector store | [ChromaDB](https://www.trychroma.com/) (local, persisted) | ~275 vectors is tiny — no hosted vector DB needed |
| LLM + embeddings | [GitHub Models](https://github.com/marketplace/models) (free tier) | OpenAI-compatible endpoint, zero cost, no paid API keys |
| Backend | FastAPI (Python) | Simple, typed, async-ready |
| Frontend | Next.js 16 (App Router) + TypeScript | |
| UI | [HeroUI v3](https://heroui.com/) + Tailwind CSS v4 + Framer Motion | |

## Project structure

```
.
├── backend/
│   ├── app/                 # live FastAPI server
│   │   ├── main.py            # API routes (/api/health, /api/chat)
│   │   ├── config.py          # loads .env
│   │   ├── models/schemas.py  # request/response types
│   │   └── rag/                # embeddings, LLM, prompts, query engine
│   ├── scripts/              # one-time setup pipeline (see diagram above)
│   ├── data/                 # raw + processed spec data
│   └── chroma_db/            # persisted vector index (committed — it's ~4MB)
└── frontend/
    ├── app/
    │   ├── page.tsx            # landing page
    │   ├── chat/page.tsx        # the assistant UI
    │   └── api/chat/route.ts    # proxies to the Python backend
    ├── components/chat/         # chat UI components
    └── lib/                     # types, API client, resource list
```

## Running locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

cp .env.example .env
# Edit .env — set GITHUB_TOKEN (a fine-grained PAT with "Models: Read-only" permission,
# minted at https://github.com/settings/personal-access-tokens/new)

# One-time setup pipeline (only needed if chroma_db/ isn't already built):
python scripts/fetch_stripe_spec.py
python scripts/build_chunks.py
python scripts/smoke_test_github_models.py   # verify auth before indexing
python scripts/build_index.py

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local       # PYTHON_BACKEND_URL=http://localhost:8000
npm run dev
```

Visit `http://localhost:3000`.

## Deployment

### Backend → Render

This repo includes `render.yaml` at the repo root (Render's Blueprint spec looks there by default). In the [Render dashboard](https://dashboard.render.com/): **New → Blueprint**, point it at this repo. You'll be prompted to set `GITHUB_TOKEN` manually (it's marked `sync: false` in the blueprint so it's never committed) — everything else is picked up automatically.

Render's free tier cold-starts after inactivity (~30-60s for the first request) — this is expected, not a bug.

### Frontend → Vercel

Import this repo in Vercel, set the project's **Root Directory** to `frontend`, and set the environment variable `PYTHON_BACKEND_URL` to your deployed Render URL. Vercel auto-deploys on every push to `main` — no extra config needed beyond that.

After both are live, update `backend`'s `ALLOWED_ORIGINS` env var on Render to include your Vercel domain (CORS) — the frontend's `/api/chat` route proxies server-side, so this isn't strictly required for the app to work, but it's good practice to lock down direct browser access to the backend.

Both this deployment (frontend at `frontend-seven-topaz-una4i9p0hf.vercel.app`, backend at `stripe-api-assistant-backend.onrender.com`) are wired to auto-deploy on every push to `main`.

## Limitations (deliberately, not by accident)

- **Scoped, not complete** — indexes Payments, Customers, and Subscriptions only, not Stripe's full API surface. A smaller, correct index beats a sprawling, unreliable one.
- **Free-tier rate limits** — GitHub Models caps around 150 requests/day on the models used here. Fine for a demo, not for production traffic.
- **No streaming yet** — v1 responses are synchronous, not token-streamed.
- **Multi-entity comparisons can under-retrieve** — a question like "Charge vs PaymentIntent, what's the difference?" needs both concepts retrieved simultaneously; top-k similarity search sometimes favors one. The assistant is built to say so rather than fabricate an answer — see it happen live in the app.

## License / disclaimer

Not affiliated with or endorsed by Stripe. Built against Stripe's publicly available, open-source OpenAPI specification for educational purposes.
