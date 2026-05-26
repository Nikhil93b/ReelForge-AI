import { Queue, Worker, Job, QueueOptions, WorkerOptions } from "bullmq";
import Redis from "ioredis";

export interface QueueConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
}

export enum JobType {
  TRANSCRIPTION = "transcription",
  BEAT_DETECTION = "beat-detection",
  SCENE_DETECTION = "scene-detection",
  RENDER = "render",
}

export interface JobData {
  uploadId: string;
  userId: string;
  [key: string]: any;
}

// Queue instances
let transcriptionQueue: Queue | null = null;
let beatDetectionQueue: Queue | null = null;
let sceneDetectionQueue: Queue | null = null;
let renderQueue: Queue | null = null;

// Redis connection
let redisConnection: Redis | null = null;

function getRedisConnection(): Redis {
  if (!redisConnection) {
    const config: QueueConfig = {
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379"),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || "0"),
    };

    redisConnection = new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db,
      maxRetriesPerRequest: null,
    });
  }

  return redisConnection;
}

export function getQueue(jobType: JobType): Queue {
  const connection = getRedisConnection();
  const queueOptions: QueueOptions = {
    connection,
    defaultJobOptions: {
      removeOnComplete: {
        count: 100,
        age: 24 * 3600, // 24 hours
      },
      removeOnFail: {
        count: 500,
        age: 7 * 24 * 3600, // 7 days
      },
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
    },
  };

  switch (jobType) {
    case JobType.TRANSCRIPTION:
      if (!transcriptionQueue) {
        transcriptionQueue = new Queue("transcription", queueOptions);
      }
      return transcriptionQueue;

    case JobType.BEAT_DETECTION:
      if (!beatDetectionQueue) {
        beatDetectionQueue = new Queue("beat-detection", queueOptions);
      }
      return beatDetectionQueue;

    case JobType.SCENE_DETECTION:
      if (!sceneDetectionQueue) {
        sceneDetectionQueue = new Queue("scene-detection", queueOptions);
      }
      return sceneDetectionQueue;

    case JobType.RENDER:
      if (!renderQueue) {
        renderQueue = new Queue("render", queueOptions);
      }
      return renderQueue;

    default:
      throw new Error(`Unknown job type: ${jobType}`);
  }
}

export async function addJob(
  jobType: JobType,
  data: JobData,
  options?: any
): Promise<Job> {
  const queue = getQueue(jobType);
  return queue.add(jobType, data, options);
}

export async function getJobStatus(
  jobType: JobType,
  jobId: string
): Promise<Job | undefined> {
  const queue = getQueue(jobType);
  return queue.getJob(jobId);
}

export async function cancelJob(
  jobType: JobType,
  jobId: string
): Promise<void> {
  const queue = getQueue(jobType);
  const job = await queue.getJob(jobId);
  if (job) {
    await job.remove();
  }
}

export async function closeQueues(): Promise<void> {
  const queues = [
    transcriptionQueue,
    beatDetectionQueue,
    sceneDetectionQueue,
    renderQueue,
  ];

  await Promise.all(queues.map((queue) => queue?.close()));

  if (redisConnection) {
    await redisConnection.quit();
    redisConnection = null;
  }
}

export { getRedisConnection };
