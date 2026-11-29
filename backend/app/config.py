from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "AI-AgriNova API"
    database_url: str = "sqlite:///./agrinova.db"
    secret_key: str = "development-only-change-me"
    access_token_expire_minutes: int = 1440
    openweather_api_key: str = ""
    openai_api_key: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
