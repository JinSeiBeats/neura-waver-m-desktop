import type { DesignState, ThemeTokens, DesignSystemId, SavedLayout } from '../types';

export class DesignStateClient {
  private baseUrl: string;

  constructor(hubUrl: string) {
    this.baseUrl = `${hubUrl}/api/design-state`;
  }

  async getState(): Promise<DesignState> {
    const res = await fetch(this.baseUrl);
    if (!res.ok) throw new Error(`Failed to fetch design state: ${res.status}`);
    return res.json();
  }

  async publishTheme(theme: ThemeTokens, source: string): Promise<DesignState> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activeTheme: theme, lastUpdatedBy: source }),
    });
    if (!res.ok) throw new Error(`Failed to publish theme: ${res.status}`);
    return res.json();
  }

  async publishDesignSystem(id: DesignSystemId, source: string): Promise<DesignState> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activeDesignSystem: id, lastUpdatedBy: source }),
    });
    if (!res.ok) throw new Error(`Failed to publish design system: ${res.status}`);
    return res.json();
  }

  async publishLayouts(layouts: SavedLayout[], source: string): Promise<DesignState> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ savedLayouts: layouts, lastUpdatedBy: source }),
    });
    if (!res.ok) throw new Error(`Failed to publish layouts: ${res.status}`);
    return res.json();
  }
}
