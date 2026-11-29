'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  PhoneCall,
  ScanSearch,
  Users,
} from 'lucide-react';
import { useFamilies } from '@/features/call-protection/hooks/use-call-protection';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import { formatVnd } from '@/features/profile/profile-extras-logic';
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
  const familiesQuery = useFamilies();
  const families = familiesQuery.data ?? [];
  const displayName = extras.nickname || user.displayName;
  const bodySize = extras.preferences.largeTextMode ? 'text-base' : 'text-sm';

  const shieldLayers = [
    {
      href: '/app/xray',
      layer: 'Lớp 1',
      title: 'Soi 1 chạm X-Ray',
      status: 'Sẵn sàng kiểm tra',
      detail: 'Dán tin nhắn, đường link, ảnh chụp màn hình hoặc mã VietQR để AI soi lừa đảo.',
      cta: 'Mở Soi 1 chạm X-Ray',
      active: true,
      icon: ScanSearch,
    },
    {
      href: '/app/calls',
      layer: 'Lớp 2',
      title: 'Cảnh báo cuộc gọi',
      status: extras.preferences.voiceAlertsEnabled
        ? 'Loa cảnh báo tiếng Việt: Bật'
        : 'Loa cảnh báo tiếng Việt: Tắt',
      detail: 'Phân tích lời thoại realtime qua /call-monitor, tự phát giọng cảnh báo & bắn SOS.',
      cta: 'Mở Bảo vệ cuộc gọi',
      active: extras.preferences.voiceAlertsEnabled,
      icon: PhoneCall,
    },
    {
      href: '/app/family',
      layer: 'Lớp 3',
      title: 'Vòng tròn Gia đình',
      status: extras.preferences.coSignAlertEnabled
        ? `Đồng duyệt từ ${formatVnd(extras.preferences.coSignThresholdVnd)}`
        : 'Đang tạm tắt',
      detail:
        families.length > 0
          ? `${families.length} vòng tròn gia đình đã kết nối đồng bộ với Mobile.`
          : 'Tạo hoặc tham gia gia đình để đồng duyệt giao dịch lớn & nhận SOS.',
      cta: 'Mở Vòng tròn Gia đình',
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

      {/* Recent Activity Feed */}
      <section className="workspace-card rounded-2xl p-5 flex flex-col">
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
  );
}
