"use client";

/**
 * Bug Reporter Widget
 * Floating bug reporter widget with screenshot capture and console log collection
 */

import React, { useState, useEffect } from "react";
import html2canvas from "html2canvas";

interface BugReporterWidgetProps {
  apiEndpoint?: string;
  onSuccess?: (reportId: string) => void;
  onError?: (error: string) => void;
  consoleLogs?: Array<{
    timestamp: string;
    level: "log" | "error" | "warn" | "info";
    message: string;
    stack?: string;
  }>;
  username?: string;
  userRole?: string;
}

export function BugReporterWidget({
  apiEndpoint = "/api/bug-reports",
  onSuccess,
  onError,
  consoleLogs = [],
  username = "Anonymous",
  userRole = "UNKNOWN",
}: BugReporterWidgetProps) {
  console.log("🐛 BugReporterWidget: Rendering with props", {
    apiEndpoint,
    consoleLogsCount: consoleLogs.length,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isScreenshotEnlarged, setIsScreenshotEnlarged] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Detect and monitor dark mode changes
  useEffect(() => {
    const checkDarkMode = () => {
      const hasDarkClass = document.documentElement.classList.contains("dark");

      console.log("🌓 Dark Mode Check:", {
        hasDarkClass,
        htmlClasses: document.documentElement.className,
      });

      // Only trust next-themes class, not system preference
      setIsDarkMode(hasDarkClass);
    };

    // Initial check
    checkDarkMode();

    // Listen for class changes on html element
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const captureScreenshot = async () => {
    try {
      // Try native browser screenshot API first (Chrome 94+)
      if ("getDisplayMedia" in navigator.mediaDevices) {
        console.log("🎥 Attempting native screen capture...");

        try {
          // Request screen capture with current tab only
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: {
              displaySurface: "browser",
            } as any,
            audio: false,
            preferCurrentTab: true,
          } as any);

          // Get video track
          const track = stream.getVideoTracks()[0];

          // Create image capture
          const imageCapture = new (window as any).ImageCapture(track);

          // Grab frame as bitmap
          const bitmap = await imageCapture.grabFrame();

          // Stop the stream immediately
          track.stop();
          stream.getTracks().forEach((t) => t.stop());

          // Convert bitmap to canvas
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(bitmap, 0, 0);

          // Convert to base64 PNG at high quality
          const screenshotData = canvas.toDataURL("image/png", 0.95);
          setScreenshot(screenshotData);

          console.log("✅ Native screen capture successful");
          return;
        } catch (nativeError) {
          console.log(
            "⚠️ Native screen capture failed, falling back to html2canvas:",
            nativeError,
          );
          // Fall through to html2canvas fallback
        }
      }

      // Fallback to html2canvas
      console.log("📸 Using html2canvas fallback...");
      await new Promise((resolve) => setTimeout(resolve, 300));

      const canvas = await html2canvas(document.body, {
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: true,
        logging: false,
        scale: 2, // High resolution for crisp screenshots
        scrollY: -window.scrollY,
        scrollX: -window.scrollX,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
        imageTimeout: 15000,
        removeContainer: true,
      });

      // Convert to base64 PNG at high quality
      const screenshotData = canvas.toDataURL("image/png", 0.95);
      setScreenshot(screenshotData);

      console.log("✅ html2canvas capture successful");
    } catch (error) {
      console.error("❌ Failed to capture screenshot:", error);
    }
  };

  const handleOpen = async () => {
    setSubmitStatus("idle");

    // Capture screenshot BEFORE opening modal
    await captureScreenshot();

    // Then open modal with screenshot ready
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setMessage("");
    setScreenshot(null);
    setSubmitStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (message.trim().length < 10) {
      alert("Please provide a description of at least 10 characters");
      return;
    }

    if (!screenshot) {
      alert("Screenshot is required. Please wait a moment and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare bug report data
      const bugReport = {
        description: message.trim(),
        screenshot,
        consoleLogs,
        username,
        userRole,
        metadata: {
          userAgent: navigator.userAgent,
          url: window.location.href,
          timestamp: new Date().toISOString(),
          screenResolution: `${screen.width}x${screen.height}`,
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
          },
        },
      };

      // Submit to API
      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bugReport),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitStatus("success");
        onSuccess?.(result.reportId);

        // Auto-close after 2 seconds
        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        setSubmitStatus("error");
        onError?.(result.error || "Failed to submit bug report");
      }
    } catch (error) {
      console.error("Error submitting bug report:", error);
      setSubmitStatus("error");
      onError?.(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Button - Always visible with inline styles for guaranteed rendering */}
      <button
        onClick={handleOpen}
        style={{
          position: "fixed",
          bottom: isMobile ? "104px" : "24px", // Position above mobile nav (64px height + 40px spacing)
          right: isMobile ? "16px" : "24px",
          backgroundColor: "hsl(var(--destructive))",
          color: "white",
          borderRadius: "50%",
          padding: "16px",
          border: "none",
          cursor: "pointer",
          boxShadow:
            "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
          zIndex: 9999,
          transition: "all 0.2s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "56px",
          height: "56px",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor =
            "hsl(var(--destructive) / 0.9)";
          e.currentTarget.style.transform = "scale(1.1)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "hsl(var(--destructive))";
          e.currentTarget.style.transform = "scale(1)";
        }}
        aria-label="Report a bug"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "24px", height: "24px" }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </button>

      {/* Bug Report Modal - Using inline styles for guaranteed rendering */}
      {isOpen &&
        (() => {
          console.log("🎨 Modal Rendering - isDarkMode:", isDarkMode);
          return (
            <div
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
                zIndex: 9999,
              }}
            >
              <div
                style={{
                  backgroundColor: isDarkMode ? "#1f2937" : "white",
                  borderRadius: "8px",
                  boxShadow:
                    "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                  maxWidth: "672px",
                  width: "100%",
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "24px",
                    borderBottom: isDarkMode
                      ? "1px solid var(--foreground)"
                      : "1px solid var(--border)",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      color: "hsl(var(--foreground))",
                      margin: 0,
                    }}
                  >
                    🐛 Report a Bug
                  </h2>
                  <button
                    onClick={handleClose}
                    style={{
                      color: "hsl(var(--muted-foreground))",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color =
                        "hsl(var(--muted-foreground) / 0.8)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color =
                        "hsl(var(--muted-foreground))")
                    }
                    aria-label="Close"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ width: "24px", height: "24px" }}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div style={{ padding: "24px" }}>
                  {submitStatus === "success" && (
                    <div
                      style={{
                        marginBottom: "16px",
                        padding: "16px",
                        backgroundColor: "hsl(142 76% 96%)",
                        border: "1px solid hsl(142 76% 86%)",
                        borderRadius: "8px",
                      }}
                    >
                      <p
                        style={{
                          color: "hsl(142 71% 25%)",
                          fontWeight: "500",
                          margin: 0,
                        }}
                      >
                        ✅ Bug report submitted successfully! Our team will
                        review it soon.
                      </p>
                    </div>
                  )}

                  {submitStatus === "error" && (
                    <div
                      style={{
                        marginBottom: "16px",
                        padding: "16px",
                        backgroundColor: "hsl(0 86% 97%)",
                        border: "1px solid hsl(0 86% 90%)",
                        borderRadius: "8px",
                      }}
                    >
                      <p
                        style={{
                          color: "hsl(var(--destructive))",
                          fontWeight: "500",
                          margin: 0,
                        }}
                      >
                        ❌ Failed to submit bug report. Please try again.
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    {/* Screenshot Preview */}
                    {screenshot && (
                      <div style={{ marginBottom: "16px" }}>
                        <label
                          style={{
                            display: "block",
                            fontSize: "14px",
                            fontWeight: "500",
                            color: isDarkMode
                              ? "var(--muted)"
                              : "var(--foreground)",
                            marginBottom: "8px",
                          }}
                        >
                          Screenshot
                        </label>
                        <div
                          style={{
                            border: isDarkMode
                              ? "1px solid var(--muted-foreground)"
                              : "1px solid var(--border)",
                            borderRadius: "8px",
                            overflow: "hidden",
                            cursor: "pointer",
                            transition: "opacity 0.2s",
                          }}
                          onClick={() => setIsScreenshotEnlarged(true)}
                          onMouseOver={(e) => {
                            (e.currentTarget as HTMLElement).style.opacity =
                              "0.8";
                          }}
                          onMouseOut={(e) => {
                            (e.currentTarget as HTMLElement).style.opacity =
                              "1";
                          }}
                        >
                          <img
                            src={screenshot}
                            alt="Screenshot"
                            style={{
                              width: "100%",
                              height: "192px",
                              objectFit: "cover",
                              objectPosition: "top",
                            }}
                          />
                        </div>
                        <p
                          style={{
                            marginTop: "4px",
                            fontSize: "14px",
                            color: "hsl(var(--muted-foreground))",
                            margin: "4px 0 0 0",
                          }}
                        >
                          Screenshot captured automatically • Click to enlarge
                        </p>
                      </div>
                    )}

                    {/* Message Input */}
                    <div style={{ marginBottom: "16px" }}>
                      <label
                        htmlFor="bug-message"
                        style={{
                          display: "block",
                          fontSize: "14px",
                          fontWeight: "500",
                          color: isDarkMode
                            ? "var(--muted)"
                            : "var(--foreground)",
                          marginBottom: "8px",
                        }}
                      >
                        What went wrong?{" "}
                        <span style={{ color: "hsl(var(--destructive))" }}>
                          *
                        </span>
                      </label>
                      <textarea
                        id="bug-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe the bug you encountered (minimum 10 characters)..."
                        style={{
                          width: "100%",
                          padding: "12px 16px",
                          border: isDarkMode
                            ? "1px solid var(--muted-foreground)"
                            : "1px solid var(--muted)",
                          backgroundColor: isDarkMode
                            ? "var(--foreground)"
                            : "white",
                          color: "hsl(var(--foreground))",
                          borderRadius: "8px",
                          fontSize: "14px",
                          fontFamily: "inherit",
                          resize: "none",
                          outline: "none",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor =
                            "hsl(var(--destructive))";
                          e.currentTarget.style.boxShadow =
                            "0 0 0 2px hsl(var(--destructive) / 0.1)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = isDarkMode
                            ? "var(--muted-foreground)"
                            : "var(--muted)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                        rows={5}
                        required
                        minLength={10}
                      />
                      <p
                        style={{
                          marginTop: "4px",
                          fontSize: "14px",
                          color: "hsl(var(--muted-foreground))",
                          margin: "4px 0 0 0",
                        }}
                      >
                        {message.length} / 10 characters minimum
                      </p>
                    </div>

                    {/* Console Logs Info */}
                    {consoleLogs.length > 0 && (
                      <div
                        style={{
                          padding: "12px",
                          backgroundColor: isDarkMode
                            ? "var(--foreground)"
                            : "#f9fafb",
                          borderRadius: "8px",
                          marginBottom: "16px",
                        }}
                      >
                        <p
                          style={{
                            fontSize: "14px",
                            color: isDarkMode
                              ? "var(--muted)"
                              : "var(--foreground)",
                            margin: 0,
                          }}
                        >
                          📋 <strong>{consoleLogs.length}</strong> console logs
                          will be included
                        </p>
                      </div>
                    )}

                    {/* Submit Buttons */}
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        paddingTop: "16px",
                      }}
                    >
                      <button
                        type="submit"
                        disabled={isSubmitting || message.trim().length < 10}
                        style={{
                          flex: 1,
                          padding: "12px 24px",
                          backgroundColor:
                            isSubmitting || message.trim().length < 10
                              ? "var(--muted)"
                              : "hsl(var(--destructive))",
                          color: "white",
                          fontWeight: "500",
                          fontSize: "14px",
                          borderRadius: "8px",
                          border: "none",
                          cursor:
                            isSubmitting || message.trim().length < 10
                              ? "not-allowed"
                              : "pointer",
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubmitting && message.trim().length >= 10) {
                            e.currentTarget.style.backgroundColor =
                              "hsl(var(--destructive) / 0.9)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubmitting && message.trim().length >= 10) {
                            e.currentTarget.style.backgroundColor =
                              "hsl(var(--destructive))";
                          }
                        }}
                      >
                        {isSubmitting ? "Submitting..." : "Submit Bug Report"}
                      </button>
                      <button
                        type="button"
                        onClick={handleClose}
                        style={{
                          padding: "12px 24px",
                          backgroundColor: "var(--border)",
                          color: "var(--foreground)",
                          fontWeight: "500",
                          fontSize: "14px",
                          borderRadius: "8px",
                          border: "none",
                          cursor: "pointer",
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor =
                            "var(--muted)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor =
                            "var(--border)")
                        }
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Enlarged Screenshot Modal */}
      {isScreenshotEnlarged && screenshot && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            zIndex: 999999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setIsScreenshotEnlarged(false)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "90vw",
              maxHeight: "90vh",
              overflow: "auto",
            }}
          >
            <button
              onClick={() => setIsScreenshotEnlarged(false)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                fontSize: "24px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
              }}
            >
              ×
            </button>
            <img
              src={screenshot}
              alt="Screenshot enlarged"
              style={{
                maxWidth: "100%",
                maxHeight: "90vh",
                objectFit: "contain",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
