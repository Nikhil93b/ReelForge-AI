from redis import Redis
from loguru import logger
from .config import settings


class RedisConnection:
    """Redis connection manager for BullMQ"""
    
    _instance: Redis = None
    
    @classmethod
    def get_connection(cls) -> Redis:
        """
        Get or create Redis connection (singleton pattern)
        
        Returns:
            Redis connection instance
        """
        if cls._instance is None:
            try:
                cls._instance = Redis(
                    host=settings.redis_host,
                    port=settings.redis_port,
                    password=settings.redis_password,
                    db=settings.redis_db,
                    decode_responses=True,
                )
                # Test connection
                cls._instance.ping()
                logger.info(f"Connected to Redis at {settings.redis_host}:{settings.redis_port}")
            except Exception as e:
                logger.error(f"Failed to connect to Redis: {str(e)}")
                raise
        
        return cls._instance
    
    @classmethod
    def close(cls):
        """Close Redis connection"""
        if cls._instance is not None:
            cls._instance.close()
            cls._instance = None
            logger.info("Redis connection closed")
