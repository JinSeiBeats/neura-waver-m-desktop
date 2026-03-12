/**
 * useToast Hook
 *
 * React hook for managing toast notifications with context-based state.
 *
 * @module packages/ui/hooks/useToast
 */

import * as React from 'react';
import type { ToastData, ToastPosition } from '../organisms/ToastContainer';

// Simple ID generator
let toastIdCounter = 0;
const generateToastId = () => `toast-${++toastIdCounter}-${Date.now()}`;

// Default durations by type
const DEFAULT_DURATIONS: Record<ToastData['type'], number> = {
  success: 5000,
  error: 8000,
  warning: 6000,
  info: 5000,
};

// Toast context types
interface ToastContextValue {
  toasts: ToastData[];
  position: ToastPosition;
  maxToasts: number;
  toast: (props: Omit<ToastData, 'id'>) => string;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  warning: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

interface ToastState {
  toasts: ToastData[];
}

type ToastAction =
  | { type: 'ADD_TOAST'; toast: ToastData }
  | { type: 'REMOVE_TOAST'; id: string }
  | { type: 'CLEAR_ALL' };

// Reducer for toast state
function toastReducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts, action.toast],
      };
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.id),
      };
    case 'CLEAR_ALL':
      return {
        ...state,
        toasts: [],
      };
    default:
      return state;
  }
}

// Create context
const ToastContext = React.createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  /** Child components */
  children: React.ReactNode;
  /** Default position for toasts */
  position?: ToastPosition;
  /** Maximum number of visible toasts */
  maxToasts?: number;
}

/**
 * ToastProvider component
 *
 * Provides toast context to child components.
 *
 * @example
 * ```tsx
 * <ToastProvider position="top-right" maxToasts={5}>
 *   <App />
 * </ToastProvider>
 * ```
 */
export function ToastProvider({
  children,
  position = 'top-right',
  maxToasts = 5,
}: ToastProviderProps): React.ReactElement {
  const [state, dispatch] = React.useReducer(toastReducer, { toasts: [] });

  const toast = React.useCallback((props: Omit<ToastData, 'id'>): string => {
    const id = generateToastId();
    const duration = props.duration ?? DEFAULT_DURATIONS[props.type];

    dispatch({
      type: 'ADD_TOAST',
      toast: {
        ...props,
        id,
        duration,
      },
    });

    return id;
  }, []);

  const success = React.useCallback(
    (title: string, description?: string): string => {
      return toast({ type: 'success', title, description });
    },
    [toast]
  );

  const error = React.useCallback(
    (title: string, description?: string): string => {
      return toast({ type: 'error', title, description });
    },
    [toast]
  );

  const warning = React.useCallback(
    (title: string, description?: string): string => {
      return toast({ type: 'warning', title, description });
    },
    [toast]
  );

  const info = React.useCallback(
    (title: string, description?: string): string => {
      return toast({ type: 'info', title, description });
    },
    [toast]
  );

  const dismiss = React.useCallback((id: string): void => {
    dispatch({ type: 'REMOVE_TOAST', id });
  }, []);

  const dismissAll = React.useCallback((): void => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const value = React.useMemo(
    () => ({
      toasts: state.toasts,
      position,
      maxToasts,
      toast,
      success,
      error,
      warning,
      info,
      dismiss,
      dismissAll,
    }),
    [state.toasts, position, maxToasts, toast, success, error, warning, info, dismiss, dismissAll]
  );

  return React.createElement(ToastContext.Provider, { value }, children);
}

/**
 * useToast hook
 *
 * Hook for showing and managing toast notifications.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { success, error, dismiss } = useToast();
 *
 *   const handleSave = async () => {
 *     try {
 *       await saveData();
 *       success('Saved!', 'Your changes have been saved.');
 *     } catch (e) {
 *       error('Error', 'Failed to save changes.');
 *     }
 *   };
 *
 *   return <button onClick={handleSave}>Save</button>;
 * }
 * ```
 */
export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
}

/**
 * useToastContainer hook
 *
 * Hook for accessing toast container props (for rendering ToastContainer).
 *
 * @example
 * ```tsx
 * function ToastManager() {
 *   const containerProps = useToastContainer();
 *   return <ToastContainer {...containerProps} />;
 * }
 * ```
 */
export function useToastContainer() {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error('useToastContainer must be used within a ToastProvider');
  }

  return {
    toasts: context.toasts,
    position: context.position,
    maxToasts: context.maxToasts,
    onRemove: context.dismiss,
  };
}

export type { ToastContextValue };
export { ToastContext, DEFAULT_DURATIONS };
