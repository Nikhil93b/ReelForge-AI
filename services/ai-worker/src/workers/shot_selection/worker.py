from typing import Dict, Any, List
from loguru import logger
import numpy as np
import requests

from ..base import BaseWorker
from ...config import settings


class ShotSelectionWorker(BaseWorker):
    """Worker for AI-powered shot selection based on beats and prompt"""

    def __init__(self):
        super().__init__()
        self.s3_client = None

    def _get_s3_client(self):
        """Get S3/R2 client"""
        
        Args:
            project_id: Project identifier
            shot_sequence: Shot sequence data
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/shot-selection/save",
            json={
                "projectId": project_id,
                "shotSequence": shot_sequence,
            },
        )
        response.raise_for_status()
        return response.json()

    def _parse_prompt(self, prompt: str) -> Dict[str, Any]:
        """
        Parse user prompt for specific instructions
        
        Args:
            prompt: User's AI instructions
            
        Returns:
            Dictionary with parsed instructions
        """
        instructions = {
            "slow_motion": False,
            "zoom": False,
            "whip_pan": False,
            "light_leaks": False,
            "sunset": False,
            "crescendo": False,
            "dynamic": False,
            "calm": False,
            "faces": False,
        }
        
        prompt_lower = prompt.lower()
        
        # Check for keywords
        if "slow-motion" in prompt_lower or "slow motion" in prompt_lower:
            instructions["slow_motion"] = True
        if "zoom" in prompt_lower:
            instructions["zoom"] = True
        if "whip-pan" in prompt_lower or "whip pan" in prompt_lower:
            instructions["whip_pan"] = True
        if "light leaks" in prompt_lower or "lightleaks" in prompt_lower:
            instructions["light_leaks"] = True
        if "sunset" in prompt_lower or "warm" in prompt_lower:
            instructions["sunset"] = True
        if "crescendo" in prompt_lower or "build" in prompt_lower:
            instructions["crescendo"] = True
        if "dynamic" in prompt_lower or "energetic" in prompt_lower or "action" in prompt_lower:
            instructions["dynamic"] = True
        if "calm" in prompt_lower or "peaceful" in prompt_lower or "slow" in prompt_lower:
            instructions["calm"] = True
        if "face" in prompt_lower or "person" in prompt_lower:
            instructions["faces"] = True
        
        return instructions

    def _score_clip(self, clip: Dict[str, Any], prompt_instructions: Dict[str, Any], 
                   beat_energy: str, musical_section: str) -> float:
        """
        Score a clip based on relevance to prompt and beat
        
        Args:
            clip: Video clip analysis data
            prompt_instructions: Parsed prompt instructions
            beat_energy: Energy level of current beat (low, medium, high)
            musical_section: Current musical section (intro, verse, chorus, outro)
            
        Returns:
            Score for the clip (0-100)
        """
        score = 0.0
        
        # Base score based on visual quality
        if clip["brightness_level"] == "medium":
            score += 20
        elif clip["brightness_level"] == "bright":
            score += 15
        else:
            score += 10
        
        if clip["contrast_level"] in ["medium", "high"]:
            score += 15
        
        # Face bonus if requested
        if prompt_instructions["faces"] and clip["has_faces"]:
            score += 25
        elif not prompt_instructions["faces"] and not clip["has_faces"]:
            score += 10
        
        # Motion matching with beat energy
        if beat_energy == "high":
            if clip["motion_type"] in ["medium", "high"]:
                score += 20
            else:
                score -= 10
        elif beat_energy == "medium":
            if clip["motion_type"] == "medium":
                score += 15
        else:  # low energy
            if clip["motion_type"] in ["static", "low"]:
                score += 20
            else:
                score -= 10
        
        # Color preference
        if prompt_instructions["sunset"] and clip["dominant_color"] == "warm":
            score += 15
        
        # Musical section matching
        if musical_section == "chorus":
            # Prefer best shots for chorus
            if clip["has_faces"]:
                score += 15
            if clip["motion_type"] in ["medium", "high"]:
                score += 10
        elif musical_section == "intro":
            # Prefer calmer shots for intro
            if clip["motion_type"] in ["static", "low"]:
                score += 10
        
        # Normalize score to 0-100
        return min(100, max(0, score))

    def _select_shots_for_beats(self, clips: List[Dict[str, Any]], beats: List[float],
                                prompt_instructions: Dict[str, Any], 
                                energy_levels: List[Dict[str, Any]],
                                musical_structure: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Select optimal shots for each beat
        
        Args:
            clips: List of video clip analysis data
            beats: List of beat timestamps
            prompt_instructions: Parsed prompt instructions
            energy_levels: Energy level segments
            musical_structure: Musical structure sections
            
        Returns:
            Shot sequence with timestamps
        """
        shot_sequence = []
        clip_idx = 0
        num_clips = len(clips)
        
        for i, beat_time in enumerate(beats):
            # Determine current energy level
            current_energy = "medium"
            for energy_seg in energy_levels:
                if energy_seg["start"] <= beat_time <= energy_seg["end"]:
                    current_energy = energy_seg["level"]
                    break
            
            # Determine current musical section
            current_section = "verse"
            for section in musical_structure:
                if section["start"] <= beat_time <= section["end"]:
                    current_section = section["type"]
                    break
            
            # Score all clips for this beat
            clip_scores = []
            for j, clip in enumerate(clips):
                score = self._score_clip(clip, prompt_instructions, current_energy, current_section)
                clip_scores.append((j, score))
            
            # Sort by score (descending)
            clip_scores.sort(key=lambda x: x[1], reverse=True)
            
            # Select best clip (with some variety)
            selected_idx = clip_scores[0][0]
            
            # Calculate shot duration (match to beat interval)
            if i < len(beats) - 1:
                shot_duration = beats[i + 1] - beat_time
            else:
                shot_duration = 0.5  # Default duration for last beat
            
            # Determine effect based on prompt
            effect = "none"
            if prompt_instructions["slow_motion"] and current_energy == "low":
                effect = "slow_motion"
            if prompt_instructions["zoom"] and current_section == "chorus":
                effect = "zoom"
            
            # Determine transition
            transition = "cut"
            if i > 0:
                if current_section == "chorus" and current_energy == "high":
                    transition = "flash"
                elif prompt_instructions["whip_pan"]:
                    transition = "whip_pan"
                elif current_energy == "medium":
                    transition = "crossfade"
            
            shot_sequence.append({
                "clip_index": selected_idx,
                "clip_url": clips[selected_idx].get("url", ""),
                "start_time": float(beat_time),
                "end_time": float(beat_time + shot_duration),
                "beat_index": i,
                "transition": transition,
                "effect": effect,
                "score": clip_scores[0][1]
            })
        
        return shot_sequence

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process shot selection job
        
        Args:
            job_data: Dictionary containing projectId, clips, beats, prompt
            
        Returns:
            Dictionary containing shot selection result
        """
        project_id = job_data["projectId"]
        clips = job_data["clips"]
        beats = job_data["beats"]
        energy_levels = job_data.get("energyLevels", [])
        musical_structure = job_data.get("musicalStructure", [])
        prompt = job_data.get("prompt", "")

        logger.info(f"Starting shot selection for project {project_id}")

        try:
            # Parse prompt for instructions
            logger.info(f"Parsing prompt: {prompt[:100]}...")
            prompt_instructions = self._parse_prompt(prompt)
            logger.info(f"Prompt instructions: {prompt_instructions}")

            # Select shots for each beat
            logger.info(f"Selecting shots for {len(beats)} beats from {len(clips)} clips...")
            shot_sequence = self._select_shots_for_beats(
                clips, beats, prompt_instructions, energy_levels, musical_structure
            )

            logger.info(f"Shot selection complete: {len(shot_sequence)} shots selected")
            logger.info(f"Average shot score: {np.mean([s['score'] for s in shot_sequence]):.2f}")

            # Upload shot selection to API
            logger.info("Saving shot selection to database")
            await self._upload_shot_selection(project_id, shot_sequence)

            return {
                "success": True,
                "shotSequence": shot_sequence,
                "message": "Shot selection completed successfully",
            }

        except Exception as e:
            logger.error(f"Shot selection failed: {str(e)}")
            raise
