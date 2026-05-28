from typing import Dict, Any
from loguru import logger
from bullmq import Queue, Worker, Job
from .connection import RedisConnection
from .config import settings as queue_settings
from ..config import settings
from ..workers.beat_detection.worker import BeatDetectionWorker
from ..workers.video_analysis.worker import VideoAnalysisWorker
from ..workers.shot_selection.worker import ShotSelectionWorker
from ..workers.transition_sync.worker import TransitionSyncWorker


class QueueManager:
    """Manages BullMQ queues and workers for AI processing"""
    
    def __init__(self):
        self.redis = RedisConnection.get_connection()
        self.queues: Dict[str, Queue] = {}
        self.workers: Dict[str, Worker] = {}
        self.workers_instances: Dict[str, Any] = {}
        
    def create_queues(self):
        """Create all BullMQ queues"""
        queuqueue_e_names = [
            queue_settings.audio_analysis_queue,
            queue_settings.video_analysis_queue,
            queue_settings.shot_selection_queue,
            settings.transition_sync_queue,
        ]
        
        for queue_name in queue_names:
            try:
                queue = Queue(queue_name, { "connection": self.redis })
                self.queues[queue_name] = queue
                logger.info(f"Created queue: {queue_name}")
            except Exception as e:
                logger.error(f"Failed to create queue {queue_name}: {str(e)}")
                raise
    
    def create_workers(self):
        """Create and start all workers"""
        # Audio analysis worker
        self.workers_queue_instances['audio'] = BeatDetectionWorker()
        selfqueue_.workers[settings.audio_analysis_queue] = Worker(
            settings.audio_analysis_queue,
            self._process_audio_job,
            { 
                "connection": squeue_elf.redis,
                "concurrency": settings.audio_analysis_concurrency,
            }
        )queue_
        logger.info(f"Started audio analysis worker with concurrency {settings.audio_analysis_concurrency}")
        
        # Video analysis worker
        self.workers_queue_instances['video'] = VideoAnalysisWorker()
        selfqueue_.workers[settings.video_analysis_queue] = Worker(
            settings.video_analysis_queue,
            self._process_video_job,
            { 
                "connection": squeue_elf.redis,
                "concurrency": settings.video_analysis_concurrency,
            }
        )queue_
        logger.info(f"Started video analysis worker with concurrency {settings.video_analysis_concurrency}")
        
        # Shot selection worker
        self.workers_queue_instances['shot'] = ShotSelectionWorker()
        selfqueue_.workers[settings.shot_selection_queue] = Worker(
            settings.shot_selection_queue,
            self._process_shot_job,
            { 
                "connection": squeue_elf.redis,
                "concurrency": settings.shot_selection_concurrency,
            }
        )queue_
        logger.info(f"Started shot selection worker with concurrency {settings.shot_selection_concurrency}")
        
        # Transition sync worker
        self.workers_queue_instances['transition'] = TransitionSyncWorker()
        selfqueue_.workers[settings.transition_sync_queue] = Worker(
            settings.transition_sync_queue,
            self._process_transition_job,
            { 
                "connection": squeue_elf.redis,
                "concurrency": settings.transition_sync_concurrency,
            }
        )queue_
        logger.info(f"Started transition sync worker with concurrency {settings.transition_sync_concurrency}")
    
    async def _process_audio_job(self, job: Job):
        """Process audio analysis job"""
        logger.info(f"Processing audio job {job.id}")
        try:
            result = await self.workers_instances['audio'].process(job.data)
            logger.info(f"Audio job {job.id} completed successfully")
            return result
        except Exception as e:
            logger.error(f"Audio job {job.id} failed: {str(e)}")
            raise
    
    async def _process_video_job(self, job: Job):
        """Process video analysis job"""
        logger.info(f"Processing video job {job.id}")
        try:
            result = await self.workers_instances['video'].process(job.data)
            logger.info(f"Video job {job.id} completed successfully")
            return result
        except Exception as e:
            logger.error(f"Video job {job.id} failed: {str(e)}")
            raise
    
    async def _process_shot_job(self, job: Job):
        """Process shot selection job"""
        logger.info(f"Processing shot selection job {job.id}")
        try:
            result = await self.workers_instances['shot'].process(job.data)
            logger.info(f"Shot selection job {job.id} completed successfully")
            return result
        except Exception as e:
            logger.error(f"Shot selection job {job.id} failed: {str(e)}")
            raise
    
    async def _process_transition_job(self, job: Job):
        """Process transition sync job"""
        logger.info(f"Processing transition sync job {job.id}")
        try:
            result = await self.workers_instances['transition'].process(job.data)
            logger.info(f"Transition sync job {job.id} completed successfully")
            return result
        except Exception as e:
            logger.error(f"Transition sync job {job.id} failed: {str(e)}")
            raise
    
    async def add_audio_analysis_job(self, job_data: Dict[str, Any], options: Dict[str, Any] = None):
        """Add audio analysiqueue_s job to queue"""
        queue = self.queues[settings.audio_analysis_queue]
        job = await queue.add(
            "audio-analysis",
            job_data,
            {queue_
                "attempts": settings.job_retries,
                "backoff": {queue_
                    "type": squeue_ettings.job_backoff_type,
                    "delay": settings.job_backoff_delay,
                },queue_
                "timeout": settings.job_timeout,
                **(options or {})
            }
        )
        logger.info(f"Added audio analysis job {job.id}")
        return job
    
    async def add_video_analysis_job(self, job_data: Dict[str, Any], options: Dict[str, Any] = None):
        """Add video analysiqueue_s job to queue"""
        queue = self.queues[settings.video_analysis_queue]
        job = await queue.add(
            "video-analysis",
            job_data,
            {queue_
                "attempts": settings.job_retries,
                "backoff": {queue_
                    "type": squeue_ettings.job_backoff_type,
                    "delay": settings.job_backoff_delay,
                },queue_
                "timeout": settings.job_timeout,
                **(options or {})
            }
        )
        logger.info(f"Added video analysis job {job.id}")
        return job
    
    async def add_shot_selection_job(self, job_data: Dict[str, Any], options: Dict[str, Any] = None):
        """Add shot selectioqueue_n job to queue"""
        queue = self.queues[settings.shot_selection_queue]
        job = await queue.add(
            "shot-selection",
            job_data,
            {queue_
                "attempts": settings.job_retries,
                "backoff": {queue_
                    "type": squeue_ettings.job_backoff_type,
                    "delay": settings.job_backoff_delay,
                },queue_
                "timeout": settings.job_timeout,
                **(options or {})
            }
        )
        logger.info(f"Added shot selection job {job.id}")
        return job
    
    async def add_transition_sync_job(self, job_data: Dict[str, Any], options: Dict[str, Any] = None):
        """Add transition syqueue_nc job to queue"""
        queue = self.queues[settings.transition_sync_queue]
        job = await queue.add(
            "transition-sync",
            job_data,
            {queue_
                "attempts": settings.job_retries,
                "backoff": {queue_
                    "type": squeue_ettings.job_backoff_type,
                    "delay": settings.job_backoff_delay,
                },queue_
                "timeout": settings.job_timeout,
                **(options or {})
            }
        )
        logger.info(f"Added transition sync job {job.id}")
        return job
    
    async def close(self):
        """Close all queues and workers"""
        for worker in self.workers.values():
            await worker.close()
        logger.info("All workers closed")
        
        for queue in self.queues.values():
            await queue.close()
        logger.info("All queues closed")
        
        RedisConnection.close()
