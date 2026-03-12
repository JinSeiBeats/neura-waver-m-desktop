"use client";

import React from "react";
import { cn } from "../../lib/utils";

export interface OrderChatSectionProps {
  chatId: string | null;
  isLoading?: boolean;
  className?: string;
  // These will be passed to the actual chat components from the web app
  renderChatMessages?: (chatId: string) => React.ReactNode;
  renderChatInput?: (chatId: string) => React.ReactNode;
}

/**
 * OrderChatSection - Displays chat for an order
 * This component is a wrapper that receives the chatId and renders
 * the actual ChatMessages and ChatInput components from the web app.
 * This ensures we use the same chat implementation everywhere.
 */
export const OrderChatSection: React.FC<OrderChatSectionProps> = ({
  chatId,
  isLoading = false,
  className,
  renderChatMessages,
  renderChatInput,
}) => {
  if (isLoading) {
    return (
      <div
        className={cn("bg-card rounded-lg border p-6", className)}
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-sm text-nav-accent-dim">
            Loading chat...
          </div>
        </div>
      </div>
    );
  }

  if (!chatId) {
    return (
      <div
        className={cn("bg-card rounded-lg border p-6", className)}
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="flex items-center justify-center h-64">
          <p className="text-sm text-nav-accent-dim">
            Chat is not available yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-card rounded-lg border overflow-hidden flex flex-col",
        className,
      )}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Chat Header */}
      <div className="border-b border-accent-dim px-6 py-4">
        <h3 className="text-lg font-semibold">Order Chat</h3>
        <p className="text-sm text-nav-accent-dim">
          Discuss order details and requirements
        </p>
      </div>

      {/* Chat Messages - Scrollable */}
      <div className="flex-1 overflow-y-auto min-h-[300px] max-h-[500px]">
        {renderChatMessages ? (
          renderChatMessages(chatId)
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-nav-accent-dim">
              Chat component not configured
            </p>
          </div>
        )}
      </div>

      {/* Chat Input - Fixed at bottom */}
      <div className="border-t border-accent-dim">
        {renderChatInput ? (
          renderChatInput(chatId)
        ) : (
          <div className="p-4">
            <p className="text-sm text-nav-accent-dim">
              Chat input not configured
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
