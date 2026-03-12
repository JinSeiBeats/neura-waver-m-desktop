'use client';

import { useEffect, useRef, useState } from 'react';

export interface ActivityState {
  isActive: boolean;
  lastActivityTime: number;
  inactiveDuration: number; // in milliseconds
}

interface UseActivityTrackingOptions {
  awayThreshold?: number; // milliseconds of inactivity before considered 'away' (default: 1 hour)
  checkInterval?: number; // how often to check inactivity (default: 1 minute)
  events?: string[]; // events that count as activity
}

const DEFAULT_AWAY_THRESHOLD = 60 * 60 * 1000; // 1 hour
const DEFAULT_CHECK_INTERVAL = 60 * 1000; // 1 minute
const DEFAULT_EVENTS = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];

/**
 * Hook to track user activity and determine if user should be marked as 'away'
 *
 * Activity is detected through:
 * - Mouse movements, clicks
 * - Keyboard events
 * - Touch events (mobile)
 * - Scroll events
 *
 * Returns:
 * - isActive: true if user was active within awayThreshold
 * - lastActivityTime: timestamp of last activity
 * - inactiveDuration: how long user has been inactive
 */
export function useActivityTracking(options: UseActivityTrackingOptions = {}): ActivityState {
  const {
    awayThreshold = DEFAULT_AWAY_THRESHOLD,
    checkInterval = DEFAULT_CHECK_INTERVAL,
    events = DEFAULT_EVENTS,
  } = options;

  const [lastActivityTime, setLastActivityTime] = useState<number>(Date.now());
  const [inactiveDuration, setInactiveDuration] = useState<number>(0);
  const checkIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Update last activity time
  const updateActivity = () => {
    setLastActivityTime(Date.now());
    setInactiveDuration(0);
  };

  useEffect(() => {
    // Attach activity listeners
    events.forEach((event) => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    // Set up interval to check inactivity duration
    checkIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const duration = now - lastActivityTime;
      setInactiveDuration(duration);
    }, checkInterval);

    return () => {
      // Clean up listeners
      events.forEach((event) => {
        window.removeEventListener(event, updateActivity);
      });

      // Clean up interval
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [lastActivityTime, checkInterval, events]);

  return {
    isActive: inactiveDuration < awayThreshold,
    lastActivityTime,
    inactiveDuration,
  };
}
