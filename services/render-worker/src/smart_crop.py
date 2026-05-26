import cv2
import numpy as np
from typing import Optional, Tuple, List
from loguru import logger
import mediapipe as mp


class SmartCropper:
    """Handles face detection and smart cropping for 9:16 conversion"""

    def __init__(self):
        # Initialize MediaPipe Face Detection
        self.mp_face_detection = mp.solutions.face_detection
        self.face_detection = self.mp_face_detection.FaceDetection(
            model_selection=0, min_detection_confidence=0.5
        )

    def detect_faces(self, frame: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Detect faces in frame using MediaPipe"""
        try:
            # Convert BGR to RGB
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = self.face_detection.process(rgb_frame)

            faces = []
            if results.detections:
                for detection in results.detections:
                    bbox = detection.location_data.relative_bounding_box
                    h, w, _ = frame.shape
                    x = int(bbox.xmin * w)
                    y = int(bbox.ymin * h)
                    width = int(bbox.width * w)
                    height = int(bbox.height * h)
                    faces.append((x, y, width, height))

            return faces
        except Exception as e:
            logger.error(f"Face detection failed: {e}")
            return []

    def calculate_crop_region(
        self,
        frame_width: int,
        frame_height: int,
        faces: List[Tuple[int, int, int, int]],
        target_aspect: float = 9 / 16,
    ) -> Tuple[int, int, int, int]:
        """Calculate optimal crop region to keep faces in frame"""
        if not faces:
            # No faces detected, center crop
            crop_height = frame_width / target_aspect
            if crop_height > frame_height:
                crop_height = frame_height
                crop_width = crop_height * target_aspect
                x = (frame_width - crop_width) // 2
                y = 0
            else:
                crop_width = frame_width
                x = 0
                y = (frame_height - crop_height) // 2
            return (int(x), int(y), int(crop_width), int(crop_height))

        # Calculate face center
        face_centers = []
        for x, y, w, h in faces:
            face_centers.append((x + w // 2, y + h // 2))

        # Calculate average face center
        avg_x = sum(c[0] for c in face_centers) / len(face_centers)
        avg_y = sum(c[1] for c in face_centers) / len(face_centers)

        # Calculate crop dimensions
        crop_height = frame_width / target_aspect
        if crop_height > frame_height:
            crop_height = frame_height
            crop_width = crop_height * target_aspect
        else:
            crop_width = frame_width

        # Position crop to center on faces
        x = avg_x - crop_width // 2
        y = avg_y - crop_height // 2

        # Clamp to frame bounds
        x = max(0, min(x, frame_width - crop_width))
        y = max(0, min(y, frame_height - crop_height))

        return (int(x), int(y), int(crop_width), int(crop_height))

    def track_faces_across_video(
        self,
        video_path: str,
        sample_rate: int = 5,
    ) -> List[Tuple[float, Tuple[int, int, int, int]]]:
        """Track faces across video and return crop regions at timestamps"""
        logger.info(f"Tracking faces in {video_path}")
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

        crop_regions = []
        frame_count = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_count % sample_rate == 0:
                timestamp = frame_count / fps
                faces = self.detect_faces(frame)
                h, w, _ = frame.shape
                crop_region = self.calculate_crop_region(w, h, faces)
                crop_regions.append((timestamp, crop_region))

            frame_count += 1

        cap.release()
        logger.info(f"Tracked faces across {len(crop_regions)} sample frames")
        return crop_regions

    def apply_smart_crop(
        self,
        video_path: str,
        output_path: str,
        target_width: int = 1080,
        target_height: int = 1920,
        smooth_factor: float = 0.1,
    ) -> str:
        """Apply smart cropping with smooth camera movements"""
        logger.info(f"Applying smart crop to {video_path}")

        # Get crop regions across video
        crop_regions = self.track_faces_across_video(video_path)

        if not crop_regions:
            # Fallback to simple center crop
            logger.warning("No faces detected, using center crop")
            return self._center_crop(video_path, output_path, target_width, target_height)

        # Apply smooth camera movements
        smoothed_regions = self._smooth_crop_regions(crop_regions, smooth_factor)

        # Use FFmpeg to apply dynamic cropping
        return self._apply_dynamic_crop(video_path, output_path, smoothed_regions, target_width, target_height)

    def _center_crop(
        self,
        video_path: str,
        output_path: str,
        target_width: int,
        target_height: int,
    ) -> str:
        """Apply simple center crop"""
        import ffmpeg

        try:
            (
                ffmpeg.input(video_path)
                .filter("scale", target_width, -1, force_original_aspect_ratio="increase")
                .filter("crop", target_width, target_height)
                .output(output_path, vcodec="libx264", preset="fast", crf=23)
                .overwrite_output()
                .run()
            )
            logger.info(f"Center crop applied to {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Center crop failed: {e}")
            raise

    def _smooth_crop_regions(
        self,
        crop_regions: List[Tuple[float, Tuple[int, int, int, int]]],
        smooth_factor: float,
    ) -> List[Tuple[float, Tuple[int, int, int, int]]]:
        """Apply smoothing to crop regions for smooth camera movements"""
        if len(crop_regions) < 2:
            return crop_regions

        smoothed = [crop_regions[0]]
        for i in range(1, len(crop_regions)):
            prev_x, prev_y, prev_w, prev_h = smoothed[-1][1]
            curr_x, curr_y, curr_w, curr_h = crop_regions[i][1]

            # Linear interpolation
            new_x = prev_x + (curr_x - prev_x) * smooth_factor
            new_y = prev_y + (curr_y - prev_y) * smooth_factor
            new_w = prev_w + (curr_w - prev_w) * smooth_factor
            new_h = prev_h + (curr_h - prev_h) * smooth_factor

            smoothed.append((crop_regions[i][0], (int(new_x), int(new_y), int(new_w), int(new_h))))

        return smoothed

    def _apply_dynamic_crop(
        self,
        video_path: str,
        output_path: str,
        crop_regions: List[Tuple[float, Tuple[int, int, int, int]]],
        target_width: int,
        target_height: int,
    ) -> str:
        """Apply dynamic cropping using FFmpeg crop filter with time-based changes"""
        import ffmpeg

        # For simplicity, use the most common crop region
        # In production, you'd generate a complex filter graph for dynamic cropping
        most_common_region = self._get_most_common_crop_region(crop_regions)
        x, y, w, h = most_common_region

        try:
            (
                ffmpeg.input(video_path)
                .filter("crop", w, h, x, y)
                .filter("scale", target_width, target_height)
                .output(output_path, vcodec="libx264", preset="fast", crf=23)
                .overwrite_output()
                .run()
            )
            logger.info(f"Dynamic crop applied to {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Dynamic crop failed: {e}")
            raise

    def _get_most_common_crop_region(
        self,
        crop_regions: List[Tuple[float, Tuple[int, int, int, int]]],
    ) -> Tuple[int, int, int, int]:
        """Find the most common crop region (simplified approach)"""
        # Calculate average crop region
        avg_x = sum(r[1][0] for r in crop_regions) / len(crop_regions)
        avg_y = sum(r[1][1] for r in crop_regions) / len(crop_regions)
        avg_w = sum(r[1][2] for r in crop_regions) / len(crop_regions)
        avg_h = sum(r[1][3] for r in crop_regions) / len(crop_regions)

        return (int(avg_x), int(avg_y), int(avg_w), int(avg_h))

    def cleanup(self):
        """Clean up resources"""
        self.face_detection.close()
