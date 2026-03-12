"use client";

import * as React from 'react';
import { DesignContext } from '../context';
import type { DesignContextValue } from '../types';

export function useDesignState(): DesignContextValue {
  const context = React.useContext(DesignContext);
  if (!context) {
    throw new Error('useDesignState must be used within a DesignContextProvider');
  }
  return context;
}
