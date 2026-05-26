import ffmpeg
import subprocess
import os
from typing import Optional, List
from loguru import logger
from pathlib import Path


class VideoProcessor:
    """Handles FFmpeg video processing operations"""

    def __init__(self, ffmpeg_path: str = "ffmpeg", ffprobe_path: str = "ffprobe"):
        self.ffmpeg_path = ffmpeg_path
        self.ffprobe_path = ffprobe_path

    def extract_audio(self, input_path: str, output_path: str) -> str:
        """Extract audio from video file"""
        logger.info(f"Extracting audio from {input_path}")
        try:
            (
                ffmpeg.input(input_path)
                .output(output_path, acodec="pcm_s16le", ac=1, ar="16000")
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )
            logger.info(f"Audio extracted to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Audio extraction failed: {e}")
            raise

    def cut_video(
        self,
        input_path: str,
        output_path: str,
        start_time: float,
        duration: float,
    ) -> str:
        """Cut video clip from start_time for duration seconds"""
        logger.info(f"Cutting video from {start_time}s for {duration}s")
        try:
            (
                ffmpeg.input(input_path, ss=start_time, t=duration)
                .output(output_path, c="copy")
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )
            logger.info(f"Video cut to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Video cut failed: {e}")
            raise

    def merge_clips(self, input_paths: List[str], output_path: str) -> str:
        """Merge multiple video clips into one"""
        logger.info(f"Merging {len(input_paths)} clips")
        try:
            # Create concat list file
            concat_file = output_path.replace(".mp4", "_concat.txt")
            with open(concat_file, "w") as f:
                for path in input_paths:
                    f.write(f"file '{os.path.abspath(path)}'\n")

            (
                ffmpeg.input(concat_file, format="concat", safe=0)
                .output(output_path, c="copy")
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )

            # Clean up concat file
            os.remove(concat_file)
            logger.info(f"Clips merged to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Merge failed: {e}")
            raise

    def resize_to_aspect_ratio(
        self,
        input_path: str,
        output_path: str,
        width: int = 1080,
        height: int = 1920,
        crop_mode: str = "center",
    ) -> str:
        """Resize video to specified aspect ratio with cropping"""
        logger.info(f"Resizing video to {width}x{height}")
        try:
            if crop_mode == "center":
                # Center crop
                (
                    ffmpeg.input(input_path)
                    .filter("scale", width, -1, force_original_aspect_ratio="increase")
                    .filter("crop", width, height)
                    .output(output_path, vcodec="libx264", preset="fast", crf=23)
                    .overwrite_output()
                    .run(cmd=self.ffmpeg_path)
                )
            else:
                # Simple resize (may distort)
                (
                    ffmpeg.input(input_path)
                    .output(output_path, vf=f"scale={width}:{height}", vcodec="libx264", preset="fast", crf=23)
                    .overwrite_output()
                    .run(cmd=self.ffmpeg_path)
                )

            logger.info(f"Video resized to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Resize failed: {e}")
            raise

    def normalize_audio(self, input_path: str, output_path: str) -> str:
        """Normalize audio levels"""
        logger.info(f"Normalizing audio in {input_path}")
        try:
            # Use loudnorm filter for normalization
            (
                ffmpeg.input(input_path)
                .filter("loudnorm", i=-16, tp=-1.5, lra=11)
                .output(output_path, acodec="aac", audio_bitrate="192k")
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )
            logger.info(f"Audio normalized to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Audio normalization failed: {e}")
            raise

    def add_audio_fade(self, input_path: str, output_path: str, fade_in: float = 0.5, fade_out: float = 0.5) -> str:
        """Add fade in/out to audio"""
        logger.info(f"Adding audio fade to {input_path}")
        try:
            # Get video duration
            probe = ffmpeg.probe(input_path, cmd=self.ffprobe_path)
            duration = float(probe["format"]["duration"])

            (
                ffmpeg.input(input_path)
                .filter("afade", t="in", st=0, d=fade_in)
                .filter("afade", t="out", st=duration - fade_out, d=fade_out)
                .output(output_path, acodec="aac", audio_bitrate="192k")
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )
            logger.info(f"Audio fade added to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Audio fade failed: {e}")
            raise

    def export_video(
        self,
        input_path: str,
        output_path: str,
        width: int = 1080,
        height: int = 1920,
        video_bitrate: str = "8000k",
        audio_bitrate: str = "192k",
    ) -> str:
        """Export video with specified quality settings"""
        logger.info(f"Exporting video to {output_path}")
        try:
            (
                ffmpeg.input(input_path)
                .output(
                    output_path,
                    vcodec="libx264",
                    preset="medium",
                    crf=23,
                    vf=f"scale={width}:{height}",
                    video_bitrate=video_bitrate,
                    acodec="aac",
                    audio_bitrate=audio_bitrate,
                    movflags="+faststart",
                )
                .overwrite_output()
                .run(cmd=self.ffmpeg_path)
            )
            logger.info(f"Video exported to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Export failed: {e}")
            raise

    def get_video_duration(self, input_path: str) -> float:
        """Get video duration in seconds"""
        try:
            probe = ffmpeg.probe(input_path, cmd=self.ffprobe_path)
            return float(probe["format"]["duration"])
        except ffmpeg.Error as e:
            logger.error(f"Failed to get video duration: {e}")
            raise

    def get_video_info(self, input_path: str) -> dict:
        """Get detailed video information"""
        try:
            probe = ffmpeg.probe(input_path, cmd=self.ffprobe_path)
            video_stream = next((s for s in probe["streams"] if s["codec_type"] == "video"), None)
            audio_stream = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)

            return {
                "duration": float(probe["format"]["duration"]),
                "width": int(video_stream["width"]) if video_stream else None,
                "height": int(video_stream["height"]) if video_stream else None,
                "fps": eval(video_stream["r_frame_rate"]) if video_stream else None,
                "video_codec": video_stream["codec_name"] if video_stream else None,
                "audio_codec": audio_stream["codec_name"] if audio_stream else None,
                "audio_channels": int(audio_stream["channels"]) if audio_stream else None,
            }
        except ffmpeg.Error as e:
            logger.error(f"Failed to get video info: {e}")
            raise
