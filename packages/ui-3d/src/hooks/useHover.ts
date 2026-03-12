/**
 * useHover - Hook for managing hover state in 3D scenes
 * @module @mw/ui-3d/hooks
 */

import { useState, useCallback, useRef } from 'react';

export interface UseHoverOptions<T extends string = string> {
  /** Callback when hover changes */
  onChange?: (hovered: T | null) => void;
  /** Delay before hover is registered (ms) */
  enterDelay?: number;
  /** Delay before hover is cleared (ms) */
  leaveDelay?: number;
}

export interface UseHoverResult<T extends string = string> {
  /** Currently hovered item ID */
  hovered: T | null;
  /** Whether a specific item is hovered */
  isHovered: (id: T) => boolean;
  /** Set hovered item */
  setHovered: (id: T | null) => void;
  /** Handler for pointer enter */
  onPointerEnter: (id: T) => void;
  /** Handler for pointer leave */
  onPointerLeave: (id: T) => void;
  /** Clear hover state */
  clear: () => void;
  /** Create handlers for a specific ID */
  getHandlers: (id: T) => {
    onPointerEnter: () => void;
    onPointerLeave: () => void;
  };
}

/**
 * useHover - Manage hover state for 3D nodes/objects
 *
 * @example
 * ```tsx
 * const { hovered, isHovered, getHandlers } = useHover<string>();
 *
 * // In your component:
 * <InteractiveNode
 *   hovered={isHovered(node.id)}
 *   {...getHandlers(node.id)}
 * />
 * ```
 */
export function useHover<T extends string = string>(
  options: UseHoverOptions<T> = {}
): UseHoverResult<T> {
  const { onChange, enterDelay = 0, leaveDelay = 100 } = options;

  const [hovered, setHoveredState] = useState<T | null>(null);
  const enterTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear any pending timeouts
  const clearTimeouts = useCallback(() => {
    if (enterTimeoutRef.current) {
      clearTimeout(enterTimeoutRef.current);
      enterTimeoutRef.current = null;
    }
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
  }, []);

  // Set hovered item
  const setHovered = useCallback(
    (id: T | null) => {
      clearTimeouts();
      setHoveredState(id);
      onChange?.(id);
    },
    [onChange, clearTimeouts]
  );

  // Check if an item is hovered
  const isHovered = useCallback(
    (id: T) => hovered === id,
    [hovered]
  );

  // Handle pointer enter
  const onPointerEnter = useCallback(
    (id: T) => {
      clearTimeouts();

      if (enterDelay > 0) {
        enterTimeoutRef.current = setTimeout(() => {
          setHoveredState(id);
          onChange?.(id);
        }, enterDelay);
      } else {
        setHoveredState(id);
        onChange?.(id);
      }
    },
    [enterDelay, onChange, clearTimeouts]
  );

  // Handle pointer leave
  const onPointerLeave = useCallback(
    (id: T) => {
      clearTimeouts();

      if (leaveDelay > 0) {
        leaveTimeoutRef.current = setTimeout(() => {
          setHoveredState((current) => {
            if (current === id) {
              onChange?.(null);
              return null;
            }
            return current;
          });
        }, leaveDelay);
      } else {
        setHoveredState((current) => {
          if (current === id) {
            onChange?.(null);
            return null;
          }
          return current;
        });
      }
    },
    [leaveDelay, onChange, clearTimeouts]
  );

  // Clear hover state
  const clear = useCallback(() => {
    clearTimeouts();
    setHoveredState(null);
    onChange?.(null);
  }, [onChange, clearTimeouts]);

  // Create handlers for a specific ID
  const getHandlers = useCallback(
    (id: T) => ({
      onPointerEnter: () => onPointerEnter(id),
      onPointerLeave: () => onPointerLeave(id),
    }),
    [onPointerEnter, onPointerLeave]
  );

  return {
    hovered,
    isHovered,
    setHovered,
    onPointerEnter,
    onPointerLeave,
    clear,
    getHandlers,
  };
}

/**
 * useHoverHistory - Track hover history for tooltips/previews
 */
export interface UseHoverHistoryResult<T extends string = string> {
  /** Current hovered item */
  current: T | null;
  /** Previous hovered item */
  previous: T | null;
  /** Hover history (most recent first) */
  history: T[];
  /** Set current hovered item */
  setCurrent: (id: T | null) => void;
}

export function useHoverHistory<T extends string = string>(
  maxHistory: number = 5
): UseHoverHistoryResult<T> {
  const [current, setCurrent] = useState<T | null>(null);
  const [history, setHistory] = useState<T[]>([]);

  const handleSetCurrent = useCallback(
    (id: T | null) => {
      setCurrent((prev) => {
        if (prev && prev !== id) {
          setHistory((hist) => [prev, ...hist].slice(0, maxHistory));
        }
        return id;
      });
    },
    [maxHistory]
  );

  return {
    current,
    previous: history[0] ?? null,
    history,
    setCurrent: handleSetCurrent,
  };
}
