"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "../../lib/utils";
import { CustomButton } from "../atoms/CustomButton";
import { TextArea } from "../atoms/TextArea";
import { ProfileAvatar } from "../atoms/ProfileAvatar";
import { Send, FileText } from "lucide-react";

export interface OrderChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  senderRole: "business" | "creator";
  message: string;
  timestamp: string;
  isSystemMessage?: boolean;
}

export interface OrderNegotiationChatProps {
  messages: OrderChatMessage[];
  currentUserId: string;
  onSendMessage: (message: string) => Promise<void>;
  className?: string;
}

export const OrderNegotiationChat: React.FC<OrderNegotiationChatProps> = ({
  messages,
  currentUserId,
  onSendMessage,
  className,
}) => {
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(newMessage.trim());
      setNewMessage("");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Header */}
      <div className="p-4 border-b border-accent-dim">
        <h3 className="text-lg font-semibold">Discussion</h3>
        <p className="text-sm text-nav-accent-dim">
          Chat about order specifications
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isOwn = message.senderId === currentUserId;
          const isSystem = message.isSystemMessage;

          if (isSystem) {
            return (
              <div
                key={message.id}
                className="flex items-center justify-center"
              >
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted text-xs text-nav-accent-dim">
                  <FileText className="h-3 w-3" />
                  <span>{message.message}</span>
                  <span className="text-xs">
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                isOwn ? "flex-row-reverse" : "flex-row",
              )}
            >
              <ProfileAvatar
                src={message.senderAvatar}
                alt={message.senderName}
                size={32}
                className="flex-shrink-0"
              />

              <div
                className={cn(
                  "flex flex-col",
                  isOwn ? "items-end" : "items-start",
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  {!isOwn && (
                    <span className="text-xs font-medium">
                      {message.senderName}
                    </span>
                  )}
                  <span className="text-xs text-nav-accent-dim">
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>

                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-4 py-2",
                    isOwn ? "bg-primary text-white" : "bg-muted",
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {message.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-accent-dim">
        <div className="flex gap-2">
          <TextArea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message... (Shift+Enter for new line)"
            className="resize-none flex-1"
            rows={2}
          />
          <CustomButton
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="h-auto px-4"
          >
            <Send className="h-4 w-4" />
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
