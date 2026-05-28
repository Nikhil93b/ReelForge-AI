from typing import Dict, Any, List
from loguru import logger
import numpy as np
import requests

from ..base import BaseWorker
from ...config import settings


class TransitionSyncWorker(BaseWorker):
    """Worker for synchronizing transitions to beats"""

    def __init__(self):
        super().__init__()

    def _upload_transition_timeline(self, project_id: str, timeline: List[Dict[str, Any]]) -> str:
        """
        Upload transition timeline to the API
        
        Args:
            project_id: Project identifier
            timeline: Transition timeline data
            
        Returns:
            API response
        """
        response = requests.post(
            f"{settings.nextauth_url}/api/transition-timeline/save",
            json={
                "projectId": project_id,
                "timeline": timeline,
            },
        )
        response.raise_for_status()
        return response.json()

    def _calculate_beat_strength(self, beat_index: int, total_beats: int, 
                                   energy_levels: List[Dict[str, Any]],
                                   musical_structure: List[Dict[str, Any]],
                                   beat_time: float) -> float:
        """
        Calculate the strength of a beat for transition selection
        
        Args:
            beat_index: Index of the beat
            total_beats: Total number of beats
            energy_levels: Energy level segments
            musical_structure: Musical structure sections
            beat_time: Timestamp of the beat
            
        Returns:
            Beat strength (0-1)
        """
        strength = 0.5
        
        # Check energy level at this beat
        for energy_seg in energy_levels:
            if energy_seg["start"] <= beat_time <= energy_seg["end"]:
                if energy_seg["level"] == "high":
                    strength += 0.3
                elif energy_seg["level"] == "medium":
                    strength += 0.1
                break
        
        # Check musical section
        for section in musical_structure:
            if section["start"] <= beat_time <= section["end"]:
                if section["type"] == "chorus":
                    strength += 0.2
                elif section["type"] == "drop":
                    strength += 0.3
                break
        
        # Downbeats are stronger
        if beat_index % 4 == 0:  # Assuming 4/4 time signature
            strength += 0.1
        
        return min(1.0, strength)

    def _select_transition_type(self, beat_strength: float, energy_level: str,
                                  musical_section: str, ai_suggested: bool) -> str:
        """
        Select transition type based on beat characteristics
        
        Args:
            beat_strength: Strength of the beat (0-1)
            energy_level: Energy level (low, medium, high)
            musical_section: Musical section (intro, verse, chorus, outro)
            ai_suggested: Whether AI suggestions are enabled
            
        Returns:
            Transition type
        """
        if not ai_suggested:
            return "cut"  # Default to simple cuts if AI not enabled
        
        # Strong beats get hard cuts
        if beat_strength > 0.8:
            return "cut"
        
        # Chorus with high energy gets flash or zoom
        if musical_section == "chorus" and energy_level == "high":
            if beat_strength > 0.6:
                return "flash"
            else:
                return "zoom"
        
        # Medium energy gets crossfade or slide
        if energy_level == "medium":
            if beat_strength > 0.5:
                return "crossfade"
            else:
                return "slide"
        
        # Low energy gets dissolve or cut
        if energy_level == "low":
            return "dissolve"
        
        # Default
        return "cut"

    def _calculate_transition_duration(self, beat_interval: float, transition_type: str) -> float:
        """
        Calculate appropriate duration for transition
        
        Args:
            beat_interval: Time between beats
            transition_type: Type of transition
            
        Returns:
            Transition duration in seconds
        """
        if transition_type == "cut":
            return 0.1
        elif transition_type == "flash":
            return 0.2
        elif transition_type == "zoom":
            return 0.3
        elif transition_type == "whip_pan":
            return 0.25
        elif transition_type == "crossfade":
            return min(0.5, beat_interval * 0.5)
        elif transition_type == "slide":
            return 0.3
        elif transition_type == "dissolve":
            return 0.4
        else:
            return 0.2

    def _generate_beat_synced_effects(self, beats: List[float], energy_levels: List[Dict[str, Any]],
                                       musical_structure: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Generate beat-synced visual effects
        
        Args:
            beats: List of beat timestamps
            energy_levels: Energy level segments
            musical_structure: Musical structure sections
            
        Returns:
            List of effects with timestamps
        """
        effects = []
        
        for i, beat_time in enumerate(beats):
            # Determine energy at this beat
            current_energy = "medium"
            for energy_seg in energy_levels:
                if energy_seg["start"] <= beat_time <= energy_seg["end"]:
                    current_energy = energy_seg["level"]
                    break
            
            # Determine musical section
            current_section = "verse"
            for section in musical_structure:
                if section["start"] <= beat_time <= section["end"]:
                    current_section = section["type"]
                    break
            
            # Add effects based on context
            if current_section == "chorus" and current_energy == "high":
                effects.append({
                    "at_time": float(beat_time),
                    "type": "scale",
                    "intensity": 1.1,
                    "duration": 0.1
                })
            
            if i % 4 == 0 and current_energy == "high":
                # Every 4th beat in high energy gets a flash
                effects.append({
                    "at_time": float(beat_time),
                    "type": "flash",
                    "intensity": 0.5,
                    "duration": 0.15
                })
        
        return effects

    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process transition synchronization job
        
        Args:
            job_data: Dictionary containing projectId, beats, energyLevels, 
                      musicalStructure, aiSuggestedTransitions
            
        Returns:
            Dictionary containing transition timeline
        """
        project_id = job_data["projectId"]
        beats = job_data["beats"]
        energy_levels = job_data.get("energyLevels", [])
        musical_structure = job_data.get("musicalStructure", [])
        ai_suggested = job_data.get("aiSuggestedTransitions", True)

        logger.info(f"Starting transition sync for project {project_id}")

        try:
            # Generate transition timeline
            logger.info(f"Generating transitions for {len(beats)} beats...")
            transitions = []
            
            total_beats = len(beats)
            
            for i, beat_time in enumerate(beats):
                # Calculate beat strength
                strength = self._calculate_beat_strength(
                    i, total_beats, energy_levels, musical_structure, beat_time
                )
                
                # Determine energy at this beat
                current_energy = "medium"
                for energy_seg in energy_levels:
                    if energy_seg["start"] <= beat_time <= energy_seg["end"]:
                        current_energy = energy_seg["level"]
                        break
                
                # Determine musical section
                current_section = "verse"
                for section in musical_structure:
                    if section["start"] <= beat_time <= section["end"]:
                        current_section = section["type"]
                        break
                
                # Select transition type
                transition_type = self._select_transition_type(
                    strength, current_energy, current_section, ai_suggested
                )
                
                # Calculate duration
                if i < len(beats) - 1:
                    beat_interval = beats[i + 1] - beat_time
                else:
                    beat_interval = 0.5
                
                duration = self._calculate_transition_duration(beat_interval, transition_type)
                
                transitions.append({
                    "at_time": float(beat_time),
                    "type": transition_type,
                    "duration": float(duration),
                    "strength": float(strength),
                    "energy_level": current_energy,
                    "musical_section": current_section
                })
            
            # Generate beat-synced effects
            logger.info("Generating beat-synced effects...")
            effects = self._generate_beat_synced_effects(beats, energy_levels, musical_structure)
            
            timeline = {
                "transitions": transitions,
                "effects": effects,
                "total_transitions": len(transitions),
                "total_effects": len(effects)
            }
            
            logger.info(f"Transition sync complete: {len(transitions)} transitions, {len(effects)} effects")

            # Upload transition timeline to API
            logger.info("Saving transition timeline to database")
            await self._upload_transition_timeline(project_id, timeline)

            return {
                "success": True,
                "timeline": timeline,
                "message": "Transition synchronization completed successfully",
            }

        except Exception as e:
            logger.error(f"Transition synchronization failed: {str(e)}")
            raise
