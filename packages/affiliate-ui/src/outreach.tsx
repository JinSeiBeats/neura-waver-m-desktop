"use client";

import { useState, useRef } from "react";
import { Send, Copy, Loader2, Check } from "lucide-react";
import type { Partner, EmailTemplate, OutreachTranslations } from "./types";
import { sanitizeHtmlPreview } from "./utils";

// ============================================================
// OutreachComposer
// Email composition UI with template selection, variable
// interpolation, preview, SMTP send, and clipboard copy.
// All send/log actions are callbacks — no server imports.
// ============================================================

/** Available template variables for insertion. */
const AVAILABLE_VARIABLES = [
  { key: "{{partnerName}}", label: "partnerName" },
  { key: "{{companyName}}", label: "companyName" },
  { key: "{{email}}", label: "email" },
  { key: "{{websiteUrl}}", label: "websiteUrl" },
  { key: "{{siteName}}", label: "siteName" },
  { key: "{{siteUrl}}", label: "siteUrl" },
  { key: "{{currentDataMethod}}", label: "currentDataMethod" },
  { key: "{{productCount}}", label: "productCount" },
  { key: "{{senderName}}", label: "senderName" },
  { key: "{{senderTitle}}", label: "senderTitle" },
];

export interface OutreachComposerProps {
  /** The partner being contacted. */
  partner: Partner;
  /** Available email templates. */
  templates: EmailTemplate[];
  /** Localized UI strings. */
  translations: OutreachTranslations;
  /** Extra variable replacements (e.g. siteName, siteUrl). */
  variableOverrides?: Record<string, string>;
  /** Called when "Send via SMTP" is clicked. */
  onSend?: (data: OutreachSendData) => Promise<{ success: boolean; error?: string }>;
  /** Called when "Copy to Clipboard" is clicked (also logs the outreach). */
  onCopyAndLog?: (data: OutreachSendData) => Promise<{ success: boolean; error?: string }>;
  /** Additional variable buttons to show. */
  extraVariables?: { key: string; label: string }[];
}

export interface OutreachSendData {
  partnerId: number;
  templateId?: number;
  subject: string;
  bodyHtml: string;
  sendMethod: "smtp" | "manual_copy";
}

/** Replace known variables from partner data. */
function replaceVariables(
  text: string,
  partner: Partner,
  overrides: Record<string, string> = {}
): string {
  let result = text
    .replace(/\{\{partnerName\}\}/g, partner.name)
    .replace(/\{\{companyName\}\}/g, partner.company || "")
    .replace(/\{\{email\}\}/g, partner.email)
    .replace(/\{\{websiteUrl\}\}/g, partner.websiteUrl || "");

  for (const [key, value] of Object.entries(overrides)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
  }

  return result;
}

export function OutreachComposer({
  partner,
  templates,
  translations,
  variableOverrides = {},
  onSend,
  onCopyAndLog,
  extraVariables = [],
}: OutreachComposerProps) {
  const [isPending, setIsPending] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const allVariables = [...AVAILABLE_VARIABLES, ...extraVariables];

  // Template Selection
  function handleTemplateChange(templateId: string) {
    setSelectedTemplateId(templateId);
    setFeedback(null);

    if (!templateId) {
      setSubject("");
      setBodyHtml("");
      return;
    }

    const template = templates.find((t) => t.id === Number(templateId));
    if (template) {
      setSubject(replaceVariables(template.subject, partner, variableOverrides));
      setBodyHtml(replaceVariables(template.bodyHtml, partner, variableOverrides));
    }
  }

  // Variable Insertion at cursor position
  function insertVariable(variable: string) {
    const textarea = bodyTextareaRef.current;
    if (!textarea) {
      setBodyHtml((prev) => prev + variable);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newValue =
      bodyHtml.substring(0, start) + variable + bodyHtml.substring(end);
    setBodyHtml(newValue);

    requestAnimationFrame(() => {
      textarea.focus();
      const newCursorPos = start + variable.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    });
  }

  // Send via SMTP
  async function handleSendSmtp() {
    if (!subject.trim() || !bodyHtml.trim() || !onSend) return;

    setFeedback(null);
    setIsPending(true);
    try {
      const result = await onSend({
        partnerId: partner.id,
        templateId: selectedTemplateId
          ? Number(selectedTemplateId)
          : undefined,
        subject: subject.trim(),
        bodyHtml: bodyHtml.trim(),
        sendMethod: "smtp",
      });

      if (result.success) {
        setFeedback({ type: "success", message: translations.sent });
        setSubject("");
        setBodyHtml("");
        setSelectedTemplateId("");
        setShowPreview(false);
      } else {
        setFeedback({
          type: "error",
          message: result.error || translations.sendError,
        });
      }
    } catch {
      setFeedback({ type: "error", message: translations.sendError });
    } finally {
      setIsPending(false);
    }
  }

  // Copy to Clipboard
  async function handleCopyToClipboard() {
    if (!subject.trim() || !bodyHtml.trim()) return;

    setFeedback(null);

    const clipboardText = `Subject: ${subject.trim()}\n\n${bodyHtml.trim()}`;

    navigator.clipboard.writeText(clipboardText).then(
      () => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      },
      () => {
        // Clipboard write failed silently
      }
    );

    if (onCopyAndLog) {
      setIsPending(true);
      try {
        const result = await onCopyAndLog({
          partnerId: partner.id,
          templateId: selectedTemplateId
            ? Number(selectedTemplateId)
            : undefined,
          subject: subject.trim(),
          bodyHtml: bodyHtml.trim(),
          sendMethod: "manual_copy",
        });

        if (result.success) {
          setFeedback({ type: "success", message: translations.copied });
          setSubject("");
          setBodyHtml("");
          setSelectedTemplateId("");
          setShowPreview(false);
        } else {
          setFeedback({
            type: "error",
            message: result.error || translations.sendError,
          });
        }
      } catch {
        setFeedback({ type: "error", message: translations.sendError });
      } finally {
        setIsPending(false);
      }
    }
  }

  const canSend =
    subject.trim().length > 0 && bodyHtml.trim().length > 0 && !isPending;

  return (
    <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {translations.title}
      </h2>

      <div className="space-y-4">
        {/* Template Selector */}
        <div>
          <label
            htmlFor="outreach-template"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            {translations.selectTemplate}
          </label>
          <select
            id="outreach-template"
            value={selectedTemplateId}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="">{translations.noTemplate}</option>
            {templates.map((template) => (
              <option key={template.id} value={String(template.id)}>
                {template.name} ({template.type})
              </option>
            ))}
          </select>
        </div>

        {/* Variable Helper */}
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
            {translations.variables}{" "}
            <span className="font-normal text-gray-400 dark:text-gray-500">
              &mdash; {translations.variablesHint}
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allVariables.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => insertVariable(v.key)}
                className="px-2 py-1 text-xs font-mono bg-gray-100 dark:bg-primary-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-primary-600 transition-colors"
              >
                {v.key}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Field */}
        <div>
          <label
            htmlFor="outreach-subject"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            {translations.subject}
          </label>
          <input
            id="outreach-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={translations.subjectPlaceholder}
            className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        {/* Body Field */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="outreach-body"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {translations.body}
            </label>
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
            >
              {showPreview ? translations.body : translations.preview}
            </button>
          </div>

          {showPreview ? (
            <div
              className="w-full min-h-[200px] rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 px-4 py-3 text-sm text-gray-900 dark:text-white prose prose-sm dark:prose-invert max-w-none overflow-auto"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtmlPreview(bodyHtml),
              }}
            />
          ) : (
            <textarea
              id="outreach-body"
              ref={bodyTextareaRef}
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              placeholder={translations.bodyPlaceholder}
              rows={10}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm font-mono focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          )}
        </div>

        {/* Feedback Messages */}
        {feedback && (
          <div
            className={
              feedback.type === "success"
                ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg"
                : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg"
            }
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {onSend && (
            <button
              type="button"
              onClick={handleSendSmtp}
              disabled={!canSend}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isPending ? translations.sending : translations.sendSmtp}
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyToClipboard}
            disabled={!canSend}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-primary-700 rounded-lg hover:bg-gray-200 dark:hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {copySuccess ? (
              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {translations.copyClipboard}
          </button>
        </div>
      </div>
    </div>
  );
}
