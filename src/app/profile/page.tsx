'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  MailCheck,
  Pencil,
  Save,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AvatarPickerModal } from '@/features/profile/components/AvatarPickerModal';
import { ProfilePreferencesPanel } from '@/features/profile/components/ProfilePreferencesPanel';
import { ProfileSafetyContacts } from '@/features/profile/components/ProfileSafetyContacts';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import { useProfileExtras } from '@/features/profile/hooks/use-profile-extras';
import {
  computeSafetyScore,
  FAMILY_ROLES,
} from '@/features/profile/profile-extras-logic';
import type { FamilyRole } from '@/features/profile/types';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { isUnauthorizedProfileError } from '@/lib/profile-state';
import type { AuthUser } from '@/services/auth-service';

type ProfileTab = 'overview' | 'contacts' | 'settings';

function ProfileWorkspace({ user }: { user: AuthUser }) {
  const logoutMutation = useLogout();
  const {
    extras,
    setCustomAvatar,
    selectAvatarPreset,
    clearAvatar,
    setAvatarFrame,
    updateIdentity,
    updatePreferences,
    addEmergencyContact,
    removeEmergencyContact,
    addTrustedAccount,
    removeTrustedAccount,
    toggleGoldenRule,
    resetExtras,
  } = useProfileExtras(user.id, user.displayName);

  const [tab, setTab] = useState<ProfileTab>('overview');
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [editingInfo, setEditingInfo] = useState(false);

  const [draftNickname, setDraftNickname] = useState(extras.nickname);
  const [draftRole, setDraftRole] = useState<FamilyRole>(extras.familyRole);
  const [draftPhone, setDraftPhone] = useState(extras.phone);
  const [draftNote, setDraftNote] = useState(extras.safetyNote);

  const safety = computeSafetyScore(extras, user.emailVerified);
  const largeText = extras.preferences.largeTextMode;
  const bodySize = largeText ? 'text-base' : 'text-sm';

  const openEditIdentity = () => {
    setDraftNickname(extras.nickname || user.displayName);
    setDraftRole(extras.familyRole);
    setDraftPhone(extras.phone);
    setDraftNote(extras.safetyNote);
    setEditingInfo(true);
  };

  const handleSaveIdentity = (event: React.FormEvent) => {
    event.preventDefault();
    updateIdentity({
      nickname: draftNickname,
      familyRole: draftRole,
      phone: draftPhone,
      safetyNote: draftNote,
    });
    setEditingInfo(false);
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
    <div className="min-h-screen viet-craft-bg text-foreground">
      <Navbar
        rightSlot={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={logoutMutation.isPending}
            onClick={() => logoutMutation.mutate()}
            className="rounded-full font-bold"
          >
            <LogOut className="size-3.5 text-destructive" />
            {logoutMutation.isPending ? 'Đang thoát...' : 'Đăng xuất'}
          </Button>
        }
      />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12 space-y-7 pb-20">
        {/* Hero Profile Banner with Avatar Change & Safety Score */}
        <section className="rounded-[2.5rem] bg-story-blush/85 border border-border p-6 sm:p-8 shadow-xl shadow-primary/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Avatar + Name + Role */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <div className="relative">
                <UserAvatarDisplay
                  name={extras.nickname || user.displayName}
                  customDataUrl={extras.avatarCustomDataUrl}
                  presetId={extras.avatarPresetId}
                  frame={extras.avatarFrame}
                  size="xl"
                />
                <button
                  type="button"
                  onClick={() => setAvatarModalOpen(true)}
                  aria-label="Đổi ảnh đại diện"
                  className="absolute -bottom-1 -right-1 inline-flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-2 ring-card hover:bg-primary/90 transition cursor-pointer"
                >
                  <Camera className="size-4" />
                </button>
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                  {extras.familyRole} • Thành viên KinShield
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-foreground leading-tight truncate">
                  {extras.nickname || user.displayName}
                </h1>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                  <span className="break-all">{user.email}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex items-center gap-1 font-bold text-primary hover:underline cursor-pointer"
                  >
                    <Copy className="size-3.5" />
                    Sao chép
                  </button>
                </div>

                {extras.safetyNote && (
                  <p
                    className={`rounded-2xl bg-card/85 border border-border px-3.5 py-2 font-medium text-foreground ${bodySize}`}
                  >
                    “{extras.safetyNote}”
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setAvatarModalOpen(true)}
                    className="rounded-full px-4 font-bold"
                  >
                    <Camera className="size-3.5" />
                    Đổi ảnh đại diện
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openEditIdentity}
                    className="rounded-full bg-card px-4 font-bold"
                  >
                    <Pencil className="size-3.5 text-primary" />
                    Sửa thông tin
                  </Button>
                </div>
              </div>
            </div>

            {/* Personal Safety Score Widget */}
            <div className="lg:col-span-5 storybook-card rounded-[2rem] p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                  <Sparkles className="size-3.5" />
                  Điểm an toàn gia đình
                </span>
                <span className="font-mono text-2xl font-extrabold text-primary">
                  {safety.score}/100
                </span>
              </div>

              <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500 transition-all duration-500"
                  style={{ width: `${safety.score}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-foreground">{safety.levelLabel}</span>
                <span className="text-muted-foreground">
                  {safety.completedCount}/{safety.totalCount} mục
                </span>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Gợi ý tiếp theo: <strong className="text-foreground">{safety.nextHint}</strong>
              </p>
            </div>
          </div>
        </section>

        {/* Clean Tab Switcher */}
        <div
          role="tablist"
          aria-label="Mục hồ sơ cá nhân"
          className="grid grid-cols-3 gap-2 rounded-full border border-border bg-card p-1.5 shadow-xs"
        >
          {(
            [
              { id: 'overview', label: 'Hồ sơ & Bảo mật' },
              {
                id: 'contacts',
                label: `Liên hệ & STK (${extras.emergencyContacts.length + extras.trustedAccounts.length})`,
              },
              { id: 'settings', label: 'Tùy chỉnh & Cẩm nang' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-full px-3 py-2.5 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                tab === item.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW & ACCOUNT SECURITY */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="storybook-card lg:col-span-7 rounded-[2rem]">
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
                    <UserCircle2 className="size-5 text-primary" />
                    Thông tin cá nhân
                  </CardTitle>
                  <CardDescription className={bodySize}>
                    Quản lý tên gọi thân mật và thông tin tài khoản KinShield.
                  </CardDescription>
                </div>
                {!editingInfo && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openEditIdentity}
                    className="rounded-full font-bold"
                  >
                    <Pencil className="size-3.5" />
                    Chỉnh sửa
                  </Button>
                )}
              </CardHeader>

              <CardContent>
                {editingInfo ? (
                  <form onSubmit={handleSaveIdentity} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-muted-foreground">
                        Tên gọi thân mật trong gia đình
                      </label>
                      <Input
                        value={draftNickname}
                        onChange={(e) => setDraftNickname(e.target.value)}
                        placeholder="VD: Mẹ Lan, Ba Hùng, Con Minh..."
                        className="h-11 rounded-xl"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-muted-foreground">
                        Vai trò trong gia đình
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {FAMILY_ROLES.map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setDraftRole(role)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                              draftRole === role
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card text-foreground hover:border-primary/40'
                            }`}
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-muted-foreground">
                        Số điện thoại cá nhân (tùy chọn)
                      </label>
                      <Input
                        value={draftPhone}
                        onChange={(e) => setDraftPhone(e.target.value)}
                        type="tel"
                        placeholder="09xx xxx xxx"
                        className="h-11 rounded-xl"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-muted-foreground">
                        Lời nhắc an toàn hiển thị trên hồ sơ
                      </label>
                      <Input
                        value={draftNote}
                        onChange={(e) => setDraftNote(e.target.value)}
                        placeholder="VD: Luôn gọi video cho con Minh trước khi chuyển tiền"
                        className="h-11 rounded-xl"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <Button type="submit" className="rounded-full px-5 font-bold">
                        <Save className="size-4" />
                        Lưu thay đổi
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingInfo(false)}
                        className="rounded-full px-5 font-semibold"
                      >
                        Hủy
                      </Button>
                    </div>
                  </form>
                ) : (
                  <dl className="divide-y divide-border">
                    <div className="py-3.5 first:pt-0">
                      <dt className="text-xs font-bold text-muted-foreground">
                        Tên tài khoản (Core)
                      </dt>
                      <dd className={`mt-1 font-bold text-foreground ${bodySize}`}>
                        {user.displayName}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="text-xs font-bold text-muted-foreground">
                        Tên gọi gia đình &amp; Vai trò
                      </dt>
                      <dd className={`mt-1 font-bold text-foreground ${bodySize}`}>
                        {extras.nickname || user.displayName} • {extras.familyRole}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="text-xs font-bold text-muted-foreground">
                        Số điện thoại
                      </dt>
                      <dd className={`mt-1 font-semibold text-foreground ${bodySize}`}>
                        {extras.phone || 'Chưa cập nhật'}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="text-xs font-bold text-muted-foreground">
                        Trạng thái email
                      </dt>
                      <dd className={`mt-1 flex items-center gap-2 font-bold ${bodySize}`}>
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1.5 text-success-foreground">
                            <CheckCircle2 className="size-4" />
                            Đã xác minh
                          </span>
                        ) : (
                          <span className="text-warning-foreground">
                            Chưa xác minh
                          </span>
                        )}
                      </dd>
                    </div>
                    <div className="py-3.5 last:pb-0">
                      <dt className="text-xs font-bold text-muted-foreground">
                        Ngày tham gia
                      </dt>
                      <dd className={`mt-1 font-semibold text-foreground ${bodySize}`}>
                        {new Intl.DateTimeFormat('vi-VN', {
                          dateStyle: 'long',
                        }).format(new Date(user.createdAt))}
                      </dd>
                    </div>
                  </dl>
                )}
              </CardContent>
            </Card>

            {/* Quick Security Actions */}
            <Card className="storybook-card lg:col-span-5 rounded-[2rem] flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
                  <ShieldCheck className="size-5 text-primary" />
                  Bảo mật tài khoản
                </CardTitle>
                <CardDescription className={bodySize}>
                  Các thao tác bảo vệ tài khoản trực tiếp qua KinShield Core.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {!user.emailVerified && (
                  <Link
                    href="/auth/email/verify"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-warning-foreground/25 bg-story-butter p-4 transition hover:border-primary/50"
                  >
                    <div className="flex items-center gap-3">
                      <MailCheck className="size-5 text-warning-foreground shrink-0" />
                      <div>
                        <p className="text-sm font-extrabold text-foreground">
                          Xác minh email ngay (+25đ)
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Nhập mã 6 số đã gửi về hộp thư của bạn
                        </p>
                      </div>
                    </div>
                  </Link>
                )}

                <Link
                  href="/auth/password/change"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/45"
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="size-5 text-primary shrink-0" />
                    <div>
                      <p className="text-sm font-extrabold text-foreground">
                        Đổi mật khẩu đăng nhập
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Tự động làm mới phiên bảo mật sau khi đổi
                      </p>
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setTab('contacts')}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-story-sage/75 p-4 text-left transition hover:border-primary/45 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-extrabold text-foreground">
                      Quản lý số khẩn cấp &amp; STK tin cậy
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Hiện có {extras.emergencyContacts.length} số người thân •{' '}
                      {extras.trustedAccounts.length} tài khoản lưu sẵn
                    </p>
                  </div>
                </button>

                <Button
                  type="button"
                  variant="destructive"
                  className="mt-4 h-12 w-full rounded-full font-bold"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="size-4" />
                  {logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất khỏi thiết bị này'}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 2: EMERGENCY CONTACTS & TRUSTED BANK ACCOUNTS */}
        {tab === 'contacts' && (
          <ProfileSafetyContacts
            largeText={largeText}
            emergencyContacts={extras.emergencyContacts}
            trustedAccounts={extras.trustedAccounts}
            onAddEmergencyContact={addEmergencyContact}
            onRemoveEmergencyContact={removeEmergencyContact}
            onAddTrustedAccount={addTrustedAccount}
            onRemoveTrustedAccount={removeTrustedAccount}
          />
        )}

        {/* TAB 3: PREFERENCES, GOLDEN RULES & SAFETY LOG */}
        {tab === 'settings' && (
          <ProfilePreferencesPanel
            email={user.email}
            extras={extras}
            onUpdatePreferences={updatePreferences}
            onToggleRule={toggleGoldenRule}
            onResetExtras={resetExtras}
          />
        )}
      </main>

      <AvatarPickerModal
        open={avatarModalOpen}
        name={extras.nickname || user.displayName}
        customDataUrl={extras.avatarCustomDataUrl}
        presetId={extras.avatarPresetId}
        frame={extras.avatarFrame}
        onClose={() => setAvatarModalOpen(false)}
        onUploadAvatar={setCustomAvatar}
        onSelectPreset={selectAvatarPreset}
        onSelectFrame={setAvatarFrame}
        onClearAvatar={clearAvatar}
      />
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const query = useCurrentUser();
  const logoutMutation = useLogout();
  const unauthorized = query.isError && isUnauthorizedProfileError(query.error);

  useEffect(() => {
    if (unauthorized || logoutMutation.isSuccess) {
      router.replace('/auth');
    }
  }, [logoutMutation.isSuccess, router, unauthorized]);

  if (query.isPending || unauthorized) {
    return (
      <main className="grid min-h-svh place-items-center viet-craft-bg px-4 py-8">
        <Card className="storybook-card w-full max-w-lg rounded-[2rem]">
          <CardContent className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
            <ShieldCheck className="size-5 animate-pulse text-primary" aria-hidden="true" />
            <p role="status" aria-live="polite">
              {unauthorized ? 'Đang chuyển đến trang đăng nhập...' : 'Đang tải hồ sơ gia đình...'}
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (query.isError) {
    return (
      <main className="grid min-h-svh place-items-center viet-craft-bg px-4 py-8">
        <Card className="storybook-card w-full max-w-lg rounded-[2rem]">
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-foreground">
              Không thể tải hồ sơ
            </CardTitle>
            <CardDescription className="leading-6 text-muted-foreground">
              Vui lòng kiểm tra kết nối rồi thử lại.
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

  const user = query.data;
  if (!user) {
    return null;
  }

  return <ProfileWorkspace key={user.id} user={user} />;
}
