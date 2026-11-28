'use client';

import Link from 'next/link';
import { KeyRound, MailCheck, SlidersHorizontal } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ProfilePreferencesPanel } from '@/features/profile/components/ProfilePreferencesPanel';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppSettingsPage() {
  const { user, extras, updatePreferences, toggleGoldenRule, resetExtras } =
    useAppWorkspace();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <SlidersHorizontal className="size-3.5" />
          Cá nhân hóa &amp; An ninh tài khoản
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          Cài đặt Bảo vệ &amp; Bảo mật
        </h1>
        <p className="text-sm text-muted-foreground">
          Bật chế độ Chữ lớn cho ông bà, thử loa cảnh báo giọng Việt, sao lưu hồ sơ và quản lý mật
          khẩu.
        </p>
      </div>

      <ProfilePreferencesPanel
        email={user.email}
        extras={extras}
        onUpdatePreferences={updatePreferences}
        onToggleRule={toggleGoldenRule}
        onResetExtras={resetExtras}
      />

      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Bảo mật đăng nhập</CardTitle>
          <CardDescription>
            Thay đổi mật khẩu định kỳ và đảm bảo email đã được xác minh để bảo vệ tài khoản.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link
            href="/auth/password/change"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-bold text-foreground hover:border-primary/45 transition"
          >
            <KeyRound className="size-4 text-primary" />
            Đổi mật khẩu tài khoản
          </Link>
          {!user.emailVerified && (
            <Link
              href="/auth/email/verify"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-bold text-foreground hover:border-primary/45 transition"
            >
              <MailCheck className="size-4 text-primary" />
              Xác minh địa chỉ email
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
