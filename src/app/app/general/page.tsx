'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Landmark,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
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
      status: 'Sẵn sàng kiểm tra',
      detail: 'Dán tin nhắn, đường link, ảnh chụp màn hình hoặc mã VietQR để kiểm tra lừa đảo.',
      cta: 'Mở công cụ soi',
      active: true,
      icon: ScanSearch,
    },
    {
      href: '/app/calls',
      layer: 'Lớp 2',
      title: 'Cảnh báo cuộc gọi',
      status: extras.preferences.voiceAlertsEnabled ? 'Đang bật loa Việt' : 'Đang tắt loa',
      detail: extras.preferences.blockOtpInCalls
        ? 'Cảnh báo khi người lạ nhắc đọc mã OTP trong lúc nghe máy.'
        : 'Chưa bật nhắc chặn đọc OTP trong cuộc gọi.',
      cta: 'Kiểm tra cuộc gọi',
      active: extras.preferences.voiceAlertsEnabled && extras.preferences.blockOtpInCalls,
      icon: PhoneCall,
    },
    {
      href: '/app/family',
      layer: 'Lớp 3',
      title: 'Hỏi ý người thân',
      status: extras.preferences.coSignAlertEnabled
        ? `Ngưỡng ${formatVnd(extras.preferences.coSignThresholdVnd)}`
        : 'Đang tạm tắt',
      detail: `${extras.emergencyContacts.length} liên hệ khẩn cấp · ${extras.trustedAccounts.length} STK tin cậy đã lưu.`,
      cta: 'Thiết lập gia đình',
      active: extras.preferences.coSignAlertEnabled,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Overview Card — Crisp White, Clean Divider, High Contrast */}
      <section className="workspace-card rounded-2xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Greeting + Identity + Primary Actions */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start gap-4">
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
                className="absolute -bottom-1 -right-1 inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-white dark:ring-slate-900 hover:bg-primary/90 transition cursor-pointer"
              >
                <Camera className="size-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {extras.familyRole}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      syncStatus === 'synced' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {syncStatus === 'synced'
                    ? 'Đã đồng bộ đám mây'
                    : syncStatus === 'syncing'
                      ? 'Đang đồng bộ...'
                      : 'Lưu trên thiết bị'}
                </span>
              </div>

              <h1 className="font-sans text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                Xin chào, {displayName}
              </h1>

              <p className={`text-slate-600 dark:text-slate-300 leading-relaxed ${bodySize}`}>
                {extras.safetyNote ||
                  'Các lớp bảo vệ gia đình trước lừa đảo trực tuyến đã sẵn sàng hoạt động.'}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/app/xray"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition"
                >
                  <ScanSearch className="size-4" />
                  Soi 1 chạm ngay
                </Link>
                <button
                  type="button"
                  onClick={openAvatarPicker}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <Camera className="size-4 text-slate-600 dark:text-slate-300" />
                  Đổi ảnh đại diện
                </button>
              </div>
            </div>
          </div>

          {/* Right: Crisp Safety Score Metric */}
          <div className="lg:col-span-5 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-6 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Điểm an toàn gia đình
              </span>
              <span className="font-mono text-2xl font-bold text-slate-950 dark:text-white">
                {safety.score}
                <span className="text-sm font-medium text-slate-400">/100</span>
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${safety.score}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {safety.levelLabel}
              </span>
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {safety.completedCount}/{safety.totalCount} tiêu chí
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-white">Gợi ý: </span>
              {safety.nextHint}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Protection Layers — Single Clean Row (No Duplicate Cards!) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold text-slate-950 dark:text-white">
              3 lớp bảo vệ hoạt động
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chọn nhanh từng lớp để kiểm tra tin nhắn, cuộc gọi hoặc cấu hình gia đình.
            </p>
          </div>
          <Link
            href="/app/settings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Tùy chỉnh
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {shieldLayers.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <div className="workspace-card h-full rounded-2xl p-5 flex flex-col justify-between gap-4 transition hover:border-slate-400 dark:hover:border-slate-600 hover:shadow-md">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 group-hover:bg-primary group-hover:text-white transition">
                        <Icon className="size-5" />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                          item.active
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
                        }`}
                      >
                        <CheckCircle2 className="size-3" />
                        {item.layer}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-sans text-base font-bold text-slate-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-0.5">{item.status}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-primary transition">
                    <span>{item.cta}</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Section: Family Vault + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Emergency Contacts + Trusted Accounts + Golden Rules Strip */}
        <section className="lg:col-span-7 workspace-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-sans text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                Kho an toàn gia đình
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Số gọi khẩn cấp, tài khoản tin cậy và cẩm nang chống lừa đảo.
              </p>
            </div>
            <Link
              href="/app/contacts"
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Quản lý
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <PhoneCall className="size-3.5 text-primary" />
                Liên hệ khẩn cấp ({extras.emergencyContacts.length})
              </p>
              {extras.emergencyContacts.length === 0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Chưa có số người thân. Thêm ít nhất 1 người để gọi xác minh ngay khi gặp cuộc gọi
                  lạ.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {extras.emergencyContacts.slice(0, 3).map((contact) => (
                    <li
                      key={contact.id}
                      className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0 text-xs"
                    >
                      <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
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

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Landmark className="size-3.5 text-primary" />
                STK tin cậy ({extras.trustedAccounts.length})
              </p>
              {extras.trustedAccounts.length === 0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Lưu sẵn số tài khoản ngân hàng của con cháu để đối chiếu trước khi chuyển tiền.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {extras.trustedAccounts.slice(0, 3).map((acc) => (
                    <li key={acc.id} className="py-2 first:pt-0 last:pb-0 text-xs">
                      <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                        {acc.ownerName} · {acc.bankName}
                      </p>
                      <p className="font-mono text-slate-600 dark:text-slate-400">
                        {acc.accountNumber}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <Link
            href="/app/academy"
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3 hover:border-slate-400 dark:hover:border-slate-600 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldAlert className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Cẩm nang 5 nguyên tắc vàng chống lừa đảo
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Đã ghi nhớ {extras.acknowledgedRuleIds.length}/{GOLDEN_SAFETY_RULES.length} nguyên
                  tắc
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-slate-500" />
          </Link>
        </section>

        {/* Right: Clean Divided Activity Feed */}
        <section className="lg:col-span-5 workspace-card rounded-2xl p-5 flex flex-col">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-sans text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              Nhật ký gần đây
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Các thay đổi cài đặt và bảo vệ mới nhất.
            </p>
          </div>

          <div className="flex-1 pt-2">
            {extras.activityLog.length === 0 ? (
              <p className="py-6 text-xs text-slate-500 dark:text-slate-400 text-center">
                Chưa có hoạt động nào được ghi nhận.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {extras.activityLog.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 py-3 text-xs"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 leading-snug">
                      {item.message}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {formatActivityTime(item.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
