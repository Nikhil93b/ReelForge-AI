from typing import Dict, Any
from loguru import logger
import boto3
import librosa
import numpy as np
import os
import tempfile
import requests

from ..base import BaseWorker
from ...config import settings


class BeatDetectionWorker(BaseWorker):
    """Worker for detecting beats in audio using librosa"""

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

    def _upload_beat_detection(self, upload_id: str, beats: Dict[str, Any]) -> str:
        """
        Upload beat detection result to the API
        
        Args:
            upload_id: Upload identifier
            beats: Beat detection result
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/beat-detection/save",
            json={
                "uploadId": upload_id,
                "beats": beats,
            },
        )
        response.raise_for_status()
        return response.json()

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process beat detection job
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey
            
        Returns:
            Dictionary containing beat detection result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]

        logger.info(f"Starting beat detection for upload {upload_id}: {filename}")

        try:
            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Load audio
            logger.info("Loading audio for beat detection...")
            y, sr = librosa.load(local_file, sr=22050)

            # Detect tempo and beats
            logger.info("Detecting beats...")
            tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
            beat_times = librosa.frames_to_time(beat_frames, sr=sr)

            # Detect onsets
            onset_frames = librosa.onset.onset_detect(y=y, sr=sr)
            onset_times = librosa.frames_to_time(onset_frames, sr=sr)

            # Detect downbeats
            downbeat_frames = librosa.beat.beat_track(y=y, sr=sr, units='frames')[0]
            downbeat_times = librosa.frames_to_time(downbeat_frames, sr=sr)

            beat_data = {
                "tempo": float(tempo),
                "beats": beat_times.tolist(),
                "onsets": onset_times.tolist(),
                "downbeats": downbeat_times.tolist(),
                "sample_rate": sr,
            }

            logger.info(f"Beat detection complete: {len(beat_data['beats'])} beats, tempo: {tempo:.2f} BPM")

            # Cleanup local file
            os.unlink(local_file)

            # Upload beat detection to API
            logger.info("Saving beat detection to database")
            await self._upload_beat_detection(upload_id, beat_data)

            return {
                "success": True,
                "beats": beat_data,
                "message": "Beat detection completed successfully",
            }

        except Exception as e:
            logger.error(f"Beat detection failed: {str(e)}")
            raise
