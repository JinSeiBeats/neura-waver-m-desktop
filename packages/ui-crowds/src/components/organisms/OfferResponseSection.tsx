"use client";

import React, { useState } from "react";
import { CustomButton } from "../atoms/CustomButton";
import { Send, Paperclip, Smile } from "lucide-react";
import { cn } from "../../lib/utils";

export interface OfferMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  createdAt: string;
  isCurrentUser: boolean;
}

export interface OfferResponseSectionProps {
  messages: OfferMessage[];
  onSendMessage: (message: string) => Promise<void>;
  onAccept: () => Promise<void>;
  onReject: () => Promise<void>;
  onCounterOffer: () => Promise<void>;
  onOpenChat?: () => void;
  isLoading?: boolean;
  className?: string;
  orderStatus?: string;
  viewMode?: "business" | "creator";
  showActionButtons?: boolean; // Controls visibility of Ablehnen/Gegenangebot/Annehmen
}

export const OfferResponseSection: React.FC<OfferResponseSectionProps> = ({
  messages,
  onSendMessage,
  onAccept,
  onReject,
  onCounterOffer,
  onOpenChat,
  isLoading = false,
  className,
  orderStatus,
  viewMode,
  showActionButtons = false,
}) => {
  const [messageInput, setMessageInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(messageInput.trim());
      setMessageInput("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  // Get latest 3 messages to display
  const latestMessages = messages.slice(-3);

  return (
    <div
      className={cn(
        "bg-card rounded-lg border border-border p-6 space-y-6",
        className,
      )}
    >
      {/* Latest Messages Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Latest messages</h3>
            <p className="text-sm text-nav-accent-dim">
              Your latest conversation with the creator
            </p>
          </div>
          {onOpenChat && (
            <CustomButton
              variant="ghost"
              size="sm"
              onClick={onOpenChat}
              className="text-primary hover:text-primary/90"
            >
              Open chat
            </CustomButton>
          )}
        </div>

        {/* Messages Preview */}
        <div className="space-y-3 min-h-[120px]">
          {latestMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-nav-accent-dim">
              No messages yet. Start the conversation below.
            </div>
          ) : (
            latestMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-2",
                  message.isCurrentUser && "flex-row-reverse",
                )}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  {message.senderAvatar ? (
                    <img
                      src={message.senderAvatar}
                      alt={message.senderName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-medium">
                      {message.senderName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={cn(
                    "rounded-lg px-3 py-2 max-w-[70%]",
                    message.isCurrentUser
                      ? "bg-primary text-white"
                      : "bg-muted text-foreground",
                  )}
                >
                  <p className="text-sm break-words">{message.content}</p>
                  <p
                    className={cn(
                      "text-xs mt-1",
                      message.isCurrentUser
                        ? "text-white/70"
                        : "text-nav-accent-dim",
                    )}
                  >
                    {new Date(message.createdAt).toLocaleString("de-DE", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="space-y-4">
        <div className="flex items-end gap-2">
          <CustomButton
            type="button"
            size="icon"
            variant="ghost"
            className="flex-shrink-0"
            disabled={isSending}
          >
            <Paperclip className="h-5 w-5" />
          </CustomButton>
          <CustomButton
            type="button"
            size="icon"
            variant="ghost"
            className="flex-shrink-0"
            disabled={isSending}
          >
            <Smile className="h-5 w-5" />
          </CustomButton>
          <textarea
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message..."
            className="flex-1 min-h-[40px] max-h-[120px] resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-nav-accent-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            rows={1}
            disabled={isSending}
          />
          <CustomButton
            type="submit"
            size="icon"
            disabled={!messageInput.trim() || isSending}
            className="flex-shrink-0"
          >
            <Send className="h-5 w-5" />
          </CustomButton>
        </div>

        {/* Action Buttons - Only show during active review (PENDING status) */}
        {showActionButtons && orderStatus === "PENDING" && (
          <div className="flex items-center gap-3">
            <CustomButton
              type="button"
              variant="outline"
              onClick={onReject}
              disabled={isLoading}
              className="flex-1 border-2 border-primary text-primary hover:bg-primary/10"
            >
              Ablehnen
            </CustomButton>
            <CustomButton
              type="button"
              variant="outline"
              onClick={onCounterOffer}
              disabled={isLoading}
              className="flex-1 border-2 border-primary text-primary hover:bg-primary/10"
            >
              Gegenangebot
            </CustomButton>
            <CustomButton
              type="button"
              onClick={onAccept}
              disabled={isLoading}
              className="flex-1 bg-primary text-white hover:bg-primary/90"
            >
              Annehmen
            </CustomButton>
          </div>
        )}
      </form>
    </div>
  );
};
