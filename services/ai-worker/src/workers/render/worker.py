from typing import Dict, Any
from loguru import logger
import boto3
from moviepy.editor import VideoFileClip, CompositeVideoClip, TextClip, ColorClip
import os
import tempfile
import requests

from ..base import BaseWorker
from ...config import settings


class RenderWorker(BaseWorker):
    """Worker for rendering videos with captions and effects using moviepy"""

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

    def _upload_rendered_video(self, upload_id: str, output_path: str) -> str:
        """
        Upload rendered video to S3/R2
        
        Args:
            upload_id: Upload identifier
            output_path: Local path to rendered video
            
        Returns:
            S3/R2 object key
        """
        s3 = self._get_s3_client()
        output_key = f"renders/{upload_id}/output.mp4"
        
        s3.upload_file(output_path, settings.s3_bucket_name, output_key)
        return output_key

    def _upload_render_result(self, upload_id: str, render_data: Dict[str, Any]) -> str:
        """
        Upload render result metadata to the API
        
        Args:
            upload_id: Upload identifier
            render_data: Render result metadata
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/render/save",
            json={
                "uploadId": upload_id,
                "render": render_data,
            },
        )
        response.raise_for_status()
        return response.json()

    def _create_subtitle_clips(self, transcription: Dict[str, Any], video_duration: float):
        """
        Create subtitle clips from transcription
        
        Args:
            transcription: Transcription data with segments
            video_duration: Duration of the video
            
        Returns:
            List of TextClip objects
        """
        subtitle_clips = []
        
        for segment in transcription.get("segments", []):
            start = segment["start"]
            end = segment["end"]
            text = segment["text"]
            
            # Create subtitle clip
            txt_clip = TextClip(
                text,
                fontsize=24,
                color='white',
                font='Arial',
                stroke_color='black',
                stroke_width=1,
                align='center',
                size=(video.width * 0.8, None)
            )
            
            txt_clip = txt_clip.set_position('center').set_start(start).set_end(end)
            subtitle_clips.append(txt_clip)
        
        return subtitle_clips

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process video rendering job
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey, 
                      transcriptionResult, beatDetectionResult, sceneDetectionResult
            
        Returns:
            Dictionary containing render result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]
        transcription = job_data.get("transcriptionResult")
        beats = job_data.get("beatDetectionResult")
        scenes = job_data.get("sceneDetectionResult")

        logger.info(f"Starting render for upload {upload_id}: {filename}")

        try:
            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Load video
            logger.info("Loading video...")
            video = VideoFileClip(local_file)
            
            # Create subtitle clips if transcription is available
            final_video = video
            if transcription:
                logger.info("Adding subtitles...")
                subtitle_clips = self._create_subtitle_clips(transcription, video.duration)
                if subtitle_clips:
                    final_video = CompositeVideoClip([video] + subtitle_clips)

            # Write output
            logger.info("Rendering video...")
            with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp_output:
                output_path = tmp_output.name
            
            final_video.write_videofile(
                output_path,
                codec='libx264',
                audio_codec='aac',
                fps=24,
                preset='medium',
                threads=4
            )

            # Cleanup
            video.close()
            if final_video != video:
                final_video.close()
            os.unlink(local_file)

            # Upload rendered video
            logger.info("Uploading rendered video...")
            output_key = await self._upload_rendered_video(upload_id, output_path)

            # Cleanup output file
            os.unlink(output_path)

            # Upload render result metadata
            render_data = {
                "outputKey": output_key,
                "duration": video.duration,
                "hasSubtitles": transcription is not None,
                "hasBeats": beats is not None,
                "hasScenes": scenes is not None,
            }
            
            logger.info("Saving render result to database")
            await self._upload_render_result(upload_id, render_data)

            return {
                "success": True,
                "render": render_data,
                "message": "Video rendered successfully",
            }

        except Exception as e:
            logger.error(f"Render failed: {str(e)}")
            raise
