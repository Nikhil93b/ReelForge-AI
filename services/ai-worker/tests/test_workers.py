import pytest
import asyncio
from unittest.mock import Mock, patch, MagicMock
from src.workers.beat_detection.worker import BeatDetectionWorker
from src.workers.video_analysis.worker import VideoAnalysisWorker
from src.workers.shot_selection.worker import ShotSelectionWorker
from src.workers.transition_sync.worker import TransitionSyncWorker


@pytest.fixture
def beat_detection_worker():
    return BeatDetectionWorker()


@pytest.fixture
def video_analysis_worker():
    return VideoAnalysisWorker()


@pytest.fixture
def shot_selection_worker():
    return ShotSelectionWorker()


@pytest.fixture
def transition_sync_worker():
    return TransitionSyncWorker()


class TestBeatDetectionWorker:
    """Test cases for Beat Detection Worker"""

    @pytest.mark.asyncio
    async def test_process_beat_detection(self, beat_detection_worker):
        """Test beat detection processing"""
        job_data = {
            "uploadId": "test-upload-123",
            "userId": "user-123",
            "filename": "test_audio.mp3",
            "storageKey": "https://example.com/audio.mp3",
        }

        # Mock the download and analysis
        with patch.object(beat_detection_worker, '_download_from_s3') as mock_download:
            with patch.object(beat_detection_worker, '_analyze_beats') as mock_analyze:
                mock_download.return_value = "/tmp/test_audio.mp3"
                mock_analyze.return_value = {
                    "tempo": 120,
                    "beats": [0.0, 0.5, 1.0, 1.5],
                    "energy_levels": [
                        {"start": 0.0, "end": 2.0, "level": "high"}
                    ],
                    "musical_structure": [
                        {"start": 0.0, "end": 4.0, "type": "verse"}
                    ]
                }

                with patch.object(beat_detection_worker, '_upload_beats') as mock_upload:
                    mock_upload.return_value = {"success": True}
                    
                    result = await beat_detection_worker.process(job_data)
                    
                    assert result["success"] is True
                    assert "beats" in result

    def test_parse_prompt(self, beat_detection_worker):
        """Test prompt parsing logic"""
        prompt = "slow-motion zoom with light leaks and dynamic shots"
        instructions = beat_detection_worker._parse_prompt(prompt)
        
        assert instructions["slow_motion"] is True
        assert instructions["zoom"] is True
        assert instructions["light_leaks"] is True
        assert instructions["dynamic"] is True


class TestVideoAnalysisWorker:
    """Test cases for Video Analysis Worker"""

    @pytest.mark.asyncio
    async def test_process_video_analysis(self, video_analysis_worker):
        """Test video analysis processing"""
        job_data = {
            "uploadId": "test-upload-456",
            "userId": "user-123",
            "filename": "test_video.mp4",
            "storageKey": "https://example.com/video.mp4",
        }

        with patch.object(video_analysis_worker, '_download_from_s3') as mock_download:
            with patch.object(video_analysis_worker, '_analyze_video') as mock_analyze:
                mock_download.return_value = "/tmp/test_video.mp4"
                mock_analyze.return_value = {
                    "duration": 10.5,
                    "fps": 30.0,
                    "has_faces": True,
                    "face_count": 2,
                    "brightness": 128.5,
                    "motion": 15.3,
                    "energy": "dynamic"
                }

                with patch.object(video_analysis_worker, '_upload_video_analysis') as mock_upload:
                    mock_upload.return_value = {"success": True}
                    
                    result = await video_analysis_worker.process(job_data)
                    
                    assert result["success"] is True
                    assert "analysis" in result


class TestShotSelectionWorker:
    """Test cases for Shot Selection Worker"""

    def test_parse_prompt(self, shot_selection_worker):
        """Test prompt parsing for shot selection"""
        prompt = "whip-pan zoom with sunset and crescendo"
        instructions = shot_selection_worker._parse_prompt(prompt)
        
        assert instructions["whip_pan"] is True
        assert instructions["zoom"] is True
        assert instructions["sunset"] is True
        assert instructions["crescendo"] is True

    def test_score_clip(self, shot_selection_worker):
        """Test clip scoring logic"""
        clip = {
            "url": "https://example.com/clip1.mp4",
            "has_faces": True,
            "motion": 20.0,
            "energy": "dynamic",
        }
        
        prompt_instructions = {
            "faces": True,
            "dynamic": True,
        }
        
        score = shot_selection_worker._score_clip(clip, prompt_instructions, "high")
        
        assert isinstance(score, float)
        assert score > 0


class TestTransitionSyncWorker:
    """Test cases for Transition Sync Worker"""

    def test_calculate_beat_strength(self, transition_sync_worker):
        """Test beat strength calculation"""
        beats = [0.0, 0.5, 1.0, 1.5, 2.0]
        energy_levels = [
            {"start": 0.0, "end": 1.0, "level": "high"},
            {"start": 1.0, "end": 2.0, "level": "medium"}
        ]
        
        strengths = transition_sync_worker._calculate_beat_strength(beats, energy_levels)
        
        assert len(strengths) == len(beats)
        assert all(s >= 0 and s <= 1 for s in strengths)

    def test_select_transition_type(self, transition_sync_worker):
        """Test transition type selection"""
        transition = transition_sync_worker._select_transition_type(0.8, "high", "chorus")
        
        assert transition in ["cut", "flash", "zoom", "whip_pan", "crossfade", "slide", "dissolve"]

    def test_calculate_transition_duration(self, transition_sync_worker):
        """Test transition duration calculation"""
        duration = transition_sync_worker._calculate_transition_duration(0.5, "crossfade")
        
        assert duration > 0
        assert duration <= 0.5
