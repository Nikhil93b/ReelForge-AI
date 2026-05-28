import pytest
from unittest.mock import Mock, patch
from src.queue.manager import QueueManager
from src.queue.config import settings as queue_settings


@pytest.fixture
def queue_manager():
    """Create a QueueManager instance for testing"""
    return QueueManager()


class TestQueueManager:
    """Test cases for Queue Manager"""

    def test_initialization(self, queue_manager):
        """Test queue manager initialization"""
        assert queue_manager is not None
        assert queue_manager.queues == {}
        assert queue_manager.workers == {}
        assert queue_manager.workers_instances == {}

    @patch('src.queue.connection.RedisConnection.get_connection')
    def test_create_queues(self, mock_redis):
        """Test queue creation"""
        mock_redis_instance = Mock()
        mock_redis.return_value = mock_redis_instance
        
        manager = QueueManager()
        manager.redis = mock_redis_instance
        
        manager.create_queues()
        
        assert len(manager.queues) == 4
        assert queue_settings.audio_analysis_queue in manager.queues
        assert queue_settings.video_analysis_queue in manager.queues
        assert queue_settings.shot_selection_queue in manager.queues
        assert queue_settings.transition_sync_queue in manager.queues

    @patch('src.queue.connection.RedisConnection.get_connection')
    def test_create_workers(self, mock_redis):
        """Test worker creation"""
        mock_redis_instance = Mock()
        mock_redis.return_value = mock_redis_instance
        
        manager = QueueManager()
        manager.redis = mock_redis_instance
        manager.create_queues()
        
        manager.create_workers()
        
        assert len(manager.workers) == 4
        assert 'audio' in manager.workers_instances
        assert 'video' in manager.workers_instances
        assert 'shot' in manager.workers_instances
        assert 'transition' in manager.workers_instances


class TestQueueConfig:
    """Test cases for Queue Configuration"""

    def test_queue_names(self):
        """Test queue name configuration"""
        assert queue_settings.audio_analysis_queue == "audio-analysis"
        assert queue_settings.video_analysis_queue == "video-analysis"
        assert queue_settings.shot_selection_queue == "shot-selection"
        assert queue_settings.transition_sync_queue == "transition-sync"

    def test_job_configuration(self):
        """Test job configuration"""
        assert queue_settings.job_retries == 3
        assert queue_settings.job_timeout == 300
        assert queue_settings.job_backoff_type == "exponential"
        assert queue_settings.job_backoff_delay == 5000

    def test_concurrency_settings(self):
        """Test concurrency settings"""
        assert queue_settings.audio_analysis_concurrency == 5
        assert queue_settings.video_analysis_concurrency == 3
        assert queue_settings.shot_selection_concurrency == 5
        assert queue_settings.transition_sync_concurrency == 5
