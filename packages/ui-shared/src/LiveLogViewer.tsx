"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal, Pause, Play, ChevronDown, ChevronUp, Radio } from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ParsedLogEntry {
  timestamp?: string;
  level?: "debug" | "info" | "warn" | "error";
  component?: string;
  message: string;
  meta?: Record<string, unknown>;
}

interface LiveLogViewerProps {
  logs: string[];
  isLive?: boolean;
  maxHeight?: string;
  source?: "worker" | "db";
  maxLines?: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseLogEntry(raw: string): ParsedLogEntry {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && parsed.message) {
      return {
        timestamp: parsed.timestamp,
        level: parsed.level,
        component: parsed.component,
        message: String(parsed.message),
        meta: parsed.meta,
      };
    }
  } catch {
    // Not JSON — treat as plain text
  }
  return { message: raw };
}

function levelColor(level?: string): string {
  switch (level) {
    case "error":
      return "text-red-400";
    case "warn":
      return "text-yellow-400";
    case "info":
      return "text-green-400";
    case "debug":
      return "text-gray-500";
    default:
      return "text-green-400";
  }
}

function formatTimestamp(ts?: string): string {
  if (!ts) return "";
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString("en-GB", { hour12: false }) + "." + String(d.getMilliseconds()).padStart(3, "0");
  } catch {
    return ts;
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LiveLogViewer({
  logs,
  isLive = false,
  maxHeight = "24rem",
  source,
  maxLines = 500,
}: LiveLogViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const truncated = !showAll && logs.length > maxLines;
  const displayLogs = truncated ? logs.slice(-maxLines) : logs;

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && isLive && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayLogs.length, autoScroll, isLive]);

  // Detect manual scroll to disable auto-scroll
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const atBottom = scrollHeight - scrollTop - clientHeight < 40;
    setAutoScroll(atBottom);
  };

  if (displayLogs.length === 0) {
    return (
      <div className="p-4 bg-gray-900 rounded-lg text-center">
        <Terminal className="w-6 h-6 text-gray-600 mx-auto mb-1" />
        <p className="text-xs text-gray-500">No logs available</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800 rounded-t-lg border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[10px] text-gray-400 font-mono">
            {logs.length} line{logs.length !== 1 ? "s" : ""}
          </span>
          {source && (
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                source === "worker"
                  ? "bg-green-900/40 text-green-400"
                  : "bg-gray-700 text-gray-400"
              }`}
            >
              <Radio className="w-2.5 h-2.5" />
              {source === "worker" ? "Live" : "Stored"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {truncated && (
            <button
              onClick={() => setShowAll(true)}
              className="text-[10px] text-blue-400 hover:text-blue-300 px-1.5 py-0.5"
            >
              Show all {logs.length}
            </button>
          )}
          {showAll && logs.length > maxLines && (
            <button
              onClick={() => setShowAll(false)}
              className="text-[10px] text-blue-400 hover:text-blue-300 px-1.5 py-0.5"
            >
              Truncate
            </button>
          )}
          {isLive && (
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className="p-1 text-gray-400 hover:text-gray-200 transition-colors"
              title={autoScroll ? "Pause auto-scroll" : "Resume auto-scroll"}
            >
              {autoScroll ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Log content */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="bg-gray-900 rounded-b-lg overflow-x-auto overflow-y-auto font-mono text-xs leading-relaxed"
        style={{ maxHeight }}
      >
        <table className="w-full">
          <tbody>
            {displayLogs.map((raw, i) => {
              const entry = parseLogEntry(raw);
              return (
                <tr
                  key={i}
                  className="hover:bg-gray-800/50 align-top"
                >
                  {/* Timestamp */}
                  <td className="pl-3 pr-1 py-0.5 text-gray-600 whitespace-nowrap select-none w-0">
                    {formatTimestamp(entry.timestamp)}
                  </td>
                  {/* Level */}
                  <td className={`px-1 py-0.5 whitespace-nowrap select-none w-0 ${levelColor(entry.level)}`}>
                    {entry.level ? `[${entry.level.toUpperCase().padEnd(5)}]` : ""}
                  </td>
                  {/* Component */}
                  <td className="px-1 py-0.5 text-purple-400 whitespace-nowrap select-none w-0">
                    {entry.component ? `[${entry.component}]` : ""}
                  </td>
                  {/* Message */}
                  <td className={`px-1 pr-3 py-0.5 ${levelColor(entry.level)} break-all`}>
                    {entry.message}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Scroll-to-bottom button when not at bottom */}
      {isLive && !autoScroll && (
        <button
          onClick={() => {
            setAutoScroll(true);
            if (containerRef.current) {
              containerRef.current.scrollTop = containerRef.current.scrollHeight;
            }
          }}
          className="absolute bottom-2 right-4 p-1.5 bg-gray-700 hover:bg-gray-600 rounded-full shadow-lg transition-colors"
          title="Scroll to bottom"
        >
          <ChevronDown className="w-3.5 h-3.5 text-gray-300" />
        </button>
      )}
    </div>
  );
}
