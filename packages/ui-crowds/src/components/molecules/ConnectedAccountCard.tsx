import React from "react";
import { cn } from "../../lib/utils";
import { CustomButton } from "../atoms/CustomButton";
import { Badge } from "../atoms/Badge";
import { Check, X, AlertCircle, Calendar } from "lucide-react";

export type OAuthProvider = "google" | "facebook" | "instagram" | "tiktok";

export interface ConnectedAccountCardProps {
  /** OAuth provider name */
  provider: OAuthProvider;
  /** Connection status */
  status: "connected" | "disconnected" | "error";
  /** Account information */
  accountInfo?: {
    handle?: string;
    email?: string;
    name?: string;
    profilePicture?: string;
    followers?: number;
    following?: number;
  };
  /** When the account was connected */
  connectedAt?: Date;
  /** Error message if status is error */
  errorMessage?: string;
  /** Callback when Connect/Reconnect is clicked */
  onConnect?: () => void;
  /** Callback when Disconnect is clicked */
  onDisconnect?: () => void;
  /** Optional className */
  className?: string;
}

const providerConfig = {
  google: {
    name: "Google",
    color: "from-blue-500 to-blue-600",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    ),
  },
  facebook: {
    name: "Facebook",
    color: "from-blue-600 to-blue-700",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  instagram: {
    name: "Instagram",
    color: "from-purple-500 via-pink-500 to-orange-500",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  tiktok: {
    name: "TikTok",
    color: "from-foreground to-muted-foreground",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
};

/**
 * ConnectedAccountCard - Display OAuth connection status with account details
 *
 * Shows connection status, account information, and actions for OAuth providers
 *
 * @example
 * ```tsx
 * <ConnectedAccountCard
 *   provider="instagram"
 *   status="connected"
 *   accountInfo={{
 *     handle: "@johndoe",
 *     followers: 15000,
 *     following: 350
 *   }}
 *   connectedAt={new Date()}
 *   onDisconnect={() => handleDisconnect()}
 * />
 * ```
 */
export const ConnectedAccountCard: React.FC<ConnectedAccountCardProps> = ({
  provider,
  status,
  accountInfo,
  connectedAt,
  errorMessage,
  onConnect,
  onDisconnect,
  className,
}) => {
  const config = providerConfig[provider];

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-6 transition-colors",
        status === "error" && "border-destructive/50 bg-destructive/5",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        {/* Provider Icon */}
        <div
          className={cn(
            "flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br shrink-0",
            config.color,
          )}
        >
          {config.icon}
        </div>

        {/* Account Info */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">{config.name}</h3>
                {status === "connected" && (
                  <Badge
                    variant="secondary"
                    className="text-xs flex items-center gap-1"
                  >
                    <Check className="h-3 w-3" />
                    Connected
                  </Badge>
                )}
                {status === "error" && (
                  <Badge
                    variant="destructive"
                    className="text-xs flex items-center gap-1"
                  >
                    <AlertCircle className="h-3 w-3" />
                    Error
                  </Badge>
                )}
              </div>
              {status === "disconnected" && (
                <p className="text-sm text-nav-accent-dim">
                  Connect your {config.name} account to showcase your profile
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="shrink-0">
              {status === "connected" ? (
                <div className="flex items-center gap-2">
                  <CustomButton variant="outline" size="sm" onClick={onConnect}>
                    Reconnect
                  </CustomButton>
                  <CustomButton
                    variant="ghost"
                    size="sm"
                    onClick={onDisconnect}
                    className="text-destructive hover:text-destructive"
                  >
                    Disconnect
                  </CustomButton>
                </div>
              ) : (
                <CustomButton variant="secondary" size="sm" onClick={onConnect}>
                  Connect
                </CustomButton>
              )}
            </div>
          </div>

          {/* Account Details (when connected) */}
          {status === "connected" && accountInfo && (
            <div className="space-y-2">
              {/* Handle/Email/Name */}
              {(accountInfo.handle ||
                accountInfo.email ||
                accountInfo.name) && (
                <div className="flex items-center gap-2 text-sm">
                  {accountInfo.handle && (
                    <span className="font-medium">{accountInfo.handle}</span>
                  )}
                  {accountInfo.email && !accountInfo.handle && (
                    <span className="font-medium truncate">
                      {accountInfo.email}
                    </span>
                  )}
                  {accountInfo.name &&
                    !accountInfo.handle &&
                    !accountInfo.email && (
                      <span className="font-medium">{accountInfo.name}</span>
                    )}
                </div>
              )}

              {/* Stats (for social media) */}
              {(accountInfo.followers !== undefined ||
                accountInfo.following !== undefined) && (
                <div className="flex items-center gap-4 text-sm text-nav-accent-dim">
                  {accountInfo.followers !== undefined && (
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-primary">
                        {formatNumber(accountInfo.followers)}
                      </span>
                      <span>followers</span>
                    </div>
                  )}
                  {accountInfo.following !== undefined && (
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-primary">
                        {formatNumber(accountInfo.following)}
                      </span>
                      <span>following</span>
                    </div>
                  )}
                </div>
              )}

              {/* Connected Date */}
              {connectedAt && (
                <div className="flex items-center gap-1.5 text-xs text-nav-accent-dim">
                  <Calendar className="h-3 w-3" />
                  <span>Connected {formatDate(connectedAt)}</span>
                </div>
              )}
            </div>
          )}

          {/* Error Message */}
          {status === "error" && errorMessage && (
            <div className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
