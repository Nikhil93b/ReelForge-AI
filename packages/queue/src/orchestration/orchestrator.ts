import { addJob, JobType } from "../client";

export interface OrchestrationConfig {
  uploadId: string;
  userId: string;
  filename: string;
  storageKey: string;
  projectId?: string;
  options?: {
    skipBeatDetection?: boolean;
    skipSceneDetection?: boolean;
  };
}

/**
 * Orchestrates the video processing pipeline:
 * 1. Transcription
 * 2. Beat Detection (optional)
 * 3. Scene Detection (optional)
 * 4. Render
 */
export async function orchestrateVideoProcessing(config: OrchestrationConfig) {
  const { uploadId, userId, filename, storageKey, projectId, options = {} } = config;

  // Step 1: Transcription (always required)
  const transcriptionJob = await addJob(JobType.TRANSCRIPTION, {
    uploadId,
    userId,
    filename,
    storageKey,
    projectId,
    nextStep: options.skipBeatDetection && options.skipSceneDetection ? "render" : undefined,
  });

  console.log(`[Orchestrator] Transcription job queued: ${transcriptionJob.id}`);

  // Note: The actual chaining will be handled by the workers
  // When transcription completes, it should trigger the next step
  // This is a placeholder for the orchestration logic
  // In production, you would use BullMQ's flow or add parent/child job relationships

  return {
    transcriptionJobId: transcriptionJob.id,
    message: "Video processing pipeline started",
  };
}

/**
 * Triggers the next step in the pipeline after a job completes
 * This would be called by the worker when a job finishes successfully
 */
export async function triggerNextStep(
  previousJobType: JobType,
  uploadId: string,
  userId: string,
  filename: string,
  storageKey: string,
  result: any,
  projectId?: string
) {
  switch (previousJobType) {
    case JobType.TRANSCRIPTION:
      // Transcription complete → Beat Detection
      await addJob(JobType.BEAT_DETECTION, {
        uploadId,
        userId,
        filename,
        storageKey,
        projectId,
        transcriptionResult: result,
      });
      console.log(`[Orchestrator] Beat detection job queued for upload ${uploadId}`);
      break;

    case JobType.BEAT_DETECTION:
      // Beat Detection complete → Scene Detection
      await addJob(JobType.SCENE_DETECTION, {
        uploadId,
        userId,
        filename,
        storageKey,
        projectId,
        beatDetectionResult: result,
      });
      console.log(`[Orchestrator] Scene detection job queued for upload ${uploadId}`);
      break;

    case JobType.SCENE_DETECTION:
      // Scene Detection complete → Render
      await addJob(JobType.RENDER, {
        uploadId,
        userId,
        filename,
        storageKey,
        projectId,
        sceneDetectionResult: result,
      });
      console.log(`[Orchestrator] Render job queued for upload ${uploadId}`);
      break;

    case JobType.RENDER:
      // Render complete - pipeline finished
      console.log(`[Orchestrator] Video processing pipeline complete for upload ${uploadId}`);
      break;

    default:
      console.warn(`[Orchestrator] Unknown job type: ${previousJobType}`);
  }
}
