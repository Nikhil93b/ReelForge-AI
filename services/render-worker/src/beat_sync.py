from typing import List, Tuple
from loguru import logger


class BeatSyncEngine:
    """Handles beat synchronization for video cuts"""

    def __init__(self):
        pass

    def align_clips_to_beats(
        self,
        beats: List[float],
        clip_duration: float,
        video_duration: float,
        min_clip_duration: float = 2.0,
    ) -> List[Tuple[float, float]]:
        """Align video clips to beat timestamps"""
        logger.info(f"Aligning clips to {len(beats)} beats")

        clips = []
        current_time = 0.0

        # Find beat positions for cuts
        beat_index = 0
        while current_time < video_duration:
            # Find next beat
            while beat_index < len(beats) and beats[beat_index] < current_time:
                beat_index += 1

            if beat_index >= len(beats):
                # No more beats, use remaining duration
                clip_end = min(current_time + clip_duration, video_duration)
            else:
                # Cut at or before next beat
                beat_time = beats[beat_index]
                clip_end = min(beat_time, current_time + clip_duration)

            # Ensure minimum clip duration
            if clip_end - current_time >= min_clip_duration:
                clips.append((current_time, clip_end))

            current_time = clip_end

        logger.info(f"Generated {len(clips)} clips aligned to beats")
        return clips

    def find_transition_points(
        self,
        beats: List[float],
        scene_changes: List[float],
        min_interval: float = 1.0,
    ) -> List[float]:
        """Find optimal transition points combining beats and scene changes"""
        logger.info("Finding optimal transition points")

        # Combine beats and scene changes
        all_points = sorted(set(beats + scene_changes))

        # Filter points to ensure minimum interval
        filtered_points = []
        last_point = -min_interval

        for point in all_points:
            if point - last_point >= min_interval:
                filtered_points.append(point)
                last_point = point

        logger.info(f"Found {len(filtered_points)} transition points")
        return filtered_points

    def generate_beat_timeline(
        self,
        beats: List[float],
        video_duration: float,
        intro_duration: float = 0.0,
        outro_duration: float = 0.0,
    ) -> List[Tuple[float, float, str]]:
        """Generate a timeline with beat-based segments"""
        logger.info("Generating beat-based timeline")

        timeline = []

        # Add intro if specified
        if intro_duration > 0:
            timeline.append((0.0, intro_duration, "intro"))

        # Add beat-based segments
        for i in range(len(beats) - 1):
            start = max(intro_duration, beats[i])
            end = min(video_duration - outro_duration, beats[i + 1])
            if end > start:
                timeline.append((start, end, "beat"))

        # Add outro if specified
        if outro_duration > 0:
            timeline.append((video_duration - outro_duration, video_duration, "outro"))

        logger.info(f"Generated timeline with {len(timeline)} segments")
        return timeline

    def calculate_transition_duration(
        self,
        beat_interval: float,
        transition_type: str = "cut",
    ) -> float:
        """Calculate transition duration based on beat interval"""
        transition_durations = {
            "cut": 0.0,
            "crossfade": min(0.5, beat_interval * 0.3),
            "zoom": 0.3,
            "slide": 0.4,
        }

        return transition_durations.get(transition_type, 0.0)

    def sync_effects_to_beats(
        self,
        effects: List[dict],
        beats: List[float],
    ) -> List[dict]:
        """Sync visual effects to beat timestamps"""
        logger.info("Syncing effects to beats")

        synced_effects = []
        for effect in effects:
            # Find nearest beat
            nearest_beat = min(beats, key=lambda b: abs(b - effect["timestamp"]))
            effect["timestamp"] = nearest_beat
            synced_effects.append(effect)

        logger.info(f"Synced {len(synced_effects)} effects to beats")
        return synced_effects

    def analyze_beat_pattern(self, beats: List[float]) -> dict:
        """Analyze beat pattern for rhythmic structure"""
        if len(beats) < 2:
            return {"bpm": 0, "pattern": "unknown"}

        # Calculate intervals
        intervals = [beats[i + 1] - beats[i] for i in range(len(beats) - 1)]
        avg_interval = sum(intervals) / len(intervals)

        # Calculate BPM
        bpm = 60.0 / avg_interval if avg_interval > 0 else 0

        # Detect pattern (simple heuristic)
        pattern = "regular"
        if len(intervals) > 4:
            variance = sum((x - avg_interval) ** 2 for x in intervals) / len(intervals)
            if variance > avg_interval * 0.5:
                pattern = "irregular"

        return {
            "bpm": round(bpm, 2),
            "pattern": pattern,
            "avg_interval": round(avg_interval, 3),
        }
