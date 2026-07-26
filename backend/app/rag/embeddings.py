from llama_index.embeddings.openai_like import OpenAILikeEmbedding

from app.config import settings


def get_embed_model() -> OpenAILikeEmbedding:
    return OpenAILikeEmbedding(
        model_name=settings.embed_model,
        api_base=settings.github_models_base_url,
        api_key=settings.github_token,
        embed_batch_size=20,
    )
