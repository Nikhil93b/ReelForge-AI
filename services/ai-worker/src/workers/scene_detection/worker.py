from typing import Dict, Any
from loguru import logger
import boto3
from scenedetect import VideoManager, SceneManager
from scenedetect.detectors import ContentDetector
import os
import tempfile
import requests

from ..base import BaseWorker
from ...config import settings


class SceneDetectionWorker(BaseWorker):
    """Worker for detecting scenes in video using pyscenedetect"""

    def __init__(self):
        super().__init__()
        self.s3_client = None

    def _get_s3_client(self):
        """Get S3/R2 client"""
        if self.s3_client is None:
            self.s3_client = boto3.client(
                "s3",
                region_name=settings.s3_region,
                aws_access_key_id=settings.s3_access_key_id,
                aws_secret_access_key=settings.s3_secret_access_key,
                endpoint_url=settings.s3_endpoint,
            )
        return self.s3_client

    def _download_file(self, storage_key: str) -> str:
        """
        Download file from S3/R2 to local temporary directory
        
        Args:
            storage_key: S3/R2 object key
            
        Returns:
            Local file path
        """
        s3 = self._get_s3_client()
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp_file:
            s3.download_fileobj(settings.s3_bucket_name, storage_key, tmp_file)
            return tmp_file.name

    def _upload_scene_detection(self, upload_id: str, scenes: Dict[str, Any]) -> str:
        """
        Upload scene detection result to the API
        
        Args:
            upload_id: Upload identifier
            scenes: Scene detection result
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/scene-detection/save",
            json={
                "uploadId": upload_id,
                "scenes": scenes,
            },
        )
        response.raise_for_status()
        return response.json()

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process scene detection job
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey
            
        Returns:
            Dictionary containing scene detection result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]

        logger.info(f"Starting scene detection for upload {upload_id}: {filename}")

        try:
            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Create video manager
            logger.info("Analyzing video for scenes...")
            video_manager = VideoManager([local_file])
            scene_manager = SceneManager()
            
            # Add content detector
            scene_manager.add_detector(
                ContentDetector(
                    threshold=30.0,
                    min_scene_len=15
                )
            )

            # Detect scenes
            video_manager.set_downscale_factor()
            video_manager.start()
            scene_manager.detect_scenes(frame_source=video_manager)
            scene_list = scene_manager.get_scene_list()
            video_manager.release()

            # Convert to JSON-serializable format
            scene_data = {
                "scenes": [
                    {
                        "start_time": scene[0].get_seconds(),
                        "end_time": scene[1].get_seconds(),
                        "frame_start": scene[0].get_frames(),
                        "frame_end": scene[1].get_frames(),
                    }
                    for scene in scene_list
                ],
                "total_scenes": len(scene_list),
            }

            logger.info(f"Scene detection complete: {scene_data['total_scenes']} scenes detected")

            # Cleanup local file
            os.unlink(local_file)

            # Upload scene detection to API
            logger.info("Saving scene detection to database")
            await self._upload_scene_detection(upload_id, scene_data)

            return {
                "success": True,
                "scenes": scene_data,
                "message": "Scene detection completed successfully",
            }

        except Exception as e:
            logger.error(f"Scene detection failed: {str(e)}")
            raise
