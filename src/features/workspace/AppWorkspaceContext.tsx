'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useProfileExtras } from '@/features/profile/hooks/use-profile-extras';
import { computeSafetyScore } from '@/features/profile/profile-extras-logic';
import type { SafetyScoreSummary } from '@/features/profile/types';
import type { AuthUser } from '@/services/auth-service';

type ProfileExtrasStore = ReturnType<typeof useProfileExtras>;

interface AppWorkspaceContextValue extends ProfileExtrasStore {
  user: AuthUser;
  safety: SafetyScoreSummary;
  isLoggingOut: boolean;
  onLogout: () => void;
  openAvatarPicker: () => void;
}

const AppWorkspaceContext = createContext<AppWorkspaceContextValue | null>(null);

interface AppWorkspaceProviderProps {
  user: AuthUser;
  isLoggingOut: boolean;
  onLogout: () => void;
  openAvatarPicker: () => void;
  children: ReactNode;
}

export function AppWorkspaceProvider({
  user,
  isLoggingOut,
  onLogout,
  openAvatarPicker,
  children,
}: AppWorkspaceProviderProps) {
  const profileStore = useProfileExtras(user.id, user.displayName);
  const safety = useMemo(
    () => computeSafetyScore(profileStore.extras, user.emailVerified),
    [profileStore.extras, user.emailVerified],
  );

  const value = useMemo<AppWorkspaceContextValue>(
    () => ({
      ...profileStore,
      user,
      safety,
      isLoggingOut,
      onLogout,
      openAvatarPicker,
    }),
    [isLoggingOut, onLogout, openAvatarPicker, profileStore, safety, user],
  );

  return (
    <AppWorkspaceContext.Provider value={value}>
      {children}
    </AppWorkspaceContext.Provider>
  );
}

export function useAppWorkspace(): AppWorkspaceContextValue {
  const ctx = useContext(AppWorkspaceContext);
  if (!ctx) {
    throw new Error('useAppWorkspace must be used inside AppWorkspaceProvider.');
  }
  return ctx;
}
