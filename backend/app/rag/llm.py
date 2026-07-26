from llama_index.llms.openai_like import OpenAILike

from app.config import settings


def get_llm() -> OpenAILike:
    return OpenAILike(
        model=settings.chat_model,
        api_base=settings.github_models_base_url,
        api_key=settings.github_token,
        is_chat_model=True,
        temperature=0.2,
    )
