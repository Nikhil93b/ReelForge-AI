from pydantic_settings import BaseSettings
from typing import Optional


class QueueConfig(BaseSettings):
    """Queue configuration for BullMQ"""
    
    # Redis configuration
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_password: Optional[str] = None
    redis_db: int = 0
    
    # Queue configuration
    audio_analysis_queue: str = "audio-analysis"
    video_analysis_queue: str = "video-analysis"
    shot_selection_queue: str = "shot-selection"
    transition_sync_queue: str = "transition-sync"
    render_queue: str = "render"
    
    # Job configuration
    job_retries: int = 3
    job_timeout: int = 300  # 5 minutes
    job_backoff_type: str = "exponential"
    job_backoff_delay: int = 5000  # 5 seconds
    
    # Concurrency settings
    audio_analysis_concurrency: int = 5
    video_analysis_concurrency: int = 3
    shot_selection_concurrency: int = 5
    transition_sync_concurrency: int = 5
    render_concurrency: int = 2
    
    class Config:
        env_file = ".env"
        env_prefix = "QUEUE_"


settings = QueueConfig()
