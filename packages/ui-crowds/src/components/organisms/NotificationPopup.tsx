import React, { useState, useEffect, useRef } from "react";
import { Bell, X, CheckCheck, AlertCircle } from "lucide-react";
import { cn } from "../..";
import { IconButton } from "../atoms";

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  metadata?: Record<string, any>;
}

export interface NotificationConfig {
  icon: any;
  color: string;
  bgColor: string;
  actionLabel?: string;
  actionable: boolean;
}

export interface NotificationPopupProps {
  notifications: Notification[];
  unreadCount: number;
  loading?: boolean;
  onNotificationClick?: (notification: Notification) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onClose?: () => void;
  className?: string;
  notificationConfigs?: Record<string, NotificationConfig>;
}

export const NotificationPopup: React.FC<NotificationPopupProps> = ({
  notifications,
  unreadCount,
  loading = false,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onClose,
  className,
  notificationConfigs,
}) => {
  const [maxContentHeight, setMaxContentHeight] = useState<number>(320);
  const popupRef = useRef<HTMLDivElement>(null);

  // Calculate dynamic max height based on viewport
  useEffect(() => {
    const calculateMaxHeight = () => {
      if (!popupRef.current) return;

      const rect = popupRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const popupTop = rect.top;

      // Calculate available space: viewport height - popup top position - bottom margin (20px safe buffer)
      const availableHeight = viewportHeight - popupTop - 20;

      // Get header height (approximately 60px based on current design)
      const headerHeight = 60;

      // Maximum content height = available space - header height
      const calculatedHeight = Math.max(200, availableHeight - headerHeight);

      setMaxContentHeight(calculatedHeight);
    };

    calculateMaxHeight();
    window.addEventListener("resize", calculateMaxHeight);
    window.addEventListener("scroll", calculateMaxHeight);

    return () => {
      window.removeEventListener("resize", calculateMaxHeight);
      window.removeEventListener("scroll", calculateMaxHeight);
    };
  }, []);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationConfig = (type: string): NotificationConfig => {
    // Use provided configs or fallback to default
    if (notificationConfigs && notificationConfigs[type]) {
      return notificationConfigs[type];
    }

    // Default config
    return {
      icon: AlertCircle,
      color: "text-nav-accent-dim",
      bgColor: "bg-muted",
      actionable: true,
    };
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
  };

  return (
    <div
      ref={popupRef}
      className={cn(
        "absolute right-0 top-full mt-3 w-[640px] bg-card rounded-2xl shadow-2xl border z-50 flex flex-col overflow-hidden",
        className,
      )}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Header with Primary Gradient */}
      <div className="relative px-6 py-3.5 border-b border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/20">
              <Bell size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-card-foreground">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <p className="text-xs text-nav-accent-dim mt-0.5">
                  {unreadCount} unread
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && onMarkAllAsRead && (
              <button
                onClick={onMarkAllAsRead}
                className="text-sm text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-primary/10"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-nav-accent-dim hover:text-primary hover:bg-muted/50 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List with Custom Scrollbar */}
      <div
        className="overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent hover:scrollbar-thumb-primary/30"
        style={{ maxHeight: `${maxContentHeight}px` }}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary/20 border-t-primary"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="p-4 rounded-2xl bg-primary/10 mb-4">
              <Bell size={40} className="text-primary/50" />
            </div>
            <p className="text-base font-medium text-card-foreground mb-1">
              All caught up!
            </p>
            <p className="text-sm text-nav-accent-dim">No new notifications</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {notifications.map((notification) => {
              const config = getNotificationConfig(notification.type);
              const IconComponent = config.icon;

              return (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    "relative p-4 cursor-pointer transition-all duration-200 group",
                    !notification.read
                      ? "bg-primary/5 hover:bg-primary/10 border-l-2 border-primary"
                      : "hover:bg-muted/30 border-l-2 border-transparent",
                  )}
                >
                  <div className="flex gap-4">
                    {/* Icon with enhanced styling */}
                    <div
                      className={cn(
                        "flex-shrink-0 p-2.5 rounded-xl transition-transform group-hover:scale-110",
                        config.bgColor,
                        !notification.read && "ring-2 ring-primary/20",
                      )}
                    >
                      <IconComponent className={cn("w-5 h-5", config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <p
                          className={cn(
                            "font-semibold text-sm leading-tight",
                            !notification.read
                              ? "text-card-foreground"
                              : "text-nav-accent-dim",
                          )}
                        >
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <div className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0 mt-0.5 animate-pulse"></div>
                        )}
                      </div>
                      <p className="text-sm text-nav-accent-dim leading-relaxed mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-nav-accent-dim/70 font-medium">
                          {formatTimestamp(notification.createdAt)}
                        </p>
                        {!notification.read && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium">
                            New
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
