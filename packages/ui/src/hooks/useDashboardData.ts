'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  RalphSession,
  RalphIteration,
  AgentNode,
  CommunicationGraph,
} from '../types';
import type { TaskInfo } from '../organisms/TaskPipeline';
import type { GitCommitActivity } from '../molecules/GitActivityFeed';

// Dashboard data structure
export interface DashboardData {
  ralph: {
    session: RalphSession | null;
    iterations: RalphIteration[];
  };
  agents: AgentNode[];
  communication: {
    graph: CommunicationGraph | null;
    recent: unknown[];
  };
  tasks: TaskInfo[];
  git: {
    commits: GitCommitActivity[];
    staged: string[];
    modified: string[];
    branch: string;
  };
}

export interface DashboardDataConfig {
  /** Base URL for API endpoints */
  baseUrl?: string;
  /** Refresh interval in milliseconds (0 to disable) */
  refreshInterval?: number;
  /** Enable SSE streaming for real-time updates */
  enableStreaming?: boolean;
  /** Session ID to track (optional, for filtering) */
  sessionId?: string;
}

export interface DashboardDataState {
  data: DashboardData;
  loading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
}

export interface DashboardDataActions {
  refresh: () => Promise<void>;
  connect: () => void;
  disconnect: () => void;
}

// Default empty data
const createEmptyData = (): DashboardData => ({
  ralph: {
    session: null,
    iterations: [],
  },
  agents: [],
  communication: {
    graph: null,
    recent: [],
  },
  tasks: [],
  git: {
    commits: [],
    staged: [],
    modified: [],
    branch: 'main',
  },
});

/**
 * Hook for managing dashboard data with SSE streaming support
 */
export function useDashboardData(
  config: DashboardDataConfig = {}
): DashboardDataState & DashboardDataActions {
  const {
    baseUrl = '/api/dashboard',
    refreshInterval = 5000,
    enableStreaming = true,
    sessionId,
  } = config;

  const [data, setData] = useState<DashboardData>(createEmptyData());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<
    'disconnected' | 'connecting' | 'connected' | 'error'
  >('disconnected');

  const eventSourceRef = useRef<EventSource | null>(null);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch data from REST API
  const fetchData = useCallback(async () => {
    try {
      const queryParams = sessionId ? `?sessionId=${sessionId}` : '';

      const [ralphRes, agentsRes, commRes, tasksRes, gitRes] = await Promise.all([
        fetch(`${baseUrl}/ralph${queryParams}`),
        fetch(`${baseUrl}/agents${queryParams}`),
        fetch(`${baseUrl}/communication${queryParams}`),
        fetch(`${baseUrl}/tasks${queryParams}`),
        fetch(`${baseUrl}/git${queryParams}`),
      ]);

      const [ralph, agents, communication, tasks, git] = await Promise.all([
        ralphRes.ok ? ralphRes.json() : { session: null, iterations: [] },
        agentsRes.ok ? agentsRes.json() : [],
        commRes.ok ? commRes.json() : { graph: null, recent: [] },
        tasksRes.ok ? tasksRes.json() : [],
        gitRes.ok ? gitRes.json() : { commits: [], staged: [], modified: [], branch: 'main' },
      ]);

      setData({
        ralph: {
          session: ralph.session ? parseRalphSession(ralph.session) : null,
          iterations: ralph.iterations?.map(parseIteration) || [],
        },
        agents: agents.map(parseAgentNode),
        communication: {
          graph: communication.graph ? parseCommunicationGraph(communication.graph) : null,
          recent: communication.recent || [],
        },
        tasks: tasks.map(parseTask),
        git: {
          commits: git.commits?.map(parseGitCommit) || [],
          staged: git.staged || [],
          modified: git.modified || [],
          branch: git.branch || 'main',
        },
      });

      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard data'));
    } finally {
      setLoading(false);
    }
  }, [baseUrl, sessionId]);

  // Connect to SSE stream
  const connect = useCallback(() => {
    if (!enableStreaming) return;
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setConnectionStatus('connecting');
    const queryParams = sessionId ? `?sessionId=${sessionId}` : '';
    const eventSource = new EventSource(`${baseUrl}/stream${queryParams}`);

    eventSource.onopen = () => {
      setConnectionStatus('connected');
      setError(null);
    };

    eventSource.onerror = () => {
      setConnectionStatus('error');
      // Try to reconnect after 5 seconds
      setTimeout(connect, 5000);
    };

    // Handle different event types
    eventSource.addEventListener('ralph', (event) => {
      const update = JSON.parse(event.data);
      setData(prev => ({
        ...prev,
        ralph: {
          session: update.session ? parseRalphSession(update.session) : prev.ralph.session,
          iterations: update.iterations?.map(parseIteration) || prev.ralph.iterations,
        },
      }));
      setLastUpdated(new Date());
    });

    eventSource.addEventListener('agents', (event) => {
      const update = JSON.parse(event.data);
      setData(prev => ({
        ...prev,
        agents: update.agents?.map(parseAgentNode) || prev.agents,
      }));
      setLastUpdated(new Date());
    });

    eventSource.addEventListener('communication', (event) => {
      const update = JSON.parse(event.data);
      setData(prev => ({
        ...prev,
        communication: {
          graph: update.graph ? parseCommunicationGraph(update.graph) : prev.communication.graph,
          recent: update.event
            ? [update.event, ...prev.communication.recent.slice(0, 99)]
            : prev.communication.recent,
        },
      }));
      setLastUpdated(new Date());
    });

    eventSource.addEventListener('tasks', (event) => {
      const update = JSON.parse(event.data);
      setData(prev => ({
        ...prev,
        tasks: update.tasks?.map(parseTask) || prev.tasks,
      }));
      setLastUpdated(new Date());
    });

    eventSource.addEventListener('git', (event) => {
      const update = JSON.parse(event.data);
      setData(prev => ({
        ...prev,
        git: {
          commits: update.commits?.map(parseGitCommit) || prev.git.commits,
          staged: update.staged ?? prev.git.staged,
          modified: update.modified ?? prev.git.modified,
          branch: update.branch ?? prev.git.branch,
        },
      }));
      setLastUpdated(new Date());
    });

    eventSourceRef.current = eventSource;
  }, [baseUrl, enableStreaming, sessionId]);

  // Disconnect from SSE stream
  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setConnectionStatus('disconnected');
  }, []);

  // Manual refresh
  const refresh = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  // Initial fetch and streaming setup
  useEffect(() => {
    fetchData();

    if (enableStreaming) {
      connect();
    }

    return () => {
      disconnect();
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [fetchData, connect, disconnect, enableStreaming]);

  // Polling fallback if not streaming
  useEffect(() => {
    if (!enableStreaming && refreshInterval > 0) {
      const interval = setInterval(fetchData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [enableStreaming, refreshInterval, fetchData]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    connectionStatus,
    refresh,
    connect,
    disconnect,
  };
}

// Type alias for raw JSON from API - represents unknown structure from JSON.parse()
type ApiResponse = Record<string, unknown>;

// Parse functions to convert API responses to typed objects
// These functions accept raw JSON and return properly typed objects
function parseRalphSession(data: ApiResponse): RalphSession {
  const session = data as unknown as RalphSession;
  const branchData = data.branch as ApiResponse | undefined;
  return {
    ...session,
    startedAt: new Date(data.startedAt as string),
    completedAt: data.completedAt ? new Date(data.completedAt as string) : undefined,
    iterations: (data.iterations as ApiResponse[] | undefined)?.map(parseIteration) || [],
    branch: branchData ? {
      name: branchData.name as string,
      baseBranch: branchData.baseBranch as string,
      createdAt: new Date(branchData.createdAt as string),
      totalCommits: branchData.totalCommits as number,
      ahead: branchData.ahead as number,
      behind: branchData.behind as number,
      status: branchData.status as RalphSession['branch'] extends { status: infer S } ? S : never,
    } as RalphSession['branch'] : undefined,
  };
}

function parseIteration(data: ApiResponse): RalphIteration {
  const iteration = data as unknown as RalphIteration;
  return {
    ...iteration,
    startedAt: new Date(data.startedAt as string),
    completedAt: data.completedAt ? new Date(data.completedAt as string) : undefined,
    commits: (data.commits as ApiResponse[] | undefined)?.map((c) => ({
      ...(c as unknown as RalphIteration['commits'][0]),
      timestamp: new Date(c.timestamp as string),
    })) || [],
    gateResults: (data.gateResults as ApiResponse[] | undefined)?.map((g) => ({
      ...(g as unknown as RalphIteration['gateResults'][0]),
      timestamp: new Date(g.timestamp as string),
    })) || [],
  };
}

function parseAgentNode(data: ApiResponse): AgentNode {
  const node = data as unknown as AgentNode;
  return {
    ...node,
    lastActivity: data.lastActivity ? new Date(data.lastActivity as string) : undefined,
  };
}

function parseCommunicationGraph(data: ApiResponse): CommunicationGraph {
  const graph = data as unknown as CommunicationGraph;
  return {
    ...graph,
    timestamp: new Date(data.timestamp as string),
    nodes: (data.nodes as ApiResponse[] | undefined)?.map(parseAgentNode) || [],
    edges: (data.edges as ApiResponse[] | undefined)?.map((e) => ({
      ...(e as unknown as CommunicationGraph['edges'][0]),
      lastMessage: e.lastMessage ? new Date(e.lastMessage as string) : undefined,
    })) || [],
  };
}

function parseTask(data: ApiResponse): TaskInfo {
  const task = data as unknown as TaskInfo;
  return {
    ...task,
    createdAt: new Date(data.createdAt as string),
    startedAt: data.startedAt ? new Date(data.startedAt as string) : undefined,
    completedAt: data.completedAt ? new Date(data.completedAt as string) : undefined,
  };
}

function parseGitCommit(data: ApiResponse): GitCommitActivity {
  const commit = data as unknown as GitCommitActivity;
  return {
    ...commit,
    timestamp: new Date(data.timestamp as string),
  };
}

export default useDashboardData;
