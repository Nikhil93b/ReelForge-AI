import asyncio
import signal
import sys
from loguru import logger
import uvicorn

from src.config import settings
from src.api import app as api_app


async def main():
    """Main entry point for AI worker"""
    logger.info("Starting ReelForge AI Worker API...")
    logger.info(f"Log level: {settings.log_level}")

    # Setup graceful shutdown
    shutdown_event = asyncio.Event()

    def signal_handler():
        logger.info("Shutdown signal received")
        shutdown_event.set()

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    # Wait for shutdown
    await shutdown_event.wait()

    logger.info("AI Worker API stopped")


def run_api_server():
    """Run the FastAPI server"""
    logger.info("Starting FastAPI server on port 8000...")
    uvicorn.run(api_app, host="0.0.0.0", port=8000, log_level="info")


if __name__ == "__main__":
    import threading

    # Configure logger
    logger.remove()
    logger.add(
        sys.stdout,
        level=settings.log_level,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    )

    # Start API server directly (not in a thread for simplicity)
    try:
        run_api_server()
    except KeyboardInterrupt:
        logger.info("Keyboard interrupt received")
        sys.exit(0)
