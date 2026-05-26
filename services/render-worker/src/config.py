from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings"""

    # Redis Configuration
    redis_host: str = Field(default="localhost", alias="REDIS_HOST")
    redis_port: int = Field(default=6379, alias="REDIS_PORT")
    redis_password: str = Field(default="", alias="REDIS_PASSWORD")
    redis_db: int = Field(default=0, alias="REDIS_DB")

    # Database
    database_url: str = Field(..., alias="DATABASE_URL")

    # Storage (S3/R2)
    s3_bucket_name: str = Field(default="", alias="S3_BUCKET_NAME")
    s3_region: str = Field(default="", alias="S3_REGION")
    s3_access_key_id: str = Field(default="", alias="S3_ACCESS_KEY_ID")
    s3_secret_access_key: str = Field(default="", alias="S3_SECRET_ACCESS_KEY")
    s3_endpoint: str = Field(default="", alias="S3_ENDPOINT")

    # Worker Configuration
    worker_concurrency: int = Field(default=1, alias="WORKER_CONCURRENCY")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    # FFmpeg Configuration
    ffmpeg_path: str = Field(default="ffmpeg", alias="FFMPEG_PATH")
    ffprobe_path: str = Field(default="ffprobe", alias="FFPROBE_PATH")

    # Output Settings
    output_width: int = Field(default=1080, alias="OUTPUT_WIDTH")
    output_height: int = Field(default=1920, alias="OUTPUT_HEIGHT")
    output_bitrate: str = Field(default="8000k", alias="OUTPUT_BITRATE")
    output_audio_bitrate: str = Field(default="192k", alias="OUTPUT_AUDIO_BITRATE")

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
