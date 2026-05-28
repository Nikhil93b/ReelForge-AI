from typing import Dict, Any, List
from loguru import logger
import boto3
import cv2
import mediapipe as mp
import numpy as np
import os
import tempfile
import requests

from ..base import BaseWorker
from ...config import settings


class VideoAnalysisWorker(BaseWorker):
    """Worker for analyzing video clips for AI-powered shot selection"""

    def __init__(self):
        super().__init__()
        self.s3_client = None
        self.face_detection = mp.solutions.face_detection.FaceDetection(
            model_selection=0, min_detection_confidence=0.5
        )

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

    def _upload_video_analysis(self, upload_id: str, analysis: Dict[str, Any]) -> str:
        """
        Upload video analysis result to the API
        
        Args:
            upload_id: Upload identifier
            analysis: Video analysis result
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/video-analysis/save",
            json={
                "uploadId": upload_id,
                "analysis": analysis,
            },
        )
        response.raise_for_status()
        return response.json()

    def _detect_faces(self, frame: np.ndarray) -> List[Dict[str, Any]]:
        """
        Detect faces in a frame using MediaPipe
        
        Args:
            frame: Video frame (numpy array)
            
        Returns:
            List of face detections with bounding boxes
        """
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Detect faces
        results = self.face_detection.process(rgb_frame)
        
        faces = []
        if results.detections:
            for detection in results.detections:
                bbox = detection.location_data.relative_bounding_box
                h, w = frame.shape[:2]
                
                faces.append({
                    "x": float(bbox.xmin * w),
                    "y": float(bbox.ymin * h),
                    "width": float(bbox.width * w),
                    "height": float(bbox.height * h),
                    "confidence": float(detection.score[0])
                })
        
        return faces

    def _analyze_motion(self, frames: List[np.ndarray], sample_rate: int = 5) -> Dict[str, Any]:
        """
        Analyze motion levels in video
        
        Args:
            frames: List of video frames
            sample_rate: Sample every N frames
            
        Returns:
            Motion analysis data
        """
        motion_scores = []
        prev_frame = None
        
        for i, frame in enumerate(frames):
            if i % sample_rate != 0:
                continue
                
            # Convert to grayscale
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            if prev_frame is not None:
                # Calculate optical flow
                flow = cv2.calcOpticalFlowFarneback(
                    prev_frame, gray, None, 
                    pyr_scale=0.5, levels=3, winsize=15, 
                    iterations=3, poly_n=5, poly_sigma=1.2, 
                    flags=0
                )
                
                # Calculate motion magnitude
                magnitude = np.sqrt(flow[..., 0]**2 + flow[..., 1]**2)
                motion_score = np.mean(magnitude)
                motion_scores.append(motion_score)
            
            prev_frame = gray
        
        if not motion_scores:
            return {"average_motion": 0.0, "motion_type": "static"}
        
        avg_motion = np.mean(motion_scores)
        
        # Classify motion type
        if avg_motion < 2.0:
            motion_type = "static"
        elif avg_motion < 5.0:
            motion_type = "low"
        elif avg_motion < 10.0:
            motion_type = "medium"
        else:
            motion_type = "high"
        
        return {
            "average_motion": float(avg_motion),
            "motion_type": motion_type,
            "motion_scores": [float(m) for m in motion_scores]
        }

    def _analyze_brightness_contrast(self, frame: np.ndarray) -> Dict[str, Any]:
        """
        Analyze brightness and contrast of a frame
        
        Args:
            frame: Video frame
            
        Returns:
            Brightness and contrast data
        """
        # Convert to grayscale
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Calculate brightness (mean pixel value)
        brightness = np.mean(gray)
        
        # Calculate contrast (standard deviation)
        contrast = np.std(gray)
        
        # Classify brightness
        if brightness < 85:
            brightness_level = "dark"
        elif brightness < 170:
            brightness_level = "medium"
        else:
            brightness_level = "bright"
        
        # Classify contrast
        if contrast < 50:
            contrast_level = "low"
        elif contrast < 100:
            contrast_level = "medium"
        else:
            contrast_level = "high"
        
        return {
            "brightness": float(brightness),
            "brightness_level": brightness_level,
            "contrast": float(contrast),
            "contrast_level": contrast_level
        }

    def _analyze_color_grading(self, frame: np.ndarray) -> Dict[str, Any]:
        """
        Analyze color grading of a frame
        
        Args:
            frame: Video frame
            
        Returns:
            Color analysis data
        """
        # Calculate average color per channel
        b, g, r = cv2.split(frame)
        
        avg_b = np.mean(b)
        avg_g = np.mean(g)
        avg_r = np.mean(r)
        
        # Determine dominant color
        if avg_r > avg_g and avg_r > avg_b:
            dominant_color = "warm"
        elif avg_b > avg_g:
            dominant_color = "cool"
        else:
            dominant_color = "neutral"
        
        return {
            "avg_red": float(avg_r),
            "avg_green": float(avg_g),
            "avg_blue": float(avg_b),
            "dominant_color": dominant_color
        }

    def _detect_scenes(self, frames: List[np.ndarray], threshold: float = 30.0) -> List[Dict[str, Any]]:
        """
        Detect scene changes in video
        
        Args:
            frames: List of video frames
            threshold: Scene change threshold
            
        Returns:
            List of scene boundaries
        """
        scenes = []
        prev_frame = None
        scene_start = 0
        
        for i, frame in enumerate(frames):
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            if prev_frame is not None:
                # Calculate frame difference
                diff = cv2.absdiff(prev_frame, gray)
                diff_score = np.mean(diff)
                
                if diff_score > threshold:
                    # Scene change detected
                    scenes.append({
                        "start": scene_start,
                        "end": i,
                        "type": "static" if diff_score < 50 else "dynamic"
                    })
                    scene_start = i
            
            prev_frame = gray
        
        # Add final scene
        if scene_start < len(frames):
            scenes.append({
                "start": scene_start,
                "end": len(frames),
                "type": "static"
            })
        
        return scenes

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process video analysis job
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey
            
        Returns:
            Dictionary containing video analysis result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]

        logger.info(f"Starting video analysis for upload {upload_id}: {filename}")

        try:
            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Open video
            logger.info("Opening video for analysis...")
            cap = cv2.VideoCapture(local_file)
            
            # Get video properties
            fps = cap.get(cv2.CAP_PROP_FPS)
            frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            duration = frame_count / fps if fps > 0 else 0
            
            logger.info(f"Video properties: {frame_count} frames, {fps:.2f} FPS, {duration:.2f}s duration")

            # Sample frames for analysis
            sample_frames = []
            sample_rate = max(1, frame_count // 100)  # Sample ~100 frames
            
            frame_idx = 0
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                if frame_idx % sample_rate == 0:
                    sample_frames.append(frame)
                
                frame_idx += 1
            
            cap.release()
            
            logger.info(f"Sampled {len(sample_frames)} frames for analysis")

            # Analyze faces
            logger.info("Detecting faces...")
            face_detections = []
            has_faces = False
            face_count = 0
            
            for frame in sample_frames[::5]:  # Sample every 5th frame for face detection
                faces = self._detect_faces(frame)
                if faces:
                    has_faces = True
                    face_count = max(face_count, len(faces))
                face_detections.append(len(faces))
            
            avg_face_count = np.mean(face_detections) if face_detections else 0

            # Analyze motion
            logger.info("Analyzing motion...")
            motion_analysis = self._analyze_motion(sample_frames)

            # Analyze brightness and contrast
            logger.info("Analyzing brightness and contrast...")
            brightness_contrast = self._analyze_brightness_contrast(sample_frames[len(sample_frames)//2])

            # Analyze color grading
            logger.info("Analyzing color grading...")
            color_analysis = self._analyze_color_grading(sample_frames[len(sample_frames)//2])

            # Detect scenes
            logger.info("Detecting scenes...")
            scenes = self._detect_scenes(sample_frames)

            # Calculate energy level based on motion
            if motion_analysis["motion_type"] == "static":
                energy = "calm"
            elif motion_analysis["motion_type"] in ["low", "medium"]:
                energy = "moderate"
            else:
                energy = "dynamic"

            analysis_data = {
                "filename": filename,
                "duration": float(duration),
                "fps": float(fps),
                "frame_count": frame_count,
                "has_faces": has_faces,
                "face_count": int(face_count),
                "avg_face_count": float(avg_face_count),
                "brightness": brightness_contrast["brightness"],
                "brightness_level": brightness_contrast["brightness_level"],
                "contrast": brightness_contrast["contrast"],
                "contrast_level": brightness_contrast["contrast_level"],
                "dominant_color": color_analysis["dominant_color"],
                "color_avg": {
                    "red": color_analysis["avg_red"],
                    "green": color_analysis["avg_green"],
                    "blue": color_analysis["avg_blue"]
                },
                "motion": motion_analysis["average_motion"],
                "motion_type": motion_analysis["motion_type"],
                "energy": energy,
                "scenes": scenes,
            }

            logger.info(f"Video analysis complete: {duration:.2f}s, has_faces={has_faces}, motion={motion_analysis['motion_type']}")

            # Cleanup local file
            os.unlink(local_file)

            # Upload video analysis to API
            logger.info("Saving video analysis to database")
            await self._upload_video_analysis(upload_id, analysis_data)

            return {
                "success": True,
                "analysis": analysis_data,
                "message": "Video analysis completed successfully",
            }

        except Exception as e:
            logger.error(f"Video analysis failed: {str(e)}")
            raise
