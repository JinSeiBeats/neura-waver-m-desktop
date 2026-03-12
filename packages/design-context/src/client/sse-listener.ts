import type { DesignState } from '../types';

export type SSECallback = (state: DesignState) => void;

export class SSEListener {
  private eventSource: EventSource | null = null;
  private url: string;
  private callbacks: Set<SSECallback> = new Set();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private reconnectDelay = 1000;

  constructor(hubUrl: string) {
    this.url = `${hubUrl}/api/design-state/stream`;
  }

  connect(): void {
    if (typeof window === 'undefined') return; // SSR guard

    try {
      this.eventSource = new EventSource(this.url);

      this.eventSource.onmessage = (event) => {
        try {
          const state: DesignState = JSON.parse(event.data);
          this.callbacks.forEach(cb => cb(state));
          this.reconnectDelay = 1000; // reset on success
        } catch {
          // ignore parse errors
        }
      };

      this.eventSource.onerror = () => {
        this.disconnect();
        this.scheduleReconnect();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeout) return;
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
      this.connect();
    }, this.reconnectDelay);
  }

  subscribe(callback: SSECallback): () => void {
    this.callbacks.add(callback);
    if (this.callbacks.size === 1) this.connect();
    return () => {
      this.callbacks.delete(callback);
      if (this.callbacks.size === 0) this.disconnect();
    };
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }
}
