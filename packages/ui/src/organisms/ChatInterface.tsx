'use client';

/**
 * ChatInterface - Local AI Chat Component
 *
 * Provides a chat interface for interacting with local LLM via
 * the confidential adapter's /chat endpoint. Designed for read-only
 * access to Node-RED flows for Sophos/OPNsense dashboards.
 *
 * @module packages/ui/organisms/ChatInterface
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Send, Bot, User, AlertCircle, Loader2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

// ============================================================================
// Types
// ============================================================================

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isLoading?: boolean;
  error?: string;
}

export type ChatContextType = 'nodered' | 'sophos' | 'opnsense' | 'none';

export interface ChatInterfaceProps {
  /** Base URL for the confidential adapter */
  apiUrl?: string;
  /** Chat context type for system prompt */
  contextType?: ChatContextType;
  /** Additional context data to send */
  contextData?: Record<string, unknown>;
  /** Title for the chat panel */
  title?: string;
  /** Placeholder text for input */
  placeholder?: string;
  /** Initial collapsed state */
  defaultCollapsed?: boolean;
  /** Callback when message is sent */
  onMessageSent?: (message: string) => void;
  /** Callback when response is received */
  onResponseReceived?: (response: string) => void;
  /** Custom className */
  className?: string;
}

// ============================================================================
// Variants
// ============================================================================

export const chatInterfaceVariants = cva(
  'flex flex-col border border-border rounded-lg overflow-hidden bg-card',
  {
    variants: {
      collapsed: {
        true: 'h-auto',
        false: 'h-[500px]',
      },
    },
    defaultVariants: {
      collapsed: false,
    },
  }
);

export const messageVariants = cva(
  'flex gap-3 p-3 rounded-lg max-w-[85%]',
  {
    variants: {
      role: {
        user: 'bg-primary/10 ml-auto flex-row-reverse',
        assistant: 'bg-muted mr-auto',
        system: 'bg-yellow-500/10 text-yellow-500 text-xs mx-auto max-w-full',
      },
    },
    defaultVariants: {
      role: 'user',
    },
  }
);

// ============================================================================
// Component
// ============================================================================

export function ChatInterface({
  apiUrl = '/api/chat',
  contextType = 'none',
  contextData,
  title = 'AI Assistant',
  placeholder = 'Ask a question about your firewall configuration...',
  defaultCollapsed = false,
  onMessageSent,
  onResponseReceived,
  className,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (!isCollapsed) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isCollapsed]);

  // Focus input when expanded
  useEffect(() => {
    if (!isCollapsed) {
      inputRef.current?.focus();
    }
  }, [isCollapsed]);

  // Generate unique ID for messages
  const generateId = () => `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  // Send message to the API
  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);
    onMessageSent?.(userMessage.content);

    // Add loading message
    const loadingId = generateId();
    setMessages((prev) => [
      ...prev,
      {
        id: loadingId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        isLoading: true,
      },
    ]);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages
            .filter((m) => !m.isLoading && !m.error)
            .concat(userMessage)
            .map((m) => ({
              role: m.role,
              content: m.content,
            })),
          context: {
            type: contextType,
            data: contextData,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();

      // Replace loading message with response
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingId
            ? {
                id: m.id,
                role: 'assistant',
                content: data.message?.content || 'No response received',
                timestamp: data.message?.timestamp || new Date().toISOString(),
              }
            : m
        )
      );

      onResponseReceived?.(data.message?.content || '');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);

      // Replace loading message with error
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingId
            ? {
                id: m.id,
                role: 'assistant',
                content: `Error: ${errorMessage}`,
                timestamp: new Date().toISOString(),
                error: errorMessage,
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, apiUrl, contextType, contextData, onMessageSent, onResponseReceived]);

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Clear chat history
  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className={chatInterfaceVariants({ collapsed: isCollapsed, className })}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50 cursor-pointer"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <span className="font-medium">{title}</span>
          {contextType !== 'none' && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
              {contextType}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && !isCollapsed && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearChat();
              }}
              className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
              title="Clear chat"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          {isCollapsed ? (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronUp className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Chat content (hidden when collapsed) */}
      {!isCollapsed && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Bot className="h-12 w-12 mb-3 opacity-50" />
                <p className="text-sm">Ask me anything about your {contextType === 'none' ? 'system' : contextType} configuration</p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={messageVariants({ role: message.role })}
              >
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {message.role === 'user' ? (
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                      <User className="h-4 w-4 text-primary-foreground" />
                    </div>
                  ) : message.role === 'assistant' ? (
                    <div className="h-8 w-8 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                      {message.isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : (
                        <Bot className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {message.isLoading ? (
                    <span className="text-muted-foreground">Thinking...</span>
                  ) : message.error ? (
                    <div className="flex items-start gap-2 text-red-500">
                      <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{message.content}</span>
                    </div>
                  ) : (
                    <div className="text-sm whitespace-pre-wrap break-words">
                      {message.content}
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground mt-1 block">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Error banner */}
          {error && !messages.some((m) => m.error) && (
            <div className="px-4 py-2 bg-red-500/10 border-t border-red-500/20 text-red-500 text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={placeholder}
                disabled={isLoading}
                rows={1}
                className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default ChatInterface;
