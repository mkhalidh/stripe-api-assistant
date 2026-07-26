from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    github_token: str
    github_models_base_url: str = "https://models.github.ai/inference"
    chat_model: str = "openai/gpt-4o-mini"
    embed_model: str = "openai/text-embedding-3-small"

    chroma_persist_dir: str = "./chroma_db"
    chroma_collection: str = "stripe_api_subset"

    allowed_origins: str = "http://localhost:3000"

    @property
    def allowed_origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
