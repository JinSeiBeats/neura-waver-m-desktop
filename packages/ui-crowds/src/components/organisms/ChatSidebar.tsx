"use client";

import React from "react";
import { format } from "date-fns";
import { MessageCircle } from "lucide-react";

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

interface ChatUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface ChatSidebarMessage {
  id: string;
  content: string;
  createdAt: Date;
}

interface ChatParticipant {
  userId: string;
  user: ChatUser;
}

interface Chat {
  id: string;
  participants: ChatParticipant[];
  messages: ChatSidebarMessage[];
}

interface ChatSidebarProps {
  chats: Chat[];
  currentUserId: string;
  activeChat?: string | null;
  onChatSelect: (chatId: string) => void;
  className?: string;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  chats,
  currentUserId,
  activeChat,
  onChatSelect,
  className,
}) => {
  const getOtherParticipant = (chat: Chat) => {
    const participant = chat.participants.find(
      (p) => p.userId !== currentUserId,
    );
    return participant?.user;
  };

  const getLastMessage = (chat: Chat) => {
    return chat.messages[0] || null;
  };

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Header */}
      <div className="flex-shrink-0 border-b border-accent-dim p-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-secondary-accent-soft" />
          <h2 className="text-lg font-semibold">Messages</h2>
        </div>
        <div className="text-xs text-nav-accent-dim mt-1">
          {chats.length} conversation{chats.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col">
          {chats.length === 0 ? (
            <div className="p-6 text-center text-nav-accent-dim">
              <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No conversations yet</p>
            </div>
          ) : (
            chats.map((chat) => {
              const otherUser = getOtherParticipant(chat);
              const lastMessage = getLastMessage(chat);
              const isActive = activeChat === chat.id;

              if (!otherUser) return null;

              return (
                <button
                  key={chat.id}
                  onClick={() => onChatSelect(chat.id)}
                  className={cn(
                    "flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors",
                    "border-b border-accent-dim last:border-b-0 text-left",
                    isActive && "bg-muted",
                  )}
                >
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <img
                      src={otherUser.image || "/images/placeholder-avatar.png"}
                      alt={otherUser.name || "User"}
                      className="w-full h-full object-cover rounded-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/images/placeholder-avatar.png";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium truncate">
                        {otherUser.name || otherUser.email}
                      </p>
                      {lastMessage && (
                        <span className="text-xs text-nav-accent-dim flex-shrink-0 ml-2">
                          {format(new Date(lastMessage.createdAt), "MMM d")}
                        </span>
                      )}
                    </div>
                    {lastMessage && (
                      <p className="text-sm text-nav-accent-dim truncate">
                        {lastMessage.content}
                      </p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export type { Chat, ChatUser, ChatSidebarMessage, ChatParticipant };
