import ffmpeg
import os
from typing import List, Dict, Optional
from loguru import logger


class SubtitleRenderer:
    """Handles subtitle rendering with FFmpeg"""

    def __init__(self):
        pass

    def create_srt_file(
        self,
        subtitles: List[Dict],
        output_path: str,
    ) -> str:
        """Create SRT subtitle file from subtitle data"""
        logger.info(f"Creating SRT file: {output_path}")
        try:
            with open(output_path, "w", encoding="utf-8") as f:
                for i, sub in enumerate(subtitles, 1):
                    start_time = self._format_srt_time(sub["start"])
                    end_time = self._format_srt_time(sub["end"])
                    text = sub["text"]
                    f.write(f"{i}\n{start_time} --> {end_time}\n{text}\n\n")
            logger.info(f"SRT file created: {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Failed to create SRT file: {e}")
            raise

    def create_ass_file(
        self,
        subtitles: List[Dict],
        output_path: str,
        style: Optional[Dict] = None,
    ) -> str:
        """Create ASS subtitle file with advanced styling"""
        logger.info(f"Creating ASS file: {output_path}")

        # Default style
        default_style = {
            "fontname": "Arial",
            "fontsize": "48",
            "primary_color": "&H00FFFFFF",
            "secondary_color": "&H000000FF",
            "outline_color": "&H00000000",
            "back_color": "&H80000000",
            "bold": "1",
            "italic": "0",
            "underline": "0",
            "strikeout": "0",
            "scale_x": "100",
            "scale_y": "100",
            "spacing": "0",
            "angle": "0",
            "border_style": "1",
            "outline": "2",
            "shadow": "2",
            "alignment": "2",
            "margin_l": "10",
            "margin_r": "10",
            "margin_v": "30",
            "encoding": "1",
        }

        if style:
            default_style.update(style)

        try:
            with open(output_path, "w", encoding="utf-8") as f:
                # Write ASS header
                f.write("[Script Info]\n")
                f.write("ScriptType: v4.00+\n")
                f.write("Collisions: Normal\n")
                f.write("PlayDepth: 0\n\n")

                # Write styles
                f.write("[V4+ Styles]\n")
                f.write("Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n")
                f.write(
                    f"Style: Default,{default_style['fontname']},{default_style['fontsize']},{default_style['primary_color']},{default_style['secondary_color']},{default_style['outline_color']},{default_style['back_color']},{default_style['bold']},{default_style['italic']},{default_style['underline']},{default_style['strikeout']},{default_style['scale_x']},{default_style['scale_y']},{default_style['spacing']},{default_style['angle']},{default_style['border_style']},{default_style['outline']},{default_style['shadow']},{default_style['alignment']},{default_style['margin_l']},{default_style['margin_r']},{default_style['margin_v']},{default_style['encoding']}\n\n"
                )

                # Write events
                f.write("[Events]\n")
                f.write("Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
                for sub in subtitles:
                    start_time = self._format_ass_time(sub["start"])
                    end_time = self._format_ass_time(sub["end"])
                    text = sub["text"].replace("\n", "\\N")
                    f.write(f"Dialogue: 0,{start_time},{end_time},Default,,0,0,0,,{text}\n")

            logger.info(f"ASS file created: {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Failed to create ASS file: {e}")
            raise

    def burn_subtitles(
        self,
        video_path: str,
        subtitle_path: str,
        output_path: str,
        subtitle_format: str = "ass",
    ) -> str:
        """Burn subtitles into video using FFmpeg"""
        logger.info(f"Burning subtitles into {video_path}")

        try:
            if subtitle_format == "ass":
                # Use ASS subtitles for advanced styling
                (
                    ffmpeg.input(video_path)
                    .output(
                        output_path,
                        vf=f"ass={subtitle_path}",
                        vcodec="libx264",
                        preset="fast",
                        crf=23,
                        acodec="aac",
                    )
                    .overwrite_output()
                    .run()
                )
            elif subtitle_format == "srt":
                # Use SRT subtitles
                (
                    ffmpeg.input(video_path)
                    .output(
                        output_path,
                        vf=f"subtitles={subtitle_path}:force_style='Fontsize=24,PrimaryColour=&H00FFFFFF'",
                        vcodec="libx264",
                        preset="fast",
                        crf=23,
                        acodec="aac",
                    )
                    .overwrite_output()
                    .run()
                )
            else:
                raise ValueError(f"Unsupported subtitle format: {subtitle_format}")

            logger.info(f"Subtitles burned to {output_path}")
            return output_path
        except ffmpeg.Error as e:
            logger.error(f"Failed to burn subtitles: {e}")
            raise

    def create_karaoke_subtitles(
        self,
        words: List[Dict],
        output_path: str,
        style: Optional[Dict] = None,
    ) -> str:
        """Create karaoke-style subtitles with word-level timing"""
        logger.info(f"Creating karaoke subtitles: {output_path}")

        if style is None:
            style = {
                "fontname": "Arial",
                "fontsize": "48",
                "primary_color": "&H00FFFFFF",
                "bold": "1",
            }

        try:
            with open(output_path, "w", encoding="utf-8") as f:
                # Write ASS header
                f.write("[Script Info]\n")
                f.write("ScriptType: v4.00+\n\n")

                # Write styles
                f.write("[V4+ Styles]\n")
                f.write("Format: Name, Fontname, Fontsize, PrimaryColour, Bold\n")
                f.write(f"Style: Default,{style['fontname']},{style['fontsize']},{style['primary_color']},{style['bold']}\n\n")

                # Write events with karaoke timing
                f.write("[Events]\n")
                f.write("Format: Layer, Start, End, Style, Text\n")

                for word in words:
                    start_time = self._format_ass_time(word["start"])
                    end_time = self._format_ass_time(word["end"])
                    duration = word["end"] - word["start"]
                    # Use karaoke effect ({\k<duration>}text)
                    karaoke_text = f"{{\\k{int(duration * 100)}}}{word['text']}"
                    f.write(f"Dialogue: 0,{start_time},{end_time},Default,,{karaoke_text}\n")

            logger.info(f"Karaoke subtitles created: {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Failed to create karaoke subtitles: {e}")
            raise

    def _format_srt_time(self, seconds: float) -> str:
        """Format seconds to SRT time format (HH:MM:SS,mmm)"""
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds % 1) * 1000)
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

    def _format_ass_time(self, seconds: float) -> str:
        """Format seconds to ASS time format (H:MM:SS.cc)"""
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        centis = int((seconds % 1) * 100)
        return f"{hours}:{minutes:02d}:{secs:02d}.{centis:02d}"
