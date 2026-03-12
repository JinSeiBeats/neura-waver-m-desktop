"use client";

import React from "react";
import { cn } from "../../lib/utils";
import { ProfileAvatar } from "../atoms/ProfileAvatar";
import { CustomButton } from "../atoms/CustomButton";
import { Badge } from "../atoms/Badge";
import { CheckCircle2, XCircle, Clock, MessageSquare } from "lucide-react";

export interface OrderReviewParticipant {
  id: string;
  name: string;
  role: "business" | "creator";
  avatar?: string;
  hasAccepted: boolean;
}

export interface OrderVersion {
  id: string;
  version: number;
  timestamp: string;
  author: OrderReviewParticipant;
  changes: string[];
  status: "proposed" | "accepted" | "rejected";
}

export interface OrderReviewSidebarProps {
  participants: OrderReviewParticipant[];
  versions: OrderVersion[];
  currentVersion: number;
  onVersionSelect?: (versionId: string) => void;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  userRole: "business" | "creator";
  canAccept: boolean;
  className?: string;
}

export const OrderReviewSidebar: React.FC<OrderReviewSidebarProps> = ({
  participants,
  versions,
  currentVersion,
  onVersionSelect,
  onAccept,
  onReject,
  onCancel,
  userRole,
  canAccept,
  className,
}) => {
  const currentUser = participants.find((p) => p.role === userRole);
  const otherParticipant = participants.find((p) => p.role !== userRole);
  const allAccepted = participants.every((p) => p.hasAccepted);

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Header */}
      <div className="p-6 border-b border-accent-dim">
        <h2 className="text-xl font-semibold mb-2">Negotiation</h2>
        <p className="text-sm text-nav-accent-dim">
          Both parties must accept to proceed
        </p>
      </div>

      {/* Participants Status */}
      <div className="p-6 border-b border-accent-dim space-y-4">
        <h3 className="text-sm font-semibold text-nav-accent-dim uppercase">
          Participants
        </h3>

        {participants.map((participant) => (
          <div key={participant.id} className="flex items-center gap-3">
            <ProfileAvatar
              src={participant.avatar}
              alt={participant.name}
              size={40}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{participant.name}</p>
              <p className="text-xs text-nav-accent-dim capitalize">
                {participant.role}
              </p>
            </div>
            {participant.hasAccepted ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <Clock className="h-5 w-5 text-yellow-600" />
            )}
          </div>
        ))}
      </div>

      {/* Version History */}
      <div className="flex-1 overflow-y-auto p-6 border-b border-accent-dim">
        <h3 className="text-sm font-semibold text-nav-accent-dim uppercase mb-4">
          Version History
        </h3>

        <div className="space-y-3">
          {versions.map((version) => (
            <div
              key={version.id}
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors",
                version.version === currentVersion
                  ? "border-primary bg-primary/5"
                  : "border-accent-dim hover:border-primary/50",
              )}
              onClick={() => onVersionSelect?.(version.id)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium">
                    v{version.version}
                  </span>
                  <Badge
                    variant={
                      version.status === "accepted"
                        ? "success"
                        : version.status === "rejected"
                          ? "destructive"
                          : "secondary"
                    }
                    className="text-xs py-0"
                  >
                    {version.status}
                  </Badge>
                </div>
                <span className="text-xs text-nav-accent-dim">
                  {new Date(version.timestamp).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <ProfileAvatar
                  src={version.author.avatar}
                  alt={version.author.name}
                  size={24}
                />
                <span className="text-xs text-nav-accent-dim">
                  {version.author.name}
                </span>
              </div>

              <div className="text-xs text-nav-accent-dim space-y-1">
                {version.changes.slice(0, 2).map((change, idx) => (
                  <div key={idx} className="flex items-start gap-1">
                    <span className="text-primary">•</span>
                    <span className="flex-1 line-clamp-1">{change}</span>
                  </div>
                ))}
                {version.changes.length > 2 && (
                  <div className="text-xs text-primary">
                    +{version.changes.length - 2} more
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="p-6 space-y-3">
        {allAccepted ? (
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">Ready to Proceed</span>
            </div>
            <p className="text-sm text-green-600 dark:text-green-500">
              Both parties have accepted. Click continue to move to active
              phase.
            </p>
          </div>
        ) : (
          <>
            {canAccept && !currentUser?.hasAccepted && (
              <CustomButton
                onClick={onAccept}
                className="w-full bg-primary text-white hover:bg-primary/90 px-4 py-3 rounded-lg font-medium"
              >
                <CheckCircle2 className="h-4 w-4 mr-2 inline" />
                Accept Current Terms
              </CustomButton>
            )}

            {currentUser?.hasAccepted && (
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-sm font-medium">You've accepted</span>
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-500 mt-1">
                  Waiting for {otherParticipant?.name} to accept
                </p>
              </div>
            )}
          </>
        )}

        <CustomButton
          onClick={onCancel}
          className="w-full border border-accent-dim hover:bg-muted px-4 py-3 rounded-lg font-medium"
        >
          Cancel Negotiation
        </CustomButton>
      </div>
    </div>
  );
};
