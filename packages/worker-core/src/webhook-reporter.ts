import { timingSafeEqual } from 'node:crypto';
import type { WebhookEvent } from './types.js';

export class WebhookReporter {
  private url: string;
  private secret: string;

  constructor(url: string, secret: string) {
    this.url = url;
    this.secret = secret;
  }

  async send(event: WebhookEvent): Promise<void> {
    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.secret}`,
        },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        console.error(`Webhook failed: ${response.status} ${response.statusText}`);
      }
    } catch (err) {
      console.error('Webhook error:', err instanceof Error ? err.message : err);
    }
  }

  static verifyToken(provided: string, expected: string): boolean {
    if (provided.length !== expected.length) return false;
    return timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  }
}
