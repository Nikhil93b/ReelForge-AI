from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Redis Configuration
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_password: Optional[str] = None
    redis_db: int = 0

    # Database
    database_url: str = "postgresql://user:password@localhost:5432/reelforge"

    # Storage (S3/R2)
    s3_bucket_name: str = ""
    s3_region: str = "us-east-1"
    s3_access_key_id: str = ""
    s3_secret_access_key: str = ""
    s3_endpoint: Optional[str] = None

    # AI Worker Configuration
    worker_concurrency: int = 1
    log_level: str = "INFO"

    # Transcription
    whisper_model_size: str = "base"
    whisper_device: str = "cpu"
    whisper_compute_type: str = "int8"

    # API
    nextauth_secret: str = "development-secret-key-change-in-production"
    nextauth_url: str = "http://localhost:3000"
    
    # Render Worker API (for orchestration)
    render_worker_url: str = "http://localhost:8000"

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
