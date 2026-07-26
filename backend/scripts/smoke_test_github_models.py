"""One-off connectivity check: confirms GITHUB_TOKEN works for both chat
completions and embeddings via GitHub Models' OpenAI-compatible endpoint,
before any LlamaIndex wiring exists."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from openai import OpenAI

from app.config import settings


def main() -> None:
    client = OpenAI(base_url=settings.github_models_base_url, api_key=settings.github_token)

    print(f"Testing chat model: {settings.chat_model}")
    chat_response = client.chat.completions.create(
        model=settings.chat_model,
        messages=[{"role": "user", "content": "Reply with exactly one word: pong"}],
    )
    print("Chat response:", chat_response.choices[0].message.content)

    print(f"\nTesting embedding model: {settings.embed_model}")
    embed_response = client.embeddings.create(
        model=settings.embed_model,
        input="Create a Stripe customer",
    )
    vector = embed_response.data[0].embedding
    print(f"Embedding vector length: {len(vector)}")
    print("First 5 values:", vector[:5])

    print("\nBoth checks passed.")


if __name__ == "__main__":
    main()
