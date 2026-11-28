import type { ReactNode } from 'react';
import { AppWorkspaceShell } from '@/features/workspace/AppWorkspaceShell';

export default function AppSectionLayout({ children }: { children: ReactNode }) {
  return <AppWorkspaceShell>{children}</AppWorkspaceShell>;
}
