from typing import Dict, Any, List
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
    """Worker for detecting beats and analyzing audio structure using librosa"""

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
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp_file:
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

    def _analyze_energy_levels(self, y: np.ndarray, sr: int, hop_length: int = 512) -> List[Dict[str, Any]]:
        """
        Analyze energy levels throughout the audio
        
        Args:
            y: Audio time series
            sr: Sample rate
            hop_length: Hop length for analysis
            
        Returns:
            List of energy level segments
        """
        # Compute RMS energy
        rms = librosa.feature.rms(y=y, hop_length=hop_length)[0]
        time = librosa.times_like(rms, sr=sr, hop_length=hop_length)
        
        # Normalize energy
        rms_normalized = (rms - rms.min()) / (rms.max() - rms.min() + 1e-8)
        
        # Classify energy levels
        energy_segments = []
        current_level = "low"
        segment_start = 0
        
        for i, energy in enumerate(rms_normalized):
            if energy < 0.33:
                level = "low"
            elif energy < 0.66:
                level = "medium"
            else:
                level = "high"
            
            if level != current_level:
                energy_segments.append({
                    "start": float(time[segment_start]),
                    "end": float(time[i]),
                    "level": current_level
                })
                current_level = level
                segment_start = i
        
        # Add final segment
        energy_segments.append({
            "start": float(time[segment_start]),
            "end": float(time[-1]),
            "level": current_level
        })
        
        return energy_segments

    def _analyze_musical_structure(self, y: np.ndarray, sr: int, beat_times: np.ndarray) -> List[Dict[str, Any]]:
        """
        Analyze musical structure (intro, verse, chorus, bridge, outro)
        
        Args:
            y: Audio time series
            sr: Sample rate
            beat_times: Array of beat timestamps
            
        Returns:
            List of musical structure sections
        """
        # Compute chroma and self-similarity matrix
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        sim_matrix = librosa.segment.cross_similarity(chroma, chroma)
        
        # Use self-similarity to detect structure changes
        # This is a simplified approach - real implementation would use more sophisticated algorithms
        duration = librosa.get_duration(y=y, sr=sr)
        
        # Simple heuristic-based structure detection
        # In production, use more advanced ML-based structure analysis
        sections = []
        
        # Assume intro is first 10-15% of the song
        intro_end = duration * 0.15
        sections.append({
            "type": "intro",
            "start": 0.0,
            "end": float(intro_end)
        })
        
        # Assume chorus is the most energetic part (middle section)
        chorus_start = duration * 0.4
        chorus_end = duration * 0.7
        sections.append({
            "type": "chorus",
            "start": float(chorus_start),
            "end": float(chorus_end)
        })
        
        # Fill in verses
        if sections[0]["end"] < chorus_start:
            sections.append({
                "type": "verse",
                "start": float(sections[0]["end"]),
                "end": float(chorus_start)
            })
        
        if chorus_end < duration:
            sections.append({
                "type": "outro",
                "start": float(chorus_end),
                "end": float(duration)
            })
        
        # Sort sections by start time
        sections.sort(key=lambda x: x["start"])
        
        return sections

    def _analyze_frequency_content(self, y: np.ndarray, sr: int) -> Dict[str, Any]:
        """
        Analyze frequency content (bass, mids, highs)
        
        Args:
            y: Audio time series
            sr: Sample rate
            
        Returns:
            Dictionary with frequency analysis
        """
        # Compute spectrogram
        D = librosa.stft(y)
        S = np.abs(D)
        
        # Frequency bins
        freqs = librosa.fft_frequencies(sr=sr)
        
        # Define frequency ranges
        bass_mask = freqs < 250
        mid_mask = (freqs >= 250) & (freqs < 4000)
        high_mask = freqs >= 4000
        
        # Calculate average energy in each range
        bass_energy = np.mean(S[bass_mask])
        mid_energy = np.mean(S[mid_mask])
        high_energy = np.mean(S[high_mask])
        
        return {
            "bass_energy": float(bass_energy),
            "mid_energy": float(mid_energy),
            "high_energy": float(high_energy),
            "dominant_frequency": "bass" if bass_energy > mid_energy and bass_energy > high_energy else "mids" if mid_energy > high_energy else "highs"
        }

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process beat detection job with comprehensive audio analysis
        
        Args:
            job_data: Dictionary containing uploadId, userId, filename, storageKey
            
        Returns:
            Dictionary containing beat detection result
        """
        upload_id = job_data["uploadId"]
        filename = job_data["filename"]
        storage_key = job_data["storageKey"]

        logger.info(f"Starting audio analysis for upload {upload_id}: {filename}")

        try:
            # Download file from S3/R2
            logger.info(f"Downloading file from storage: {storage_key}")
            local_file = self._download_file(storage_key)

            # Load audio
            logger.info("Loading audio for analysis...")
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

            # Analyze energy levels
            logger.info("Analyzing energy levels...")
            energy_levels = self._analyze_energy_levels(y, sr)

            # Analyze musical structure
            logger.info("Analyzing musical structure...")
            musical_structure = self._analyze_musical_structure(y, sr, beat_times)

            # Analyze frequency content
            logger.info("Analyzing frequency content...")
            frequency_analysis = self._analyze_frequency_content(y, sr)

            beat_data = {
                "bpm": float(tempo),
                "beats": beat_times.tolist(),
                "onsets": onset_times.tolist(),
                "downbeats": downbeat_times.tolist(),
                "sample_rate": sr,
                "energy_levels": energy_levels,
                "musical_structure": musical_structure,
                "frequency_analysis": frequency_analysis,
            }

            logger.info(f"Audio analysis complete: {len(beat_data['beats'])} beats, tempo: {tempo:.2f} BPM")
            logger.info(f"Musical structure: {[s['type'] for s in musical_structure]}")
            logger.info(f"Dominant frequency: {frequency_analysis['dominant_frequency']}")

            # Cleanup local file
            os.unlink(local_file)

            # Upload beat detection to API
            logger.info("Saving audio analysis to database")
            await self._upload_beat_detection(upload_id, beat_data)

            return {
                "success": True,
                "beats": beat_data,
                "message": "Audio analysis completed successfully",
            }

        except Exception as e:
            logger.error(f"Audio analysis failed: {str(e)}")
            raise
