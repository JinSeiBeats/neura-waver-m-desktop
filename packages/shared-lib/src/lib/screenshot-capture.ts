"use client";

/**
 * Screenshot capture utilities for the feedback system.
 * Provides multiple strategies with fallbacks:
 * - nativeCapture: Browser screen share API (pixel-perfect)
 * - domCapture: html-to-image full DOM rendering (with toPng fallback)
 * - viewportCapture: Lightweight viewport-only capture
 * - areaCrop: Crop a region from an existing blob
 */

export async function nativeCapture(): Promise<Blob | null> {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: "browser" } as MediaTrackConstraints,
      audio: false,
    });

    const video = document.createElement("video");
    video.srcObject = stream;

    await new Promise<void>((resolve) => {
      video.onloadedmetadata = () => resolve();
    });

    await video.play();

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      stream.getTracks().forEach((track) => track.stop());
      return null;
    }

    ctx.drawImage(video, 0, 0);
    stream.getTracks().forEach((track) => track.stop());

    return await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  } catch {
    return null;
  }
}

/**
 * Default filter that excludes feedback UI elements from screenshots.
 */
function defaultFeedbackFilter(el: Element): boolean {
  if (el.id === "feedback-fab") return false;
  if (el.id === "feedback-menu") return false;
  if (el.id === "screenshot-selector-overlay") return false;
  if (el.classList?.contains("feedback-modal-overlay")) return false;
  if (el.classList?.contains("feedback-modal-panel")) return false;
  return true;
}

export async function domCapture(
  element: HTMLElement,
  options?: { filter?: (el: Element) => boolean },
): Promise<Blob | null> {
  const filter = options?.filter ?? defaultFeedbackFilter;

  try {
    const htmlToImage = await import("html-to-image");

    // Strategy 1: toBlob (preferred, most efficient)
    try {
      const capturePromise = htmlToImage.toBlob(element, {
        cacheBust: true,
        quality: 0.85,
        pixelRatio: 1,
        skipFonts: true,
        filter,
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("DOM capture timed out")), 15_000);
      });

      const blob = await Promise.race([capturePromise, timeoutPromise]);
      if (blob) return blob;
    } catch (e) {
      console.warn("domCapture toBlob failed, trying toPng fallback:", e);
    }

    // Strategy 2: toPng -> convert data URL to blob
    try {
      const dataUrl = await htmlToImage.toPng(element, {
        cacheBust: true,
        quality: 0.85,
        pixelRatio: 1,
        skipFonts: true,
        filter,
      });

      if (dataUrl) {
        const res = await fetch(dataUrl);
        return await res.blob();
      }
    } catch (e) {
      console.warn("domCapture toPng fallback also failed:", e);
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Lightweight viewport-only capture. Captures just the visible area
 * using html-to-image on the documentElement with viewport constraints.
 * More reliable than full-page capture on complex pages.
 */
export async function viewportCapture(
  options?: { filter?: (el: Element) => boolean },
): Promise<Blob | null> {
  const filter = options?.filter ?? defaultFeedbackFilter;

  try {
    const htmlToImage = await import("html-to-image");
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Try toBlob on documentElement with viewport clipping
    try {
      const blob = await htmlToImage.toBlob(document.documentElement, {
        cacheBust: true,
        quality: 0.8,
        pixelRatio: 1,
        skipFonts: true,
        width: w,
        height: h,
        filter,
        style: {
          overflow: "hidden",
        },
      });
      if (blob) return blob;
    } catch (e) {
      console.warn("viewportCapture toBlob failed, trying toPng:", e);
    }

    // Fallback: toPng
    try {
      const dataUrl = await htmlToImage.toPng(document.documentElement, {
        cacheBust: true,
        quality: 0.8,
        pixelRatio: 1,
        skipFonts: true,
        width: w,
        height: h,
        filter,
        style: {
          overflow: "hidden",
        },
      });
      if (dataUrl) {
        const res = await fetch(dataUrl);
        return await res.blob();
      }
    } catch (e) {
      console.warn("viewportCapture toPng also failed:", e);
    }

    return null;
  } catch {
    return null;
  }
}

export async function areaCrop(
  sourceBlob: Blob,
  rect: { x: number; y: number; width: number; height: number },
): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(sourceBlob);
    const canvas = new OffscreenCanvas(rect.width, rect.height);
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      bitmap.close();
      return null;
    }

    ctx.drawImage(
      bitmap,
      rect.x,
      rect.y,
      rect.width,
      rect.height,
      0,
      0,
      rect.width,
      rect.height,
    );

    const blob = await canvas.convertToBlob({ type: "image/png" });
    bitmap.close();

    return blob;
  } catch {
    return null;
  }
}
