from typing import Dict, Any, List
from loguru import logger
import asyncio
import httpx

from ..workers.beat_detection.worker import BeatDetectionWorker
from ..workers.video_analysis.worker import VideoAnalysisWorker
from ..workers.shot_selection.worker import ShotSelectionWorker
from ..workers.transition_sync.worker import TransitionSyncWorker
from ...config import settings


class AIPipelineOrchestrator:
    """Orchestrates the complete AI pipeline for reel generation"""

    def __init__(self):
        self.beat_detection_worker = BeatDetectionWorker()
        self.video_analysis_worker = VideoAnalysisWorker()
        self.shot_selection_worker = ShotSelectionWorker()
        self.transition_sync_worker = TransitionSyncWorker()

    async def orchestrate_synthesis(self, project_id: str, audio_url: str, 
                                    video_urls: List[str], ai_config: Dict[str, Any]) -> Dict[str, Any]:
        """
        Orchestrate the complete AI synthesis pipeline
        
        Args:
            project_id: Project identifier
            audio_url: URL to audio file
            video_urls: List of URLs to video clips
            ai_config: AI configuration (beat detection, transitions, prompt)
            
        Returns:
            Complete synthesis result
        """
        logger.info(f"Starting AI synthesis orchestration for project {project_id}")

        try:
            # Step 1: Audio Analysis (Beat Detection)
            logger.info("Step 1/5: Audio Analysis")
            audio_result = await self._analyze_audio(project_id, audio_url)
            
            # Step 2: Video Analysis
            logger.info("Step 2/5: Video Analysis")
            video_analyses = await self._analyze_videos(project_id, video_urls)
            
            # Step 3: Shot Selection
            logger.info("Step 3/5: Shot Selection")
            shot_sequence = await self._select_shots(
                project_id, video_analyses, audio_result, ai_config
            )
            
            # Step 4: Transition Synchronization
            logger.info("Step 4/5: Transition Synchronization")
            transition_timeline = await self._synchronize_transitions(
                project_id, audio_result, ai_config
            )
            
            # Step 5: Trigger Rendering
            logger.info("Step 5/5: Trigger Rendering")
            render_result = await self._trigger_rendering(
                project_id, shot_sequence, transition_timeline, audio_result
            )
            
            result = {
                "project_id": project_id,
                "status": "completed",
                "audio_analysis": audio_result,
                "video_analyses": video_analyses,
                "shot_sequence": shot_sequence,
                "transition_timeline": transition_timeline,
                "render_result": render_result,
            }
            
            logger.info(f"AI synthesis orchestration complete for project {project_id}")
            return result

        except Exception as e:
            logger.error(f"AI synthesis orchestration failed for project {project_id}: {str(e)}")
            raise

    async def _analyze_audio(self, project_id: str, audio_url: str) -> Dict[str, Any]:
        """Analyze audio for beat detection"""
        job_data = {
            "uploadId": project_id,
            "userId": "system",
            "filename": f"{project_id}_audio.mp3",
            "storageKey": audio_url,
        }
        
        result = await self.beat_detection_worker.process(job_data)
        return result["beats"]

    async def _analyze_videos(self, project_id: str, video_urls: List[str]) -> List[Dict[str, Any]]:
        """Analyze all video clips"""
        video_analyses = []
        
        for i, video_url in enumerate(video_urls):
            job_data = {
                "uploadId": f"{project_id}_clip_{i}",
                "userId": "system",
                "filename": f"clip_{i}.mp4",
                "storageKey": video_url,
            }
            
            result = await self.video_analysis_worker.process(job_data)
            video_analyses.append({
                "url": video_url,
                "clip_index": i,
                "analysis": result["analysis"]
            })
        
        return video_analyses

    async def _select_shots(self, project_id: str, video_analyses: List[Dict[str, Any]],
                           audio_analysis: Dict[str, Any], ai_config: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Select optimal shots based on AI analysis"""
        job_data = {
            "projectId": project_id,
            "clips": [va["analysis"] for va in video_analyses],
            "beats": audio_analysis["beats"],
            "energyLevels": audio_analysis.get("energy_levels", []),
            "musicalStructure": audio_analysis.get("musical_structure", []),
            "prompt": ai_config.get("prompt", ""),
        }
        
        result = await self.shot_selection_worker.process(job_data)
        return result["shotSequence"]

    async def _synchronize_transitions(self, project_id: str, audio_analysis: Dict[str, Any],
                                      ai_config: Dict[str, Any]) -> Dict[str, Any]:
        """Synchronize transitions to beats"""
        job_data = {
            "projectId": project_id,
            "beats": audio_analysis["beats"],
            "energyLevels": audio_analysis.get("energy_levels", []),
            "musicalStructure": audio_analysis.get("musical_structure", []),
            "aiSuggestedTransitions": ai_config.get("aiSuggestedTransitions", True),
        }
        
        result = await self.transition_sync_worker.process(job_data)
        return result["timeline"]

    async def _trigger_rendering(self, project_id: str, shot_sequence: List[Dict[str, Any]],
                                 transition_timeline: Dict[str, Any], audio_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Trigger the rendering worker"""
        # Call the render worker API
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.render_worker_url}/api/render",
                json={
                    "project_id": project_id,
                    "shot_sequence": shot_sequence,
                    "transition_timeline": transition_timeline,
                    "audio_analysis": audio_analysis,
                },
            )
            response.raise_for_status()
            return response.json()

    async def get_synthesis_status(self, project_id: str) -> Dict[str, Any]:
        """Get the status of synthesis for a project"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.nextauth_url}/api/projects/{project_id}/status"
            )
            response.raise_for_status()
            return response.json()

    async def cancel_synthesis(self, project_id: str) -> Dict[str, Any]:
        """Cancel synthesis for a project"""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.render_worker_url}/api/render/cancel",
                json={"project_id": project_id}
            )
            response.raise_for_status()
            return response.json()
