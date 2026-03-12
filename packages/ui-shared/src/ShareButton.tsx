"use client";

import { Share2 } from "lucide-react";

interface ShareButtonProps {
  url: string;
  title: string;
}

export function ShareButton({ url, title }: ShareButtonProps) {
  const handleShare = async () => {
    const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${url}` : url;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ url: fullUrl, title });
      } catch {
        // User cancelled
      }
    } else if (typeof navigator !== "undefined") {
      await navigator.clipboard.writeText(fullUrl);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 text-gray-500 hover:text-orange-500 transition-colors"
    >
      <Share2 className="w-5 h-5" />
      <span>Share</span>
    </button>
  );
}
