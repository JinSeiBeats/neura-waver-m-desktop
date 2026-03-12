/**
 * Message Types for Agent Communication
 *
 * @module packages/ui/types/messages
 */

export type MessageType =
  | 'TASK_REQUEST'
  | 'TASK_RESPONSE'
  | 'HANDOFF'
  | 'COORDINATION'
  | 'STATUS_UPDATE'
  | 'QUERY'
  | 'QUERY_RESPONSE'
  | 'ERROR'
  | 'EVENT'
  | 'HEARTBEAT';

export type MessagePriority = 'critical' | 'high' | 'medium' | 'low';

export type DeliveryStatus = 'pending' | 'delivered' | 'acknowledged' | 'failed' | 'expired';

export interface AgentMessage {
  id: string;
  type: MessageType;
  from: string;
  to?: string;
  correlationId: string;
  causationId?: string;
  priority: MessagePriority;
  payload: Record<string, unknown>;
  timestamp: Date;
  ttlMs?: number;
  deliveryStatus: DeliveryStatus;
  sequenceNumber?: number;
  vectorClock?: Record<string, number>;
}
