/**
 * ConfidentialAdapterConfig Organism Component
 *
 * Configuration panel for the Confidential Adapter privacy proxy.
 * Manages detection patterns, services, and MCP server settings.
 *
 * @module packages/ui/organisms/ConfidentialAdapterConfig
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Switch } from '../atoms/Switch';
import { Checkbox } from '../atoms/Checkbox';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../molecules/Card';

// Variants for the config panel
const confidentialAdapterConfigVariants = cva('space-y-6', {
  variants: {
    size: {
      default: '',
      compact: 'space-y-4',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

const statsGridVariants = cva('grid gap-4', {
  variants: {
    columns: {
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 3,
  },
});

// Types for the component (generic interface)
export interface SensitiveDataPattern {
  id: string;
  label: string;
}

export interface ProxiedService {
  id: string;
  name: string;
  pathPrefix: string;
  targetUrl: string;
  enabled: boolean;
}

export interface MCPServer {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
}

export interface ConfidentialAdapterStats {
  enabledPatterns: number;
  enabledServices: number;
  enabledMcpServers: number;
}

export interface ConfidentialAdapterConfigProps
  extends VariantProps<typeof confidentialAdapterConfigVariants> {
  /** Whether the proxy is globally enabled */
  enabled: boolean;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Whether a save operation is in progress */
  saving?: boolean;
  /** Available detection patterns */
  patterns: SensitiveDataPattern[];
  /** Currently enabled pattern IDs */
  enabledPatterns: string[];
  /** Confidence threshold (0.0 - 1.0) */
  confidenceThreshold: number;
  /** Whether LLM detection is enabled */
  useLLMDetection: boolean;
  /** Proxied services */
  services: ProxiedService[];
  /** MCP servers */
  mcpServers: MCPServer[];
  /** Statistics */
  stats: ConfidentialAdapterStats;
  /** Callback to toggle proxy enabled state */
  onToggleEnabled: (enabled: boolean) => void;
  /** Callback to toggle a detection pattern */
  onTogglePattern: (patternId: string, enabled: boolean) => void;
  /** Callback to update confidence threshold */
  onUpdateThreshold: (threshold: number) => void;
  /** Callback to toggle LLM detection */
  onToggleLLMDetection: (enabled: boolean) => void;
  /** Callback to toggle a service */
  onToggleService: (serviceId: string, enabled: boolean) => void;
  /** Callback to toggle an MCP server */
  onToggleMCPServer: (serverId: string, enabled: boolean) => void;
  /** Callback to reset to defaults */
  onResetToDefaults: () => void;
  /** Callback to retry loading */
  onRetry?: () => void;
  /** Additional class name */
  className?: string;
}

/**
 * ConfidentialAdapterConfig component for managing privacy proxy settings
 *
 * @example
 * ```tsx
 * <ConfidentialAdapterConfig
 *   enabled={true}
 *   patterns={[{ id: 'ipv4', label: 'IPv4 Addresses' }]}
 *   enabledPatterns={['ipv4']}
 *   confidenceThreshold={0.7}
 *   useLLMDetection={false}
 *   services={[{ id: 'n8n', name: 'n8n', pathPrefix: '/n8n', targetUrl: 'http://n8n:5678', enabled: true }]}
 *   mcpServers={[]}
 *   stats={{ enabledPatterns: 5, enabledServices: 1, enabledMcpServers: 0 }}
 *   onToggleEnabled={(enabled) => console.log(enabled)}
 *   onTogglePattern={(id, enabled) => console.log(id, enabled)}
 *   onUpdateThreshold={(t) => console.log(t)}
 *   onToggleLLMDetection={(enabled) => console.log(enabled)}
 *   onToggleService={(id, enabled) => console.log(id, enabled)}
 *   onToggleMCPServer={(id, enabled) => console.log(id, enabled)}
 *   onResetToDefaults={() => console.log('reset')}
 * />
 * ```
 */
export const ConfidentialAdapterConfig = React.forwardRef<
  HTMLDivElement,
  ConfidentialAdapterConfigProps
>(
  (
    {
      enabled,
      loading = false,
      error = null,
      saving = false,
      patterns,
      enabledPatterns,
      confidenceThreshold,
      useLLMDetection,
      services,
      mcpServers,
      stats,
      onToggleEnabled,
      onTogglePattern,
      onUpdateThreshold,
      onToggleLLMDetection,
      onToggleService,
      onToggleMCPServer,
      onResetToDefaults,
      onRetry,
      size,
      className,
    },
    ref
  ) => {
    const enabledPatternsSet = React.useMemo(
      () => new Set(enabledPatterns),
      [enabledPatterns]
    );

    // Loading state
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-pulse text-muted-foreground">
            Loading configuration...
          </div>
        </div>
      );
    }

    // Error state (when no data available)
    if (error && !patterns.length) {
      return (
        <Card variant="outline" className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4">
            <h3 className="font-medium text-destructive">
              Error loading configuration
            </h3>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="mt-2 text-sm text-primary hover:underline"
              >
                Retry
              </button>
            )}
          </CardContent>
        </Card>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(confidentialAdapterConfigVariants({ size }), className)}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Privacy Proxy Settings</h2>
            <p className="text-sm text-muted-foreground">
              Configure data sanitization for n8n, Node-RED, and MCP servers
            </p>
          </div>
          <div className="flex items-center gap-3">
            {saving && (
              <span className="text-sm text-muted-foreground animate-pulse">
                Saving...
              </span>
            )}
            <button
              onClick={onResetToDefaults}
              disabled={saving}
              className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              Reset to Defaults
            </button>
          </div>
        </div>

        {/* Error banner (when data is available but error occurred) */}
        {error && (
          <Card variant="outline" className="border-yellow-500/50 bg-yellow-500/10">
            <CardContent className="p-3">
              <p className="text-sm text-yellow-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Global Enable/Disable */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Proxy Enabled</CardTitle>
                <CardDescription>
                  Toggle all traffic sanitization on or off
                </CardDescription>
              </div>
              <Switch
                checked={enabled}
                onChange={onToggleEnabled}
                disabled={saving}
                size="lg"
              />
            </div>
          </CardContent>
        </Card>

        {/* Detection Patterns */}
        <Card padding="none">
          <CardHeader className="border-b px-4 py-3">
            <CardTitle>Detection Patterns</CardTitle>
            <CardDescription>
              Select which sensitive data types to detect and sanitize
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {patterns.map((pattern) => (
                <Checkbox
                  key={pattern.id}
                  label={pattern.label}
                  checked={enabledPatternsSet.has(pattern.id)}
                  onChange={(checked) => onTogglePattern(pattern.id, checked)}
                  disabled={saving}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Confidence Threshold */}
        <Card>
          <CardContent className="p-4">
            <div className="mb-4">
              <CardTitle className="text-base">Confidence Threshold</CardTitle>
              <CardDescription>
                Minimum confidence level for pattern detection (0.0 - 1.0)
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => onUpdateThreshold(parseFloat(e.target.value))}
                disabled={saving}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-weaver-primary disabled:opacity-50"
              />
              <span className="text-sm font-mono w-12 text-right">
                {(confidenceThreshold * 100).toFixed(0)}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* LLM Detection Toggle */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">LLM Detection</CardTitle>
                <CardDescription>
                  Use AI for smarter detection (slower, more accurate)
                </CardDescription>
              </div>
              <Switch
                checked={useLLMDetection}
                onChange={onToggleLLMDetection}
                disabled={saving}
                size="lg"
              />
            </div>
          </CardContent>
        </Card>

        {/* Proxied Services */}
        <Card padding="none">
          <CardHeader className="border-b px-4 py-3">
            <CardTitle>Proxied Services</CardTitle>
            <CardDescription>
              Services whose traffic is routed through the privacy proxy
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {services.map((service) => (
              <div
                key={service.id}
                className="px-4 py-3 flex items-center justify-between hover:bg-muted/50"
              >
                <div>
                  <div className="font-medium">{service.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {service.pathPrefix} → {service.targetUrl}
                  </div>
                </div>
                <Switch
                  checked={service.enabled}
                  onChange={(checked) => onToggleService(service.id, checked)}
                  disabled={saving}
                />
              </div>
            ))}
            {services.length === 0 && (
              <div className="px-4 py-8 text-center text-muted-foreground">
                No services configured
              </div>
            )}
          </CardContent>
        </Card>

        {/* MCP Servers */}
        <Card padding="none">
          <CardHeader className="border-b px-4 py-3">
            <CardTitle>MCP Servers</CardTitle>
            <CardDescription>
              Model Context Protocol servers with sanitized communication
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {mcpServers.map((server) => (
              <div
                key={server.id}
                className="px-4 py-3 flex items-center justify-between hover:bg-muted/50"
              >
                <div>
                  <div className="font-medium">{server.name}</div>
                  <div className="text-sm text-muted-foreground">
                    Type: {server.type}
                  </div>
                </div>
                <Switch
                  checked={server.enabled}
                  onChange={(checked) => onToggleMCPServer(server.id, checked)}
                  disabled={saving}
                />
              </div>
            ))}
            {mcpServers.length === 0 && (
              <div className="px-4 py-8 text-center text-muted-foreground">
                No MCP servers configured
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <div className={cn(statsGridVariants({ columns: 3 }))}>
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-primary">
                {stats.enabledPatterns}
              </div>
              <div className="text-sm text-muted-foreground">Active Patterns</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">
                {stats.enabledServices}
              </div>
              <div className="text-sm text-muted-foreground">Enabled Services</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">
                {stats.enabledMcpServers}
              </div>
              <div className="text-sm text-muted-foreground">MCP Servers</div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
);

ConfidentialAdapterConfig.displayName = 'ConfidentialAdapterConfig';

export { confidentialAdapterConfigVariants, statsGridVariants };
export default ConfidentialAdapterConfig;
