import React from "react";
import { HelpCircle, Shield, CreditCard, Link2, Bell } from "lucide-react";

export interface SettingsTipsProps {
  className?: string;
}

/**
 * SettingsTips - Helpful tips card for settings page
 *
 * Free-floating component that fits into MarketingContainer layout
 */
export const SettingsTips: React.FC<SettingsTipsProps> = ({ className }) => {
  const tips = [
    {
      icon: Link2,
      text: "Connect social accounts to showcase profiles",
      color: "text-accent",
    },
    {
      icon: CreditCard,
      text: "Set up Stripe Connect to receive payouts",
      color: "text-nav-accent",
    },
    {
      icon: Bell,
      text: "Customize notification preferences",
      color: "text-primary",
    },
    {
      icon: Shield,
      text: "Keep payment methods up to date",
      color: "text-accent",
    },
  ];

  return (
    <div
      className={`bg-card rounded-lg border overflow-hidden glow-primary ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 border-b border-accent-dim">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
            <HelpCircle className="h-4 w-4 text-primary" />
          </div>
          <h3 className="font-semibold text-sm">Quick Tips</h3>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {tips.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <div key={index} className="flex items-start gap-3">
              <div className={`mt-0.5 ${tip.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-xs text-nav-accent-dim leading-relaxed">
                {tip.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
