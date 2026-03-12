import React from "react";
import { Award, Shield, Star } from "lucide-react";
import { cn } from "./utils";

export interface VerificationBadgeProps {
  type: "certified" | "verified" | "premium";
  text?: string;
  date?: string;
  className?: string;
}

/**
 * Atom: VerificationBadge
 * Displays verification status with appropriate styling and icons
 */
export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  type,
  text,
  date,
  className,
}) => {
  const getBadgeConfig = () => {
    switch (type) {
      case "certified":
        return {
          icon: Award,
          bgColor: "bg-semantic-success-light",
          textColor: "text-semantic-success-dark",
          borderColor: "border-semantic-success",
          defaultText: "Certified",
        };
      case "verified":
        return {
          icon: Shield,
          bgColor: "bg-semantic-verified-light",
          textColor: "text-semantic-verified-dark",
          borderColor: "border-semantic-verified",
          defaultText: "Verified",
        };
      case "premium":
        return {
          icon: Star,
          bgColor: "bg-semantic-premium-light",
          textColor: "text-semantic-premium-dark",
          borderColor: "border-semantic-premium",
          defaultText: "Premium",
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;
  const displayText = text || config.defaultText;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium",
        config.bgColor,
        config.textColor,
        config.borderColor,
        className,
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{displayText}</span>
      {date && (
        <span className="opacity-75">
          since{" "}
          {new Date(date).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          })}
        </span>
      )}
    </div>
  );
};
