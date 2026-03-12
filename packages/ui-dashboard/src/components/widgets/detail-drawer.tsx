"use client";

import { type ReactNode } from "react";
import { cn } from "../../lib/utils";

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}

export function DetailDrawer({ open, onClose, title, children, footer, width = "max-w-md" }: DetailDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer panel */}
      <div
        className={cn(
          "relative w-full bg-[var(--color-surface)] shadow-2xl animate-[slide-in-right_0.3s_ease-out]",
          width,
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
              <div className="text-lg font-bold text-[var(--color-text)]">{title}</div>
              <button
                onClick={onClose}
                className="rounded-xl p-2 transition-colors hover:bg-[var(--color-border)]/30 text-[var(--color-text-muted)]"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="border-t border-[var(--color-border)] p-6">{footer}</div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
