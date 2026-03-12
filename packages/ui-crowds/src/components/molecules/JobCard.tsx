"use client";

import React from "react";
import {
  Star,
  MapPin,
  Heart,
  Tag,
  DollarSign,
  Briefcase,
  Clock,
} from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { ApplicationPending } from "../atoms/ApplicationPending";

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  tags: string[];
  businessId: string;
  businessName: string;
  businessImage: string | null;
  orderId: string;
  images?: string[];
  deliverables?: string[];
  requirements?: string[];
  createdAt: string;
  isFavorite?: boolean;
  hasApplied?: boolean; // Whether current user has applied to this job
}

export interface JobCardProps {
  job: JobPosting;
  variant: "gallery" | "list" | "compact";
  onJobClick: (job: JobPosting) => void;
  onFavoriteToggle?: (jobId: string) => void;
  onApply?: (jobId: string) => void;
  showActions?: boolean;
  showApplyButton?: boolean;
  className?: string;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  variant,
  onJobClick,
  onFavoriteToggle,
  onApply,
  showActions = true,
  showApplyButton = false,
  className = "",
}) => {
  const handleCardClick = () => {
    onJobClick(job);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onFavoriteToggle) {
      onFavoriteToggle(job.id);
    }
  };

  const handleApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onApply) {
      onApply(job.id);
    }
  };

  // Get the first image or use business image as fallback
  const displayImage =
    job.images && job.images.length > 0
      ? job.images[0]
      : job.businessImage || "/images/placeholder-job.png";

  // Format price
  const formattedPrice = new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: job.currency || "EUR",
  }).format(job.price);

  // Calculate days since posted
  const daysSincePosted = Math.floor(
    (Date.now() - new Date(job.createdAt).getTime()) / (1000 * 60 * 60 * 24),
  );
  const timePosted =
    daysSincePosted === 0
      ? "Today"
      : daysSincePosted === 1
        ? "Yesterday"
        : `${daysSincePosted}d ago`;

  // Gallery variant - square card matching CreatorCard design
  if (variant === "gallery") {
    return (
      <div
        className={`group bg-card rounded-lg shadow-sm border border-border overflow-hidden cursor-pointer card-interactive ${className}`}
        onClick={handleCardClick}
      >
        <div className="relative aspect-square img-glow-card">
          <img
            src={displayImage}
            alt={job.title}
            className="w-full h-full object-cover"
          />
          {showActions && onFavoriteToggle && (
            <button
              onClick={handleFavoriteClick}
              className="absolute top-2 right-2 p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-background transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${job.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim"}`}
              />
            </button>
          )}
          <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
            {job.category}
          </div>
        </div>
        <div className="p-3">
          <h3 className="font-medium text-primary truncate">{job.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-green-600 dark:text-green-500" />
              <span className="text-xs font-medium text-nav-accent-dim">
                {formattedPrice}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-1 text-xs text-nav-accent-dim">
            <Briefcase className="w-3 h-3" />
            <span className="truncate">{job.businessName}</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-xs text-nav-accent-dim">
            <Clock className="w-3 h-3" />
            <span>{timePosted}</span>
          </div>
          {showApplyButton &&
            (job.hasApplied ? (
              <ApplicationPending className="w-full mt-3" size="sm" />
            ) : onApply ? (
              <CustomButton
                onClick={handleApplyClick}
                className="w-full mt-3"
                size="sm"
              >
                Apply
              </CustomButton>
            ) : null)}
        </div>
      </div>
    );
  }

  // List variant - horizontal layout matching OrdersGrid design
  if (variant === "list") {
    return (
      <div
        className={`group gradient-energetic border rounded-lg shadow-sm overflow-hidden cursor-pointer card-interactive p-4 ${className}`}
        style={{
          borderColor: "hsl(var(--nav-accent) / 0.5)",
          boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.15)",
        }}
        onClick={handleCardClick}
      >
        <div className="flex items-center gap-4">
          {/* Job Image - Square on left (matching OrdersGrid) */}
          <div className="relative w-32 h-32 flex-shrink-0 bg-muted rounded-lg overflow-hidden img-glow-card">
            <img
              src={displayImage}
              alt={job.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Job Details - Middle section */}
          <div className="flex-1 min-w-0 space-y-2">
            <h3 className="font-semibold text-lg text-primary">{job.title}</h3>

            {/* Business Info */}
            <div className="flex items-center gap-2">
              {job.businessImage && (
                <img
                  src={job.businessImage}
                  alt={job.businessName}
                  className="w-6 h-6 rounded-full object-cover"
                />
              )}
              <span className="text-sm font-medium text-nav-accent-dim">
                {job.businessName}
              </span>
            </div>

            {/* Description */}
            <p className="text-sm text-nav-accent-dim line-clamp-2">
              {job.description}
            </p>

            {/* Category and Time */}
            <div className="flex items-center gap-2 text-sm text-nav-accent-dim">
              <Tag className="w-4 h-4" />
              <span>{job.category}</span>
              <span>•</span>
              <Clock className="w-4 h-4" />
              <span>{timePosted}</span>
            </div>
          </div>

          {/* Price and Actions - Right section */}
          <div className="flex flex-col items-end gap-3 flex-shrink-0">
            <div className="text-right">
              <p className="font-bold text-2xl text-primary">
                {job.price != null ? job.price.toFixed(0) : "0"}€
              </p>
            </div>
            {showApplyButton &&
              (job.hasApplied ? (
                <ApplicationPending size="sm" className="min-w-[100px]" />
              ) : onApply ? (
                <CustomButton
                  onClick={handleApplyClick}
                  size="sm"
                  className="min-w-[100px]"
                >
                  Apply
                </CustomButton>
              ) : null)}
            {!showApplyButton && showActions && onFavoriteToggle && (
              <button
                onClick={handleFavoriteClick}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${job.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim"}`}
                />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Compact variant - minimal layout
  return (
    <div
      className={`group gradient-energetic rounded-lg shadow-sm border p-3 cursor-pointer card-interactive ${className}`}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.4)",
        boxShadow: "0 0 12px hsl(var(--nav-accent) / 0.1)",
      }}
      onClick={handleCardClick}
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0 img-glow-card">
          <img
            src={displayImage}
            alt={job.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-primary truncate">
            {job.title}
          </h4>
          <div className="flex items-center gap-2 text-xs text-nav-accent-dim mt-0.5">
            <span>{job.businessName}</span>
            <span>•</span>
            <span className="font-medium text-green-600 dark:text-green-500">
              {formattedPrice}
            </span>
          </div>
        </div>
        {showActions && onFavoriteToggle && (
          <button
            onClick={handleFavoriteClick}
            className="p-1.5 hover:bg-accent rounded-md transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${job.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim"}`}
            />
          </button>
        )}
      </div>
    </div>
  );
};
