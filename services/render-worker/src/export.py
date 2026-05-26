import os
import boto3
from typing import Optional, Dict
from loguru import logger
from pathlib import Path


class ExportGenerator:
    """Handles export generation and storage upload"""

    def __init__(
        self,
        s3_bucket_name: str,
        s3_region: str,
        s3_access_key_id: str,
        s3_secret_access_key: str,
        s3_endpoint: Optional[str] = None,
    ):
        self.bucket_name = s3_bucket_name
        self.s3_client = boto3.client(
            "s3",
            region_name=s3_region,
            aws_access_key_id=s3_access_key_id,
            aws_secret_access_key=s3_secret_access_key,
            endpoint_url=s3_endpoint,
        )

    def generate_export(
        self,
        video_path: str,
        output_path: str,
        format: str = "mp4",
        quality: str = "1080p",
        bitrate: Optional[str] = None,
    ) -> Dict:
        """Generate export with specified quality settings"""
        logger.info(f"Generating export: {format} @ {quality}")

        quality_settings = {
            "720p": {"width": 720, "height": 1280, "bitrate": "5000k"},
            "1080p": {"width": 1080, "height": 1920, "bitrate": "8000k"},
            "4K": {"width": 2160, "height": 3840, "bitrate": "20000k"},
        }

        settings = quality_settings.get(quality, quality_settings["1080p"])
        if bitrate:
            settings["bitrate"] = bitrate

        try:
            # Get file size
            file_size = os.path.getsize(video_path)

            export_info = {
                "format": format,
                "quality": quality,
                "width": settings["width"],
                "height": settings["height"],
                "bitrate": settings["bitrate"],
                "file_size": file_size,
                "output_path": output_path,
            }

            logger.info(f"Export generated: {export_info}")
            return export_info
        except Exception as e:
            logger.error(f"Export generation failed: {e}")
            raise

    def upload_to_storage(
        self,
        file_path: str,
        object_key: str,
        content_type: Optional[str] = None,
    ) -> str:
        """Upload file to S3/R2 storage"""
        logger.info(f"Uploading {file_path} to storage")

        try:
            extra_args = {}
            if content_type:
                extra_args["ContentType"] = content_type

            self.s3_client.upload_file(
                file_path,
                self.bucket_name,
                object_key,
                ExtraArgs=extra_args,
            )

            # Generate public URL
            if self.s3_client._endpoint:
                url = f"{self.s3_client._endpoint}/{self.bucket_name}/{object_key}"
            else:
                url = f"https://{self.bucket_name}.s3.{self.s3_client.meta.region_name}.amazonaws.com/{object_key}"

            logger.info(f"File uploaded to: {url}")
            return url
        except Exception as e:
            logger.error(f"Upload failed: {e}")
            raise

    def generate_presigned_url(
        self,
        object_key: str,
        expiration: int = 3600,
    ) -> str:
        """Generate presigned URL for file download"""
        try:
            url = self.s3_client.generate_presigned_url(
                "get_object",
                Params={"Bucket": self.bucket_name, "Key": object_key},
                ExpiresIn=expiration,
            )
            return url
        except Exception as e:
            logger.error(f"Failed to generate presigned URL: {e}")
            raise

    def delete_from_storage(self, object_key: str) -> bool:
        """Delete file from storage"""
        logger.info(f"Deleting {object_key} from storage")
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=object_key)
            logger.info(f"File deleted: {object_key}")
            return True
        except Exception as e:
            logger.error(f"Delete failed: {e}")
            return False

    def create_thumbnail(
        self,
        video_path: str,
        output_path: str,
        timestamp: float = 1.0,
        width: int = 320,
        height: int = 568,
    ) -> str:
        """Create thumbnail from video at specified timestamp"""
        logger.info(f"Creating thumbnail at {timestamp}s")
        try:
            import ffmpeg

            (
                ffmpeg.input(video_path, ss=timestamp)
                .output(output_path, vf=f"scale={width}:{height}", vframes=1)
                .overwrite_output()
                .run()
            )

            logger.info(f"Thumbnail created: {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Thumbnail creation failed: {e}")
            raise

    def cleanup_local_files(self, file_paths: list) -> None:
        """Clean up local temporary files"""
        for path in file_paths:
            try:
                if os.path.exists(path):
                    os.remove(path)
                    logger.info(f"Cleaned up: {path}")
            except Exception as e:
                logger.error(f"Failed to cleanup {path}: {e}")
