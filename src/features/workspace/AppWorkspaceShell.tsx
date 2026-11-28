'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AvatarPickerModal } from '@/features/profile/components/AvatarPickerModal';
import { AppSidebar } from '@/features/workspace/AppSidebar';
import {
  AppWorkspaceProvider,
  useAppWorkspace,
} from '@/features/workspace/AppWorkspaceContext';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { isUnauthorizedProfileError } from '@/lib/profile-state';

function WorkspaceAvatarDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    user,
    extras,
    setCustomAvatar,
    selectAvatarPreset,
    setAvatarFrame,
    clearAvatar,
  } = useAppWorkspace();

  return (
    <AvatarPickerModal
      open={open}
      name={extras.nickname || user.displayName}
      customDataUrl={extras.avatarCustomDataUrl}
      presetId={extras.avatarPresetId}
      frame={extras.avatarFrame}
      onClose={onClose}
      onUploadAvatar={setCustomAvatar}
      onSelectPreset={selectAvatarPreset}
      onSelectFrame={setAvatarFrame}
      onClearAvatar={clearAvatar}
    />
  );
}

export function AppWorkspaceShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const query = useCurrentUser();
  const logoutMutation = useLogout();
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  const unauthorized = query.isError && isUnauthorizedProfileError(query.error);

  useEffect(() => {
    if (unauthorized || logoutMutation.isSuccess) {
      router.replace('/auth');
    }
  }, [logoutMutation.isSuccess, router, unauthorized]);

  const handleLogout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  const handleOpenAvatarPicker = useCallback(() => {
    setAvatarPickerOpen(true);
  }, []);

  if (query.isPending || unauthorized) {
    return (
      <main className="grid min-h-svh place-items-center viet-craft-bg px-4 py-8">
        <Card className="storybook-card w-full max-w-md rounded-[2rem]">
          <CardContent className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
            <ShieldCheck className="size-5 animate-pulse text-primary" aria-hidden="true" />
            <p role="status" aria-live="polite">
              {unauthorized
                ? 'Đang chuyển đến trang đăng nhập...'
                : 'Đang mở không gian Khiên Gia Đình...'}
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (query.isError) {
    return (
      <main className="grid min-h-svh place-items-center viet-craft-bg px-4 py-8">
        <Card className="storybook-card w-full max-w-md rounded-[2rem]">
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-foreground">
              Không thể kết nối không gian làm việc
            </CardTitle>
            <CardDescription className="leading-6 text-muted-foreground">
              Vui lòng kiểm tra kết nối mạng rồi thử lại.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => void query.refetch()}
              className="h-11 w-full rounded-full bg-primary font-bold text-primary-foreground hover:bg-primary/90"
            >
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <AppWorkspaceProvider
      user={query.data}
      isLoggingOut={logoutMutation.isPending}
      onLogout={handleLogout}
      openAvatarPicker={handleOpenAvatarPicker}
    >
      <div className="flex min-h-svh viet-craft-bg text-foreground">
        <AppSidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 pb-24 lg:pb-12">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
      <WorkspaceAvatarDialog
        open={avatarPickerOpen}
        onClose={() => setAvatarPickerOpen(false)}
      />
    </AppWorkspaceProvider>
  );
}
