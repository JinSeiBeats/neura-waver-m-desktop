"use client";

import { useEffect } from "react";

interface SessionGuardProps {
  children: React.ReactNode;
  session: { user?: { role?: string } } | null;
  status: "loading" | "authenticated" | "unauthenticated";
  requiredRole?: string;
  onUnauthenticated?: () => void;
}

export function SessionGuard({ children, session, status, requiredRole, onUnauthenticated }: SessionGuardProps) {
  useEffect(() => {
    if (status === "unauthenticated" && onUnauthenticated) {
      onUnauthenticated();
    }
  }, [status, onUnauthenticated]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)]" />
      </div>
    );
  }

  if (!session) return null;

  if (requiredRole && session.user?.role !== requiredRole) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-[var(--color-text-muted)]">Insufficient permissions</p>
      </div>
    );
  }

  return <>{children}</>;
}
