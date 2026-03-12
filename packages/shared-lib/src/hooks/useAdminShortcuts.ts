"use client";

import { useEffect, useRef, useCallback } from "react";
import { useAdminNavStore } from "../stores/adminNavStore";

export interface ShortcutDefinition {
  /** Key sequence, e.g. ["g", "d"] for "G then D", or ["?"] for single key */
  keys: string[];
  /** Callback when shortcut fires */
  action: () => void;
  /** Human-readable label for cheat sheet */
  label: string;
  /** Group for cheat sheet display */
  group: string;
}

function isEditableTarget(el: EventTarget | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  return false;
}

/**
 * Gmail-style multi-key keyboard shortcuts for admin panel.
 * Supports sequences like "G then D" with a 1-second timeout between keys.
 * Suppressed when: typing in inputs, command palette is open, or modals are active.
 */
export function useAdminShortcuts(shortcuts: ShortcutDefinition[]) {
  const bufferRef = useRef<string[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  const clearBuffer = useCallback(() => {
    bufferRef.current = [];
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if typing in editable elements
      if (isEditableTarget(e.target)) return;

      // Skip if command palette is open
      if (useAdminNavStore.getState().isCommandPaletteOpen) return;

      // Skip if any modifier key is held (except Shift for single chars)
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();

      // Ignore modifier-only presses
      if (["shift", "control", "alt", "meta"].includes(key)) return;

      // Clear any pending timeout
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      // Add key to buffer
      bufferRef.current.push(key);

      // Check for matches
      for (const shortcut of shortcutsRef.current) {
        const { keys, action } = shortcut;
        const buffer = bufferRef.current;

        if (keys.length === buffer.length) {
          const match = keys.every((k, i) => k.toLowerCase() === buffer[i]);
          if (match) {
            e.preventDefault();
            clearBuffer();
            action();
            return;
          }
        }
      }

      // Check if any shortcut could still match (prefix match)
      const buffer = bufferRef.current;
      const couldMatch = shortcutsRef.current.some((s) => {
        if (s.keys.length <= buffer.length) return false;
        return s.keys.slice(0, buffer.length).every((k, i) => k.toLowerCase() === buffer[i]);
      });

      if (couldMatch) {
        // Set timeout to clear buffer if no follow-up key
        timeoutRef.current = setTimeout(clearBuffer, 1000);
      } else {
        // No possible match — reset
        clearBuffer();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [clearBuffer]);
}
