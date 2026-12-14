'use client';

import type { StaffRole } from '@sitchill/core';
import { createContext, useContext, type ReactNode } from 'react';

const RoleContext = createContext<StaffRole>('staff');

export function StaffRoleProvider({ role, children }: { role: StaffRole; children: ReactNode }) {
  return <RoleContext.Provider value={role}>{children}</RoleContext.Provider>;
}

export const useStaffRole = () => useContext(RoleContext);
