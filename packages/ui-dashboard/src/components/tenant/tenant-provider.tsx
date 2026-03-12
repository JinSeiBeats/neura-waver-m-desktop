"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { TenantBranding } from "../../types";

interface TenantContextValue {
  tenantId: string | null;
  branding: TenantBranding | null;
  setTenant: (id: string, branding?: TenantBranding) => void;
}

const TenantContext = createContext<TenantContextValue>({
  tenantId: null,
  branding: null,
  setTenant: () => {},
});

export function TenantProvider({
  children,
  initialTenantId,
  initialBranding,
}: {
  children: ReactNode;
  initialTenantId?: string;
  initialBranding?: TenantBranding;
}) {
  const [tenantId, setTenantId] = useState<string | null>(initialTenantId ?? null);
  const [branding, setBranding] = useState<TenantBranding | null>(initialBranding ?? null);

  const setTenant = (id: string, brand?: TenantBranding) => {
    setTenantId(id);
    if (brand) setBranding(brand);
  };

  return (
    <TenantContext.Provider value={{ tenantId, branding, setTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}
