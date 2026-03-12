// Connection
export { parseRedisUrl, redisConnection } from "./connection";

// Queues
export { QUEUE_NAMES, createQueue } from "./queues";
export type { QueueName } from "./queues";

// Job payload types
export type {
  // Campaign
  SendCampaignJob,
  SendEmailBatchJob,
  // Import
  ImportContactsJob,
  // Automation
  AutomationTriggerJob,
  AutomationActionJob,
  // Scoring
  ScoringJob,
  BulkScoringJob,
  // Cleanup
  CleanupJob,
} from "./jobs";

// Re-export BullMQ primitives for worker creation
export { Queue, Worker } from "bullmq";
export type { Job, ConnectionOptions } from "bullmq";
