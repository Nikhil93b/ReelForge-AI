from abc import ABC, abstractmethod
from typing import Dict, Any
from loguru import logger


class BaseWorker(ABC):
    """Base class for all AI workers"""

    def __init__(self):
        self.name = self.__class__.__name__

    @abstractmethod
    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process the job and return the result
        
        Args:
            job_data: Dictionary containing job data
            
        Returns:
            Dictionary containing the result
        """
        pass

    async def validate_job(self, job_data: Dict[str, Any]) -> bool:
        """
        Validate job data before processing
        
        Args:
            job_data: Dictionary containing job data
            
        Returns:
            True if valid, False otherwise
        """
        required_fields = ["uploadId", "userId", "filename", "storageKey"]
        for field in required_fields:
            if field not in job_data:
                logger.error(f"Missing required field: {field}")
                return False
        return True

    async def update_progress(self, job_id: str, progress: int, message: str = ""):
        """
        Update job progress
        
        Args:
            job_id: Job identifier
            progress: Progress percentage (0-100)
            message: Optional status message
        """
        logger.info(f"Job {job_id} progress: {progress}% - {message}")

    async def log_error(self, job_id: str, error: str):
        """
        Log job error
        
        Args:
            job_id: Job identifier
            error: Error message
        """
        logger.error(f"Job {job_id} error: {error}")
