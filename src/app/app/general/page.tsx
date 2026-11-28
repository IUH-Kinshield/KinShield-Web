'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookHeart,
  Camera,
  CheckCircle2,
  Clock,
  Landmark,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import {
  formatVnd,
  GOLDEN_SAFETY_RULES,
} from '@/features/profile/profile-extras-logic';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

const TIME_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
});

function formatActivityTime(iso: string): string {
  try {
    return TIME_FORMATTER.format(new Date(iso));
  } catch {
    return '';
  }
}

export default function AppGeneralPage() {
  const { user, extras, safety, syncStatus, openAvatarPicker } = useAppWorkspace();
  const displayName = extras.nickname || user.displayName;
  const bodySize = extras.preferences.largeTextMode ? 'text-base' : 'text-sm';

  const shieldLayers = [
    {
      href: '/app/xray',
      layer: 'Lớp 1',
      title: 'Soi 1 chạm X-Ray',
      status: 'Sẵn sàng soi',
      detail: 'Kiểm tra tin nhắn, link, ảnh & mã VietQR',
      active: true,
      icon: ScanSearch,
    },
    {
      href: '/app/calls',
      layer: 'Lớp 2',
      title: 'Cảnh báo cuộc gọi',
      status: extras.preferences.voiceAlertsEnabled ? 'Đang bật loa Việt' : 'Đang tắt loa',
      detail: extras.preferences.blockOtpInCalls
        ? 'Chặn nhắc đọc OTP khi nghe máy'
        : 'Chưa bật chặn nhắc OTP',
      active: extras.preferences.voiceAlertsEnabled && extras.preferences.blockOtpInCalls,
      icon: PhoneCall,
    },
    {
      href: '/app/family',
      layer: 'Lớp 3',
      title: 'Hỏi ý người thân',
      status: extras.preferences.coSignAlertEnabled
        ? `Trên ${formatVnd(extras.preferences.coSignThresholdVnd)}`
        : 'Đang tạm tắt',
      detail: `${extras.emergencyContacts.length} số khẩn cấp • ${extras.trustedAccounts.length} STK tin cậy`,
      active: extras.preferences.coSignAlertEnabled,
      icon: Users,
    },
  ];

  const quickActions = [
    {
      href: '/app/xray',
      label: 'Soi tin nhắn / QR ngay',
      hint: 'Phát hiện lừa đảo trong 2 giây',
      icon: ScanSearch,
      tone: 'bg-story-blush/80 hover:border-primary/45',
    },
    {
      href: '/app/calls',
      label: 'Kiểm tra cuộc gọi lạ',
      hint: 'Cảnh báo giọng đọc tiếng Việt',
      icon: PhoneCall,
      tone: 'bg-story-sky/75 hover:border-primary/45',
    },
    {
      href: '/app/contacts',
      label: 'Số khẩn cấp & STK nhà',
      hint: `${extras.emergencyContacts.length} liên hệ đã lưu`,
      icon: BookHeart,
      tone: 'bg-story-sage/75 hover:border-primary/45',
    },
    {
      href: '/app/academy',
      label: '5 nguyên tắc chống lừa',
      hint: `${extras.acknowledgedRuleIds.length}/${GOLDEN_SAFETY_RULES.length} đã ghi nhớ`,
      icon: ShieldAlert,
      tone: 'bg-story-butter/80 hover:border-primary/45',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Live Safety Score */}
      <section className="rounded-[2.25rem] border border-border bg-story-blush/85 p-6 sm:p-7 shadow-xl shadow-primary/[0.06]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="relative shrink-0">
              <UserAvatarDisplay
                name={displayName}
                customDataUrl={extras.avatarCustomDataUrl}
                presetId={extras.avatarPresetId}
                frame={extras.avatarFrame}
                size="lg"
              />
              <button
                type="button"
                onClick={openAvatarPicker}
                aria-label="Đổi ảnh đại diện"
                className="absolute -bottom-1 -right-1 inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-2 ring-card hover:bg-primary/90 transition cursor-pointer"
              >
                <Camera className="size-4" />
              </button>
            </div>

            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
                  {extras.familyRole} • Không gian Khiên Gia Đình
                </span>
                <span className="rounded-full border border-border bg-card/90 px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                  {syncStatus === 'synced'
                    ? 'Đã đồng bộ đám mây'
                    : syncStatus === 'syncing'
                      ? 'Đang đồng bộ...'
                      : 'Lưu trên thiết bị'}
                </span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
                Chào {displayName}, hôm nay cả nhà đều an toàn!
              </h1>

              <p className={`text-muted-foreground leading-relaxed ${bodySize}`}>
                {extras.safetyNote
                  ? `“${extras.safetyNote}”`
                  : 'Mọi lớp khiên nhận diện lừa đảo trước khi mất tiền đã sẵn sàng đồng hành cùng gia đình.'}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                <Link
                  href="/app/xray"
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition"
                >
                  <ScanSearch className="size-3.5" />
                  Soi 1 chạm ngay
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openAvatarPicker}
                  className="rounded-full bg-card px-4 font-bold"
                >
                  <Camera className="size-3.5 text-primary" />
                  Đổi ảnh đại diện
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 storybook-card rounded-[1.75rem] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                <Sparkles className="size-3.5" />
                Điểm an toàn gia đình
              </span>
              <span className="font-mono text-2xl font-extrabold text-primary">
                {safety.score}/100
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500 transition-[width] duration-500"
                style={{ width: `${safety.score}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-foreground">{safety.levelLabel}</span>
              <span className="text-muted-foreground">
                {safety.completedCount}/{safety.totalCount} tiêu chí
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Gợi ý tiếp theo: <strong className="text-foreground">{safety.nextHint}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* 3-Layer Shield Status */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-extrabold text-foreground">
            Trạng thái 3 lớp bảo vệ
          </h2>
          <Link
            href="/app/settings"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            Tùy chỉnh lớp khiên
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {shieldLayers.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="storybook-card h-full rounded-[1.75rem] transition group-hover:-translate-y-0.5 group-hover:border-primary/45">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                          item.active
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        <CheckCircle2 className="size-3" />
                        {item.layer}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-extrabold text-foreground group-hover:text-primary transition">
                        {item.title}
                      </h3>
                      <p className="text-xs font-bold text-primary mt-0.5">{item.status}</p>
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className={`rounded-3xl border border-border p-4 transition flex flex-col justify-between gap-3 ${action.tone}`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-card text-primary shadow-xs">
                  <Icon className="size-4" />
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-foreground">{action.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{action.hint}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Bottom 2-Column Summary: Contacts/Banks + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 storybook-card rounded-[2rem]">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <ShieldCheck className="size-5 text-primary" />
                Người thân &amp; Tài khoản tin cậy
              </CardTitle>
              <CardDescription>
                Truy cập nhanh số gọi khẩn cấp và STK đã xác minh trong gia đình.
              </CardDescription>
            </div>
            <Link
              href="/app/contacts"
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-border bg-card px-3.5 text-xs font-bold text-foreground hover:border-primary/45 transition"
            >
              Quản lý
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-background/70 p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <PhoneCall className="size-3.5" />
                  Liên hệ khẩn cấp ({extras.emergencyContacts.length})
                </p>
                {extras.emergencyContacts.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Chưa có số người thân. Hãy thêm ít nhất 1 người để gọi xác nhận khi nghi ngờ.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {extras.emergencyContacts.slice(0, 3).map((contact) => (
                      <li
                        key={contact.id}
                        className="flex items-center justify-between text-xs gap-2"
                      >
                        <span className="truncate font-bold text-foreground">
                          {contact.name} ({contact.relation})
                        </span>
                        <a
                          href={`tel:${contact.phone}`}
                          className="shrink-0 font-mono font-bold text-primary hover:underline"
                        >
                          {contact.phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-background/70 p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <Landmark className="size-3.5" />
                  STK tin cậy ({extras.trustedAccounts.length})
                </p>
                {extras.trustedAccounts.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Lưu số tài khoản của con cháu để đối chiếu trước khi chuyển tiền.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {extras.trustedAccounts.slice(0, 3).map((acc) => (
                      <li key={acc.id} className="text-xs">
                        <p className="truncate font-bold text-foreground">
                          {acc.ownerName} • {acc.bankName}
                        </p>
                        <p className="font-mono text-muted-foreground">{acc.accountNumber}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 storybook-card rounded-[2rem]">
          <CardHeader>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Clock className="size-5 text-primary" />
              Nhật ký gần đây
            </CardTitle>
            <CardDescription>Các cập nhật bảo vệ mới nhất của tài khoản.</CardDescription>
          </CardHeader>
          <CardContent>
            {extras.activityLog.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có hoạt động nào. Bạn có thể thử đổi ảnh đại diện hoặc soi một tin nhắn!
              </p>
            ) : (
              <ul className="space-y-2.5">
                {extras.activityLog.slice(0, 5).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-background/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-foreground">{item.message}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {formatActivityTime(item.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
