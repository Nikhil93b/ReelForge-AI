import asyncio
import os
import tempfile
from typing import Dict, Any
from loguru import logger
from pathlib import Path

from ..video_processing import VideoProcessor
from ..smart_crop import SmartCropper
from ..beat_sync import BeatSyncEngine
from ..subtitle_render import SubtitleRenderer
from ..export import ExportGenerator
from ..config import settings


class RenderWorker:
    """Worker for processing render jobs"""

    def __init__(self):
        self.video_processor = VideoProcessor(
            ffmpeg_path=settings.ffmpeg_path,
            ffprobe_path=settings.ffprobe_path,
        )
        self.smart_cropper = SmartCropper()
        self.beat_sync = BeatSyncEngine()
        self.subtitle_renderer = SubtitleRenderer()
        self.export_generator = ExportGenerator(
            s3_bucket_name=settings.s3_bucket_name,
            s3_region=settings.s3_region,
            s3_access_key_id=settings.s3_access_key_id,
            s3_secret_access_key=settings.s3_secret_access_key,
            s3_endpoint=settings.s3_endpoint,
        )

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process a render job"""
        logger.info(f"Processing render job: {job_data.get('job_id')}")

        try:
            # Extract job parameters
            video_url = job_data["video_url"]
            subtitles = job_data.get("subtitles", [])
            beats = job_data.get("beats", [])
            scene_changes = job_data.get("scene_changes", [])
            config = job_data.get("config", {})

            # Create temporary directory for processing
            with tempfile.TemporaryDirectory() as temp_dir:
                temp_path = Path(temp_dir)

                # Download video from storage
                video_path = await self._download_video(video_url, temp_path)

                # Step 1: Smart cropping (9:16 conversion)
                if config.get("smart_crop", True):
                    logger.info("Applying smart cropping")
                    cropped_path = temp_path / "cropped.mp4"
                    self.smart_cropper.apply_smart_crop(
                        str(video_path),
                        str(cropped_path),
                        target_width=settings.output_width,
                        target_height=settings.output_height,
                    )
                    video_path = cropped_path

                # Step 2: Beat sync (align cuts with beats)
                if beats and config.get("beat_sync", True):
                    logger.info("Applying beat sync")
                    clips = self.beat_sync.align_clips_to_beats(
                        beats=beats,
                        clip_duration=config.get("clip_duration", 5.0),
                        video_duration=self.video_processor.get_video_duration(str(video_path)),
                    )
                    # Apply cuts based on beats (simplified - in production would use clips)
                    # For now, we'll use the full video

                # Step 3: Subtitle rendering
                if subtitles and config.get("burn_subtitles", True):
                    logger.info("Burning subtitles")
                    subtitle_path = temp_path / "subtitles.ass"
                    self.subtitle_renderer.create_ass_file(
                        subtitles,
                        str(subtitle_path),
                        style=config.get("subtitle_style"),
                    )
                    subtitled_path = temp_path / "subtitled.mp4"
                    self.subtitle_renderer.burn_subtitles(
                        str(video_path),
                        str(subtitle_path),
                        str(subtitled_path),
                        subtitle_format="ass",
                    )
                    video_path = subtitled_path

                # Step 4: Final export
                logger.info("Generating final export")
                export_path = temp_path / "export.mp4"
                quality = config.get("quality", "1080p")
                self.video_processor.export_video(
                    str(video_path),
                    str(export_path),
                    width=settings.output_width,
                    height=settings.output_height,
                    video_bitrate=settings.output_bitrate,
                    audio_bitrate=settings.output_audio_bitrate,
                )

                # Step 5: Upload to storage
                logger.info("Uploading to storage")
                object_key = f"exports/{job_data['job_id']}.mp4"
                export_url = self.export_generator.upload_to_storage(
                    str(export_path),
                    object_key,
                    content_type="video/mp4",
                )

                # Step 6: Create thumbnail
                if config.get("create_thumbnail", True):
                    logger.info("Creating thumbnail")
                    thumbnail_path = temp_path / "thumbnail.jpg"
                    self.export_generator.create_thumbnail(
                        str(export_path),
                        str(thumbnail_path),
                    )
                    thumbnail_key = f"thumbnails/{job_data['job_id']}.jpg"
                    thumbnail_url = self.export_generator.upload_to_storage(
                        str(thumbnail_path),
                        thumbnail_key,
                        content_type="image/jpeg",
                    )
                else:
                    thumbnail_url = None

                # Prepare result
                result = {
                    "job_id": job_data["job_id"],
                    "status": "completed",
                    "export_url": export_url,
                    "thumbnail_url": thumbnail_url,
                    "quality": quality,
                    "width": settings.output_width,
                    "height": settings.output_height,
                }

                logger.info(f"Render job completed: {job_data['job_id']}")
                return result

        except Exception as e:
            logger.error(f"Render job failed: {job_data.get('job_id')} - {str(e)}")
            raise

    async def _download_video(self, url: str, temp_dir: Path) -> Path:
        """Download video from storage URL"""
        logger.info(f"Downloading video from {url}")
        import httpx

        video_path = temp_dir / "input.mp4"
        async with httpx.AsyncClient() as client:
            response = await client.get(url)
            response.raise_for_status()
            with open(video_path, "wb") as f:
                f.write(response.content)

        logger.info(f"Video downloaded to {video_path}")
        return video_path

    def cleanup(self):
        """Clean up resources"""
        self.smart_cropper.cleanup()
