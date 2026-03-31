from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    openai_api_key: str
    anthropic_api_key: str
    gemini_api_key: str = ""
    backend_port: int = 8000
    frontend_url: str = "http://localhost:3000"

    model_config = {"env_file": "../.env", "env_file_encoding": "utf-8"}

settings = Settings()
