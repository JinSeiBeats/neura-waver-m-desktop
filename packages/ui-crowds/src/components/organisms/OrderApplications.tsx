"use client";

import React from "react";
import { CustomButton } from "../atoms/CustomButton";
import { CustomCard } from "../atoms/CustomCard";
import {
  Star,
  MapPin,
  Users,
  Instagram,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface OrderApplication {
  id: string;
  orderId: string;
  creatorId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  message?: string | null;
  proposedBudget?: number | null;
  proposedDeliveryDate?: string | null;
  createdAt: string;
  updatedAt: string;
  // Creator details from join
  creator?: {
    id: string;
    name: string;
    image: string | null;
    rating?: number;
    followers?: number;
    city?: string;
    instagramHandle?: string;
    isVerified?: boolean;
    totalReviews?: number;
  };
}

export interface OrderApplicationsProps {
  applications: OrderApplication[];
  loading?: boolean;
  onViewProfile: (creatorId: string) => void;
  onApprove: (applicationId: string) => void;
  onReject: (applicationId: string) => void;
  disabled?: boolean;
  className?: string;
}

export const OrderApplications: React.FC<OrderApplicationsProps> = ({
  applications,
  loading = false,
  onViewProfile,
  onApprove,
  onReject,
  disabled = false,
  className = "",
}) => {
  if (loading) {
    return (
      <CustomCard className={`p-6 ${className}`}>
        <div className="flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="ml-2 text-nav-accent-dim">
            Loading applications...
          </span>
        </div>
      </CustomCard>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <CustomCard className={`p-6 ${className}`}>
        <div className="text-center text-nav-accent-dim">
          <Users className="w-12 h-12 mx-auto mb-3 text-nav-accent-dim opacity-50" />
          <p className="text-lg font-medium">No applications yet</p>
          <p className="text-sm mt-1">
            Creators will appear here when they apply to your job
          </p>
        </div>
      </CustomCard>
    );
  }

  // Separate applications by status
  const pendingApplications = applications.filter(
    (app) => app.status === "PENDING",
  );
  const acceptedApplications = applications.filter(
    (app) => app.status === "ACCEPTED",
  );
  const rejectedApplications = applications.filter(
    (app) => app.status === "REJECTED",
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-foreground">
          Applications ({applications.length})
        </h3>
        <div className="flex gap-2 text-sm text-nav-accent-dim">
          {pendingApplications.length > 0 && (
            <span className="px-2 py-1 bg-semantic-pending-light text-semantic-pending-dark rounded">
              {pendingApplications.length} Pending
            </span>
          )}
          {acceptedApplications.length > 0 && (
            <span className="px-2 py-1 bg-semantic-success-light text-semantic-success-dark rounded">
              {acceptedApplications.length} Accepted
            </span>
          )}
        </div>
      </div>

      {/* Pending Applications */}
      {pendingApplications.length > 0 && (
        <div className="space-y-3">
          {pendingApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onViewProfile={onViewProfile}
              onApprove={onApprove}
              onReject={onReject}
              disabled={disabled}
            />
          ))}
        </div>
      )}

      {/* Accepted Applications (collapsed by default) */}
      {acceptedApplications.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium text-nav-accent-dim hover:text-foreground transition-colors list-none">
            <span className="inline-flex items-center gap-2">
              <span className="group-open:rotate-90 transition-transform">
                ▶
              </span>
              Accepted Applications ({acceptedApplications.length})
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            {acceptedApplications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                onViewProfile={onViewProfile}
                onApprove={onApprove}
                onReject={onReject}
                disabled={true}
                showActions={false}
              />
            ))}
          </div>
        </details>
      )}

      {/* Rejected Applications (collapsed by default) */}
      {rejectedApplications.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium text-nav-accent-dim hover:text-foreground transition-colors list-none">
            <span className="inline-flex items-center gap-2">
              <span className="group-open:rotate-90 transition-transform">
                ▶
              </span>
              Rejected Applications ({rejectedApplications.length})
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            {rejectedApplications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                onViewProfile={onViewProfile}
                onApprove={onApprove}
                onReject={onReject}
                disabled={true}
                showActions={false}
              />
            ))}
          </div>
        </details>
      )}
    </div>
  );
};

// Individual Application Card Component
interface ApplicationCardProps {
  application: OrderApplication;
  onViewProfile: (creatorId: string) => void;
  onApprove: (applicationId: string) => void;
  onReject: (applicationId: string) => void;
  disabled: boolean;
  showActions?: boolean;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onViewProfile,
  onApprove,
  onReject,
  disabled,
  showActions = true,
}) => {
  const creator = application.creator;
  const isPending = application.status === "PENDING";
  const isAccepted = application.status === "ACCEPTED";
  const isRejected = application.status === "REJECTED";

  // Fallback if creator data is missing
  if (!creator) {
    return (
      <CustomCard className="p-4 opacity-50">
        <p className="text-sm text-nav-accent-dim">
          Creator information unavailable
        </p>
      </CustomCard>
    );
  }

  return (
    <CustomCard
      className={`p-4 ${isAccepted ? "border-green-300 dark:border-green-700" : isRejected ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-4">
        {/* Creator Avatar */}
        <div
          className="relative w-16 h-16 flex-shrink-0 cursor-pointer group"
          onClick={() => onViewProfile(creator.id)}
        >
          <img
            src={creator.image || "/images/placeholder-avatar.png"}
            alt={creator.name}
            className="w-full h-full object-cover rounded-lg group-hover:ring-2 group-hover:ring-primary transition-all"
          />
          {creator.isVerified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white fill-white" />
            </div>
          )}
        </div>

        {/* Creator Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4
                className="font-medium text-foreground cursor-pointer hover:text-primary transition-colors"
                onClick={() => onViewProfile(creator.id)}
              >
                {creator.name}
              </h4>
              <div className="flex items-center gap-3 mt-1">
                {creator.rating != null && (
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-nav-accent-dim">
                      {creator.rating.toFixed(1)}
                    </span>
                    {creator.totalReviews && (
                      <span className="text-xs text-nav-accent-dim">
                        ({creator.totalReviews})
                      </span>
                    )}
                  </div>
                )}
                {creator.followers != null && (
                  <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
                    <Users className="w-3 h-3" />
                    <span>
                      {creator.followers >= 1000
                        ? `${(creator.followers / 1000).toFixed(0)}K`
                        : creator.followers}
                    </span>
                  </div>
                )}
                {creator.city && (
                  <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
                    <MapPin className="w-3 h-3" />
                    <span>{creator.city}</span>
                  </div>
                )}
              </div>
              {creator.instagramHandle && (
                <div className="flex items-center gap-1 mt-1 text-xs text-nav-accent-dim">
                  <Instagram className="w-3 h-3" />
                  <span>@{creator.instagramHandle}</span>
                </div>
              )}
            </div>

            {/* Status Badge */}
            <div>
              {isAccepted && (
                <span className="px-2 py-1 bg-semantic-success-light text-semantic-success-dark text-xs font-medium rounded">
                  Accepted
                </span>
              )}
              {isRejected && (
                <span className="px-2 py-1 bg-semantic-error-light text-semantic-error-dark text-xs font-medium rounded">
                  Rejected
                </span>
              )}
              {isPending && (
                <span className="px-2 py-1 bg-semantic-pending-light text-semantic-pending-dark text-xs font-medium rounded">
                  Pending
                </span>
              )}
            </div>
          </div>

          {/* Application Details */}
          {application.message && (
            <div className="mt-3 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm text-foreground">{application.message}</p>
            </div>
          )}

          <div className="flex items-center gap-4 mt-3 text-xs text-nav-accent-dim">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>
                Applied{" "}
                {formatDistanceToNow(new Date(application.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
            {application.proposedBudget != null && (
              <div className="flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                <span>Proposed: €{application.proposedBudget.toFixed(0)}</span>
              </div>
            )}
            {application.proposedDeliveryDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>
                  Delivery:{" "}
                  {new Date(
                    application.proposedDeliveryDate,
                  ).toLocaleDateString("de-DE")}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons (only for pending applications) */}
          {showActions && isPending && (
            <div className="flex gap-2 mt-4">
              <CustomButton
                onClick={() => onViewProfile(creator.id)}
                variant="outline"
                size="sm"
                disabled={disabled}
                className="flex-1"
              >
                View Profile
              </CustomButton>
              <CustomButton
                onClick={() => onApprove(application.id)}
                variant="primary"
                size="sm"
                disabled={disabled}
                className="flex-1"
              >
                Approve
              </CustomButton>
              <CustomButton
                onClick={() => onReject(application.id)}
                variant="destructive"
                size="sm"
                disabled={disabled}
                className="flex-1"
              >
                Decline
              </CustomButton>
            </div>
          )}
        </div>
      </div>
    </CustomCard>
  );
};
