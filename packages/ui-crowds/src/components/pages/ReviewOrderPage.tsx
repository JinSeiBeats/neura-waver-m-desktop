"use client";

import React, { useState } from "react";
import { cn } from "../../lib/utils";
import {
  OrderDetailEditor,
  OrderDetailData,
} from "../organisms/OrderDetailEditor";
import { OrderStepsSidebar, OrderStep } from "../organisms/OrderStepsSidebar";
import {
  MarketingContainer,
  MarketingImage,
  TopProfile,
} from "../organisms/MarketingContainer";
import { CustomButton } from "../atoms/CustomButton";
import { ProfileAvatar } from "../atoms/ProfileAvatar";
import { Badge } from "../atoms/Badge";
import { TextArea } from "../atoms/TextArea";
import {
  CheckCircle2,
  XCircle,
  MessageSquare,
  Send,
  FileText,
} from "lucide-react";

export interface ReviewParticipant {
  id: string;
  name: string;
  role: "business" | "creator";
  avatar?: string;
  hasAccepted: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  message: string;
  timestamp: string;
  isSystemMessage?: boolean;
}

export interface ReviewOrderPageProps {
  orderId: string;
  orderData: OrderDetailData;
  participants: ReviewParticipant[];
  messages: ChatMessage[];
  currentUserId: string;
  currentUserRole: "business" | "creator";
  onSendMessage: (message: string) => Promise<void>;
  onAccept: () => Promise<void>;
  onDecline: () => Promise<void>;
  onProposeChanges: () => void;
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  className?: string;
}

export const ReviewOrderPage: React.FC<ReviewOrderPageProps> = ({
  orderId,
  orderData,
  participants,
  messages,
  currentUserId,
  currentUserRole,
  onSendMessage,
  onAccept,
  onDecline,
  onProposeChanges,
  topProfiles = [],
  marketingImages = [],
  className,
}) => {
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const currentUser = participants.find((p) => p.role === currentUserRole);
  const otherParticipant = participants.find((p) => p.role !== currentUserRole);
  const allAccepted = participants.every((p) => p.hasAccepted);

  // Calculate steps based on order data
  const steps: OrderStep[] = [
    {
      id: "product",
      label: "Produkt",
      isCompleted: !!orderData.title && orderData.title.trim().length > 0,
    },
    {
      id: "details",
      label: "Details",
      isCompleted: !!orderData.description && orderData.budget > 0,
    },
    {
      id: "briefing",
      label: "Briefing",
      isCompleted:
        orderData.requirements.length > 0 && !!orderData.deliveryDate,
    },
    {
      id: "dosdonts",
      label: "Do's u. Dont's",
      isCompleted:
        orderData.dosAndDonts.dos.length > 0 ||
        orderData.dosAndDonts.donts.length > 0,
    },
    {
      id: "hashtags",
      label: "Hashtags u Links",
      isCompleted: orderData.hashtags.length > 0 || orderData.links.length > 0,
    },
    {
      id: "assets",
      label: "Assets",
      isCompleted: orderData.assets.length > 0,
    },
  ];

  const handleSendMessage = async () => {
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
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    return date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className={cn("h-full", className)}>
      {/* 3-Column Grid Layout */}
      <div
        className="grid h-full"
        style={{
          gridTemplateColumns: "280px 1fr 320px",
          height: "calc(100vh - 80px)",
        }}
      >
        {/* Left: Steps Sidebar (15%) */}
        <div className="p-4 overflow-y-auto">
          <div className="bg-card rounded-lg border-2 border-secondary p-6">
            <OrderStepsSidebar steps={steps} onStepClick={() => {}} />
          </div>
        </div>

        {/* Center: Order Content + Chat (60%) */}
        <div className="p-4 min-w-0 overflow-y-auto">
          <div className="bg-card rounded-lg border-2 border-secondary">
            {/* Order Detail Editor - Read-only view */}
            <OrderDetailEditor
              data={orderData}
              onFieldUpdate={async () => {}} // Read-only in review
              onSaveAsTemplate={() => {}}
              onPublishToMarketplace={() => {}}
              viewMode={currentUserRole}
              orderStatus="REVIEW"
              orderId={orderId}
              isSaving={false}
              className="pointer-events-none opacity-90"
            />

            {/* Integrated Chat Section */}
            <div className="border-t-2 border-secondary p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Latest messages</h3>
                <button
                  className="text-sm text-primary hover:underline"
                  onClick={() => {}}
                >
                  Open chat
                </button>
              </div>

              {/* Messages Display */}
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {messages.slice(-3).map((message) => {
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
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={message.id} className="flex gap-3">
                      <ProfileAvatar
                        src={message.senderAvatar}
                        alt={message.senderName}
                        size={32}
                        className="flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium">
                            {message.senderName}
                          </span>
                          <span className="text-xs text-nav-accent-dim">
                            {formatTimestamp(message.timestamp)}
                          </span>
                        </div>
                        <div className="bg-muted rounded-lg px-4 py-2">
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

              {/* Message Input */}
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 p-3 rounded-lg border border-accent-dim bg-card">
                  <button className="text-nav-accent-dim hover:text-foreground">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                      />
                    </svg>
                  </button>
                  <button className="text-nav-accent-dim hover:text-foreground">
                    <MessageSquare className="h-5 w-5" />
                  </button>
                  <TextArea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Write a message"
                    className="border-0 bg-transparent p-0 resize-none focus-visible:ring-0"
                    rows={1}
                  />
                </div>
                <CustomButton
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isSending}
                  size="icon"
                  className="h-auto"
                >
                  <Send className="h-4 w-4" />
                </CustomButton>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <CustomButton
                  onClick={onDecline}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                >
                  Ablehnen
                </CustomButton>
                <CustomButton
                  onClick={onProposeChanges}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                >
                  Gegenvorschlag
                </CustomButton>
                <CustomButton
                  onClick={onAccept}
                  disabled={currentUser?.hasAccepted}
                  className="flex-1"
                  size="lg"
                >
                  {currentUser?.hasAccepted ? "Akzeptiert" : "Akzeptieren"}
                </CustomButton>
              </div>

              {/* Acceptance Status */}
              {currentUser?.hasAccepted && !allAccepted && (
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Ok sounds good</span>
                  </div>
                  <p className="text-xs text-blue-600 dark:text-blue-500 mt-1">
                    Jan 19, 2025, 1:21 PM
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Marketing Container (25%) */}
        <div className="p-4 overflow-y-auto">
          <div className="bg-card rounded-lg border-2 border-secondary h-full overflow-hidden">
            <MarketingContainer
              topProfiles={topProfiles}
              marketingImages={marketingImages}
              onTopProfileClick={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
