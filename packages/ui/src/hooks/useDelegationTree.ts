'use client';

import { useQuery } from '@tanstack/react-query';
import type { DelegationTreeNode } from '../organisms/DelegationTree';

interface DelegationTreeResponse {
  success: boolean;
  ticketId: string;
  tree: DelegationTreeNode[];
  nodeCount: number;
  error?: string;
}

/**
 * Fetch delegation tree for a specific ticket
 */
async function fetchDelegationTree(ticketId: string): Promise<DelegationTreeNode[]> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_ORCHESTRATOR_URL || 'http://localhost:4100'}/api/agent-tasks/delegations/tree/${ticketId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch delegation tree: ${response.statusText}`);
  }

  const data: DelegationTreeResponse = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch delegation tree');
  }

  return data.tree;
}

/**
 * React Query hook for fetching delegation tree
 *
 * @param ticketId - The ticket ID to fetch delegation tree for
 * @param options - React Query options
 * @returns React Query result with delegation tree data
 *
 * @example
 * ```tsx
 * const { data: tree, isLoading, error } = useDelegationTree(ticketId, {
 *   refetchInterval: 5000, // Auto-refresh every 5 seconds
 * })
 * ```
 */
export function useDelegationTree(
  ticketId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) {
  return useQuery({
    queryKey: ['delegationTree', ticketId],
    queryFn: () => {
      if (!ticketId) {
        throw new Error('Ticket ID is required');
      }
      return fetchDelegationTree(ticketId);
    },
    enabled: !!ticketId && (options?.enabled ?? true),
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 30000, // 30 seconds default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}
