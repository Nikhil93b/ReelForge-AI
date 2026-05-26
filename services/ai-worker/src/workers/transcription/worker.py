from typing import Dict, Any
from loguru import logger
import boto3
from faster_whisper import WhisperModel
import os
import tempfile
import requests

from ..base import BaseWorker
from ...config import settings


class TranscriptionWorker(BaseWorker):
    """Worker for transcribing audio from video files using Whisper"""

    def __init__(self):
        super().__init__()
        self.model = None
        self.s3_client = None

    def _load_model(self):
        """Load the Whisper model"""
        if self.model is None:
            logger.info(f"Loading Whisper model: {settings.whisper_model_size}")
            self.model = WhisperModel(
                settings.whisper_model_size,
                device=settings.whisper_device,
                compute_type=settings.whisper_compute_type,
            )
            logger.info("Whisper model loaded successfully")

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

    def _upload_transcription(self, upload_id: str, transcription: Dict[str, Any]) -> str:
        """
        Upload transcription result to the API
        
        Args:
            upload_id: Upload identifier
            transcription: Transcription result
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/transcription/save",
            json={
                "uploadId": upload_id,
                "transcription": transcription,
            },
        )
        response.raise_for_status()
        return response.json()

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process transcription job
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey
            
        Returns:
            Dictionary containing transcription result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]

        logger.info(f"Starting transcription for upload {upload_id}: {filename}")

        try:
            # Load model
            self._load_model()

            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Transcribe audio
            logger.info("Starting transcription...")
            segments, info = self.model.transcribe(
                local_file,
                beam_size=5,
                vad_filter=True,
                vad_parameters=dict(min_silence_duration_ms=500),
            )

            # Collect segments
            transcription_data = {
                "language": info.language,
                "language_probability": info.language_probability,
                "duration": info.duration,
                "segments": [],
            }

            for segment in segments:
                transcription_data["segments"].append(
                    {
                        "start": segment.start,
                        "end": segment.end,
                        "text": segment.text,
                        "words": [
                            {
                                "start": word.start,
                                "end": word.end,
                                "word": word.word,
                                "probability": word.probability,
                            }
                            for word in segment.words
                        ]
                        if segment.words
                        else [],
                    }
                )

            logger.info(f"Transcription complete: {len(transcription_data['segments'])} segments")

            # Cleanup local file
            os.unlink(local_file)

            # Upload transcription to API
            logger.info("Saving transcription to database")
            await self._upload_transcription(upload_id, transcription_data)

            return {
                "success": True,
                "transcription": transcription_data,
                "message": "Transcription completed successfully",
            }

        except Exception as e:
            logger.error(f"Transcription failed: {str(e)}")
            raise
