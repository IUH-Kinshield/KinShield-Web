'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  Copy,
  KeyRound,
  MailCheck,
  Pencil,
  Save,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import { FAMILY_ROLES } from '@/features/profile/profile-extras-logic';
import type { FamilyRole } from '@/features/profile/types';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppProfilePage() {
  const { user, extras, safety, syncStatus, updateIdentity, openAvatarPicker } =
    useAppWorkspace();

  const [editing, setEditing] = useState(false);
  const [draftNickname, setDraftNickname] = useState(extras.nickname);
  const [draftRole, setDraftRole] = useState<FamilyRole>(extras.familyRole);
  const [draftPhone, setDraftPhone] = useState(extras.phone);
  const [draftNote, setDraftNote] = useState(extras.safetyNote);

  const displayName = extras.nickname || user.displayName;
  const bodySize = extras.preferences.largeTextMode ? 'text-base' : 'text-sm';

  const openEditIdentity = () => {
    setDraftNickname(displayName);
    setDraftRole(extras.familyRole);
    setDraftPhone(extras.phone);
    setDraftNote(extras.safetyNote);
    setEditing(true);
  };

  const handleSaveIdentity = (event: FormEvent) => {
    event.preventDefault();
    updateIdentity({
      nickname: draftNickname,
      familyRole: draftRole,
      phone: draftPhone,
      safetyNote: draftNote,
    });
    setEditing(false);
    toast.success('Đã lưu thông tin hồ sơ gia đình!');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      toast.success('Đã sao chép email tài khoản!');
    } catch {
      toast.error('Không thể sao chép tự động.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Profile Banner */}
      <section className="workspace-card rounded-2xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="relative shrink-0">
              <UserAvatarDisplay
                name={displayName}
                customDataUrl={extras.avatarCustomDataUrl}
                presetId={extras.avatarPresetId}
                frame={extras.avatarFrame}
                size="xl"
              />
              <button
                type="button"
                onClick={openAvatarPicker}
                aria-label="Đổi ảnh đại diện"
                className="absolute -bottom-1 -right-1 inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-white dark:ring-slate-900 hover:bg-primary/90 transition cursor-pointer"
              >
                <Camera className="size-4" />
              </button>
            </div>

            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {extras.familyRole}
                </span>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  {syncStatus === 'synced'
                    ? 'Đã đồng bộ đám mây'
                    : syncStatus === 'syncing'
                      ? 'Đang đồng bộ...'
                      : 'Lưu trên thiết bị'}
                </span>
              </div>

              <h1 className="font-sans text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white leading-tight truncate">
                {displayName}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <span className="break-all">{user.email}</span>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Copy className="size-3.5" />
                  Sao chép
                </button>
              </div>

              {extras.safetyNote && (
                <p
                  className={`rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2 font-medium text-slate-800 dark:text-slate-200 ${bodySize}`}
                >
                  “{extras.safetyNote}”
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={openAvatarPicker}
                  className="rounded-lg px-4 font-semibold"
                >
                  <Camera className="size-3.5" />
                  Đổi ảnh đại diện
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openEditIdentity}
                  className="rounded-lg bg-white dark:bg-slate-900 px-4 font-semibold"
                >
                  <Pencil className="size-3.5 text-slate-600 dark:text-slate-300" />
                  Sửa thông tin
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Sparkles className="size-3.5 text-primary" />
                Điểm an toàn gia đình
              </span>
              <span className="font-mono text-2xl font-bold text-slate-950 dark:text-white">
                {safety.score}
                <span className="text-sm font-medium text-slate-400">/100</span>
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${safety.score}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {safety.levelLabel}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {safety.completedCount}/{safety.totalCount} mục
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Gợi ý tiếp theo:{' '}
              <strong className="text-slate-900 dark:text-white">{safety.nextHint}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Inline Identity Editor */}
      {editing && (
        <Card className="storybook-card rounded-[2rem]">
          <CardHeader>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <UserCircle2 className="size-5 text-primary" />
              Chỉnh sửa hồ sơ gia đình
            </CardTitle>
            <CardDescription>
              Thông tin này tự động đồng bộ qua tài khoản KinShield trên cả Web và Mobile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveIdentity} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-nickname" className="text-xs font-bold text-foreground">
                    Tên gọi trong gia đình
                  </label>
                  <Input
                    id="profile-nickname"
                    value={draftNickname}
                    onChange={(e) => setDraftNickname(e.target.value)}
                    placeholder="Ví dụ: Mẹ Lan, Ông Nội..."
                    maxLength={80}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-phone" className="text-xs font-bold text-foreground">
                    Số điện thoại liên lạc
                  </label>
                  <Input
                    id="profile-phone"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    maxLength={20}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-foreground block">
                  Vai trò trong gia đình
                </span>
                <div className="flex flex-wrap gap-2">
                  {FAMILY_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setDraftRole(role)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                        draftRole === role
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:border-primary/45'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-note" className="text-xs font-bold text-foreground">
                  Lời nhắc an toàn cá nhân
                </label>
                <Input
                  id="profile-note"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Ví dụ: Luôn gọi con kiểm tra trước khi chuyển trên 2 triệu"
                  maxLength={240}
                />
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button type="submit" className="rounded-full px-5 font-bold">
                  <Save className="size-4" />
                  Lưu thay đổi
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(false)}
                  className="rounded-full px-5 font-bold"
                >
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Account Information Summary */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Thông tin tài khoản xác thực</CardTitle>
          <CardDescription>Quản lý email đăng nhập, trạng thái xác minh và mật khẩu.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <p className="text-xs font-bold text-muted-foreground">Họ tên gốc</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">{user.displayName}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <p className="text-xs font-bold text-muted-foreground">Số điện thoại</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {extras.phone || 'Chưa cập nhật'}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <p className="text-xs font-bold text-muted-foreground">Xác minh Email</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-extrabold text-foreground">
                <CheckCircle2
                  className={`size-4 ${user.emailVerified ? 'text-emerald-600' : 'text-amber-500'}`}
                />
                {user.emailVerified ? 'Đã xác minh' : 'Chưa xác minh'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/auth/password/change"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground hover:border-primary/45 transition"
            >
              <KeyRound className="size-3.5 text-primary" />
              Đổi mật khẩu
            </Link>
            {!user.emailVerified && (
              <Link
                href="/auth/email/verify"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground hover:border-primary/45 transition"
              >
                <MailCheck className="size-3.5 text-primary" />
                Xác minh email ngay
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
