import asyncio
import signal
import sys
from loguru import logger
from bullmq import Worker, Job
from redis import Redis

from src.config import settings
from src.workers import (
    TranscriptionWorker,
    BeatDetectionWorker,
    SceneDetectionWorker,
    RenderWorker,
)


# Initialize workers
transcription_worker = TranscriptionWorker()
beat_detection_worker = BeatDetectionWorker()
scene_detection_worker = SceneDetectionWorker()
render_worker = RenderWorker()

# Redis connection
redis = Redis(
    host=settings.redis_host,
    port=settings.redis_port,
    password=settings.redis_password,
    db=settings.redis_db,
)


async def process_transcription(job: Job):
    """Process transcription job"""
    logger.info(f"Processing transcription job: {job.id}")
    try:
        result = await transcription_worker.process(job.data)
        logger.info(f"Transcription job completed: {job.id}")
        return result
    except Exception as e:
        logger.error(f"Transcription job failed: {job.id} - {str(e)}")
        raise


async def process_beat_detection(job: Job):
    """Process beat detection job"""
    logger.info(f"Processing beat detection job: {job.id}")
    try:
        result = await beat_detection_worker.process(job.data)
        logger.info(f"Beat detection job completed: {job.id}")
        return result
    except Exception as e:
        logger.error(f"Beat detection job failed: {job.id} - {str(e)}")
        raise


async def process_scene_detection(job: Job):
    """Process scene detection job"""
    logger.info(f"Processing scene detection job: {job.id}")
    try:
        result = await scene_detection_worker.process(job.data)
        logger.info(f"Scene detection job completed: {job.id}")
        return result
    except Exception as e:
        logger.error(f"Scene detection job failed: {job.id} - {str(e)}")
        raise


async def process_render(job: Job):
    """Process render job"""
    logger.info(f"Processing render job: {job.id}")
    try:
        result = await render_worker.process(job.data)
        logger.info(f"Render job completed: {job.id}")
        return result
    except Exception as e:
        logger.error(f"Render job failed: {job.id} - {str(e)}")
        raise


async def main():
    """Main entry point for AI worker"""
    logger.info("Starting ReelForge AI Worker...")
    logger.info(f"Log level: {settings.log_level}")
    logger.info(f"Worker concurrency: {settings.worker_concurrency}")

    # Create workers
    workers = []

    transcription_queue_worker = Worker(
        "transcription",
        process_transcription,
        {
            "connection": redis,
            "concurrency": settings.worker_concurrency,
        },
    )
    workers.append(transcription_queue_worker)

    beat_detection_queue_worker = Worker(
        "beat-detection",
        process_beat_detection,
        {
            "connection": redis,
            "concurrency": settings.worker_concurrency,
        },
    )
    workers.append(beat_detection_queue_worker)

    scene_detection_queue_worker = Worker(
        "scene-detection",
        process_scene_detection,
        {
            "connection": redis,
            "concurrency": settings.worker_concurrency,
        },
    )
    workers.append(scene_detection_queue_worker)

    render_queue_worker = Worker(
        "render",
        process_render,
        {
            "connection": redis,
            "concurrency": settings.worker_concurrency,
        },
    )
    workers.append(render_queue_worker)

    logger.info("All workers started successfully")

    # Setup graceful shutdown
    shutdown_event = asyncio.Event()

    def signal_handler():
        logger.info("Shutdown signal received")
        shutdown_event.set()

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    # Wait for shutdown
    await shutdown_event.wait()

    # Close workers
    logger.info("Shutting down workers...")
    for worker in workers:
        await worker.close()

    await redis.close()
    logger.info("AI Worker stopped")


if __name__ == "__main__":
    # Configure logger
    logger.remove()
    logger.add(
        sys.stdout,
        level=settings.log_level,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    )

    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Keyboard interrupt received")
        sys.exit(0)
