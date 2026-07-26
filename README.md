# RAG (Retrieval-Augmented Generation) — Complete Guide

Ye README RAG ko samajhne aur usse website/app mein implement karne ke liye ek complete reference hai. Isme concept, architecture, tools, aur best practices sab cover hain.

---

## 1. RAG Hai Kya?

**RAG (Retrieval-Augmented Generation)** ek technique hai jisme LLM (jaise GPT, Claude, Gemini) ko answer generate karne se pehle, **relevant information kisi external knowledge source se retrieve (search) karke** uska context de diya jata hai.

Simple words mein:
> LLM ke paas jo bhi "training data" hai, wo fixed hai (ek cutoff date tak). RAG LLM ko **real-time / private / custom data** ke saath jodta hai, taaki wo us data ke basis par accurate answer de sake — bina model ko dobara train kiye.

### Formula samjho:
```
RAG = Retrieval (Search)  +  Augmentation (Context add karna)  +  Generation (LLM se answer)
```

### Example
Socho tumhara ek company hai jiske paas 10,000 internal documents hain (HR policy, product docs, support tickets). Agar tum directly ChatGPT se poochoge "hamari refund policy kya hai?", to wo nahi jaanta — kyunki uska training data mein tumhari company ka data nahi hai.

RAG ke saath kya hota hai:
1. User sawaal poochta hai: "Refund policy kya hai?"
2. System pehle tumhare documents mein se **relevant chunks search** karta hai (jaise "refund_policy.pdf" ka wo section jisme refund likha hai)
3. Wo relevant text LLM ko **prompt ke saath context** mein bhej diya jata hai
4. LLM us context ko padhkar accurate, grounded answer deta hai

---

## 2. RAG Kyun Use Karte Hain?

| Problem (bina RAG ke) | RAG se Solution |
|---|---|
| LLM ko sirf training tak ka data pata hai (outdated) | Real-time/latest data retrieve karke fresh answer milta hai |
| LLM ko tumhari private/company data ka pata nahi | Tumhare khud ke documents/database se answer milta hai |
| Model ko retrain karna bohot mehenga aur slow hai | Sirf knowledge base update karo, model wahi rehta hai |
| LLM **hallucinate** karta hai (galat cheezein confidently bol deta hai) | Real source se grounded hone ki wajah se hallucination kam hota hai |
| Answers ka source trace nahi ho sakta | RAG mein tum bata sakte ho "ye answer is document se aaya" (citations) |

### Real-world use cases
- **Customer support chatbot** — company ke docs/FAQ se answer de
- **Internal knowledge assistant** — employees apne company wiki se sawaal poochein
- **Legal/medical Q&A tools** — specific documents/case files se grounded jawab
- **Code assistant** — apne codebase ke context se suggestions de (jaise Claude Code khud RAG-like retrieval use karta hai codebase samajhne ke liye)
- **E-commerce search** — product catalog se natural language mein search

---

## 3. RAG Ka Architecture (Kaise Kaam Karta Hai)

```
                    ┌─────────────────────┐
                    │   Raw Documents      │
                    │ (PDF, DOCX, HTML,    │
                    │  Markdown, DB rows)   │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │   1. Chunking         │  → bade documents ko
                    │  (text split karna)   │    chhote pieces mein todna
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │   2. Embedding         │  → har chunk ko
                    │  (text → vectors)      │    numeric vector banana
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  3. Vector Database    │  → vectors ko store
                    │ (Pinecone, Chroma,     │    karna & index karna
                    │  Weaviate, pgvector)   │
                    └──────────┬───────────┘
                               │
        ┌──────────────────────┴───────────────────────┐
        │              USER QUERY AATA HAI               │
        └──────────────────────┬───────────────────────┘
                               │
                    ┌──────────▼───────────┐
                    │  4. Query Embedding    │  → user ka sawaal
                    │                        │    bhi vector banta hai
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  5. Similarity Search  │  → sabse relevant
                    │  (Retrieval)           │    chunks dhoondhta hai
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  6. Prompt Construction│  → query + retrieved
                    │  (Augmentation)        │    context ko combine
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  7. LLM Generation     │  → final answer
                    │  (GPT/Claude/Gemini)   │    generate hota hai
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │      Response          │
                    │   (with citations)     │
                    └───────────────────────┘
```

---

## 4. Core Components Explained

### a) Chunking (Text Splitting)
Documents itne bade hote hain ki poora ek document LLM ko nahi diya ja sakta (token limits). Isliye document ko chhote **chunks** mein todte hain.

- **Fixed-size chunking** — har chunk fix characters/tokens ka (e.g., 500 tokens)
- **Recursive chunking** — paragraphs/sentences ke natural boundaries pe todna (best practice)
- **Semantic chunking** — meaning ke basis pe split karna (advanced)
- **Overlap** — chunks ke beech thoda overlap rakhna (e.g., 50-100 tokens) taaki context na toote

### b) Embeddings
Text ko ek **numeric vector** (array of numbers) mein convert karna, jisse "similar meaning" wale texts vector space mein close hote hain.

Popular embedding models:
- `text-embedding-3-small/large` (OpenAI)
- `voyage-3` (Voyage AI — Anthropic recommend karta hai)
- `all-MiniLM-L6-v2` (open-source, HuggingFace)
- `Cohere embed-v3`

### c) Vector Database
Embeddings store karne aur fast similarity search karne ke liye special database.

| Vector DB | Type | Best For |
|---|---|---|
| **Pinecone** | Managed cloud | Production, scalable |
| **Chroma** | Open-source, local | Prototyping, small projects |
| **Weaviate** | Open-source/cloud | Hybrid search |
| **Qdrant** | Open-source/cloud | High performance |
| **pgvector** | Postgres extension | Agar already Postgres use kar rahe ho |
| **FAISS** | Library (Facebook) | Local, no server needed |

### d) Retrieval (Search)
Query ka vector banake, vector DB mein **similarity search** (cosine similarity / dot product) karke top-k (e.g., top 5) most relevant chunks nikalna.

- **Dense retrieval** — embeddings-based (semantic meaning)
- **Sparse retrieval** — keyword-based (BM25, TF-IDF)
- **Hybrid retrieval** — dono ka combination (best results)
- **Re-ranking** — retrieve karne ke baad ek aur model se results ko re-order karna (accuracy badhane ke liye)

### e) Augmentation (Prompt Construction)
Retrieved chunks ko system prompt/context mein daal ke LLM ko dena:

```
System: Tum ek helpful assistant ho. Neeche diye context ke basis par answer do.
Agar context mein answer nahi hai, to "mujhe nahi pata" bolo.

Context:
[chunk 1: refund policy text...]
[chunk 2: related policy text...]

User Question: Refund policy kya hai?
```

### f) Generation
LLM (GPT-4, Claude, Gemini, Llama) context ko padhkar final natural language answer generate karta hai.

---

## 5. Website Par RAG Implement Karne Ka Tech Stack

### Backend Options
1. **Python** — `LangChain` ya `LlamaIndex` (RAG ke liye sabse popular frameworks)
2. **Node.js/TypeScript** — `LangChain.js`, `Vercel AI SDK`
3. **Direct API approach** — bina framework ke, khud embeddings + vector search + LLM call likhna (zyada control milta hai)

### Suggested Simple Flow (Next.js website ke liye)
```
1. Documents upload → backend API route
2. Chunk + Embed → OpenAI/Voyage embeddings API
3. Store → Pinecone/Chroma/pgvector
4. Chat UI → user query bhejta hai
5. API route → query embed → vector search → top chunks
6. Chunks + query → Claude/GPT API call
7. Streamed response → frontend par dikhta hai
```

### Useful Libraries
- `langchain` / `llamaindex` — orchestration frameworks
- `@anthropic-ai/sdk` / `openai` — LLM API calls
- `tiktoken` — token counting
- `unstructured` / `pdf-parse` — document parsing (PDF, DOCX se text nikalna)

---

## 6. Best Practices

### Chunking
- Chunk size 300–800 tokens ke beech rakho (bohot chhota = context loss, bohot bada = noise)
- Hamesha thoda overlap rakho (10-20%)
- Document structure respect karo — headings, paragraphs ko todo mat beech mein

### Retrieval Quality
- **Top-k tuning** — start with k=3-5, phir experiment karo
- **Hybrid search use karo** — sirf semantic search kaafi nahi hota, keyword match bhi zaroori hai (jaise exact product codes, IDs)
- **Re-ranking add karo** — Cohere Rerank ya cross-encoder models se results ko improve karo
- **Metadata filtering** — documents ke saath metadata (date, category, source) store karo taaki filtered search ho sake

### Prompt Engineering
- LLM ko explicitly bolo ki sirf diye gaye context se answer de
- "Agar context mein jawaab nahi hai to mana kar do" — isse hallucination kam hota hai
- Citations/sources include karne ko bolo (trust badhta hai)

### Evaluation
- **Faithfulness** — kya answer sach mein retrieved context se match karta hai?
- **Relevance** — kya retrieved chunks actually query se relevant hain?
- **Answer correctness** — ground truth se compare karo
- Tools: `RAGAS`, `TruLens`, `LangSmith` — RAG pipelines evaluate karne ke liye

### Performance & Cost
- Embeddings ko **cache** karo — same document baar baar embed mat karo
- **Batch processing** use karo jab bulk documents embed kar rahe ho
- Vector DB ka **indexing strategy** sahi choose karo (HNSW common hai)
- Chhote/cheap models use karo jahan possible ho (retrieval ke liye chhota embedding model, sirf final generation ke liye bada LLM)

### Security & Privacy
- Agar sensitive data hai (company internal docs), to **access control** lagao — har user sirf apne authorized documents retrieve kar sake
- Vector DB mein bhi sensitive data encrypted rakho
- User input ko sanitize karo (prompt injection se bachne ke liye)

### Common Mistakes (Inse Bacho)
- Chunking ignore karke poora document ek saath embed karna
- Top-k bohot zyada rakhna (noise/irrelevant context LLM ko confuse karta hai)
- Evaluation na karna — sirf "lag raha hai kaam kar raha hai" pe rely karna
- Metadata na store karna — baad mein filtering/debugging mushkil ho jata hai
- Static embeddings — knowledge base update hone par re-embed na karna

---

## 7. Learning Path (Agar Deep Seekhna Hai)

1. **Basics samjho** — Embeddings kya hote hain, vector similarity kaise kaam karti hai
2. **Simple RAG banao** — Chroma (local) + OpenAI embeddings + GPT se ek chhota Q&A bot
3. **LangChain/LlamaIndex tutorial** karo — inke docs bohot achhe hain
4. **Advanced concepts** — Hybrid search, re-ranking, query rewriting, multi-hop retrieval
5. **Production concerns** — Evaluation, monitoring, cost optimization, scaling

### Useful Resources
- LangChain docs: https://python.langchain.com/docs/tutorials/rag/
- LlamaIndex docs: https://docs.llamaindex.ai/
- Pinecone RAG guide: https://www.pinecone.io/learn/retrieval-augmented-generation/
- Anthropic's guide on contextual retrieval: https://www.anthropic.com/news/contextual-retrieval

---

## 8. Quick Glossary

| Term | Matlab |
|---|---|
| **Chunk** | Document ka chhota piece jo embed hota hai |
| **Embedding** | Text ka numeric vector representation |
| **Vector DB** | Embeddings store/search karne wala database |
| **Similarity Search** | Query ke closest vectors dhoondhna |
| **Top-k** | Kitne top results retrieve karne hain |
| **Re-ranking** | Retrieved results ko dobara score karke order improve karna |
| **Hallucination** | LLM ka galat/fake information confidently bolna |
| **Context Window** | LLM ko ek baar mein kitna text diya ja sakta hai |
| **Grounding** | Answer ko real source data se justify karna |
