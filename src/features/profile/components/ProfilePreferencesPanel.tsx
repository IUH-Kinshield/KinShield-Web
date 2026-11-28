'use client';

import { useTheme } from 'next-themes';
import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Download,
  History,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Type,
  Volume2,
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
import {
  formatVnd,
  GOLDEN_SAFETY_RULES,
  THRESHOLD_OPTIONS_VND,
} from '@/features/profile/profile-extras-logic';
import { downloadProfileBackupJson } from '@/features/profile/profile-storage';
import type {
  SafetyPreferences,
  UserProfileExtras,
} from '@/features/profile/types';

interface ProfilePreferencesPanelProps {
  email: string;
  extras: UserProfileExtras;
  onUpdatePreferences: (patch: Partial<SafetyPreferences>) => void;
  onToggleRule: (ruleId: string) => void;
  onResetExtras: () => void;
}

export function ProfilePreferencesPanel({
  email,
  extras,
  onUpdatePreferences,
  onToggleRule,
  onResetExtras,
}: ProfilePreferencesPanelProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const prefs = extras.preferences;
  const bodySize = prefs.largeTextMode ? 'text-base' : 'text-sm';

  const handleTestVoiceAlert = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.info(
        '“Cô chú bình tĩnh nhé! Tuyệt đối không đọc 6 số OTP và không chuyển tiền cho người lạ.”',
      );
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      'Cô chú bình tĩnh nhé. Công an và ngân hàng không bao giờ yêu cầu chuyển tiền xác minh hay đọc 6 số OTP.',
    );
    utterance.lang = 'vi-VN';
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
    toast.success('Đang phát thử giọng nhắc tiếng Việt ấm áp...');
  };

  return (
    <div className="space-y-6">
      {/* Accessibility, Theme & Protection Toggles */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
            <SlidersHorizontal className="size-5 text-primary" />
            Tùy chỉnh hiển thị &amp; chế độ bảo vệ
          </CardTitle>
          <CardDescription className={bodySize}>
            Thiết lập giao diện dễ đọc cho ông bà và quy tắc cảnh báo phù hợp với
            gia đình.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Row 1: Large Text + Dark/Light Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({ largeTextMode: !prefs.largeTextMode })
              }
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                prefs.largeTextMode
                  ? 'border-primary bg-story-blush'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-card border border-border text-primary">
                  <Type className="size-5" />
                </span>
                <div>
                  <p className="font-extrabold text-sm text-foreground">
                    Chế độ Chữ lớn
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Dễ đọc hơn cho ba mẹ, ông bà
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  prefs.largeTextMode
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {prefs.largeTextMode ? 'Đang bật' : 'Tắt'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary/40 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-story-butter text-warning-foreground">
                  {isDark ? <Moon className="size-5" /> : <Sun className="size-5" />}
                </span>
                <div>
                  <p className="font-extrabold text-sm text-foreground">
                    Giao diện {isDark ? 'Tối dịu' : 'Sáng ấm'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Bấm để đổi tông màu dịu mắt
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold text-foreground">
                Đổi ngay
              </span>
            </button>
          </div>

          {/* Row 2: Protection Switches */}
          <div className="space-y-2.5">
            {(
              [
                {
                  key: 'voiceAlertsEnabled' as const,
                  title: 'Đọc cảnh báo bằng giọng Việt ấm áp',
                  desc: 'Phát giọng nói khi phát hiện dấu hiệu hù dọa hoặc lừa đảo.',
                },
                {
                  key: 'blockOtpInCalls' as const,
                  title: 'Nhắc giữ kín 6 số OTP trong cuộc gọi',
                  desc: 'Cảnh báo ngay khi người lạ nhắc tới mã xác thực hay mật khẩu.',
                },
                {
                  key: 'coSignAlertEnabled' as const,
                  title: 'Hỏi ý con trước khi chuyển khoản lớn',
                  desc: 'Kích hoạt hạ nhiệt 180 giây và gửi thẻ đồng duyệt tới máy con.',
                },
              ] as const
            ).map((item) => {
              const enabled = prefs[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onUpdatePreferences({ [item.key]: !enabled })}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-background/70 px-4 py-3.5 text-left transition hover:border-primary/35 cursor-pointer"
                >
                  <div>
                    <p className={`font-bold text-foreground ${bodySize}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
                      enabled
                        ? 'bg-success text-success-foreground'
                        : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {enabled ? 'Bật' : 'Tắt'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 3: Co-Sign Threshold Picker + Voice Preview */}
          <div className="rounded-2xl bg-story-butter/60 border border-border p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-warning-foreground">
                Ngưỡng chuyển khoản cần hỏi ý con
              </p>
              <span className="font-mono text-sm font-extrabold text-primary">
                {formatVnd(prefs.coSignThresholdVnd)}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {THRESHOLD_OPTIONS_VND.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ coSignThresholdVnd: amount })
                  }
                  className={`rounded-full border py-2 text-xs font-extrabold transition cursor-pointer ${
                    prefs.coSignThresholdVnd === amount
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:border-primary/40'
                  }`}
                >
                  {formatVnd(amount)}
                </button>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleTestVoiceAlert}
              className="rounded-full bg-card font-bold"
            >
              <Volume2 className="size-4 text-primary" />
              Nghe thử giọng cảnh báo tiếng Việt
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 5 Golden Anti-Scam Rules for Parents */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
              <BookOpenCheck className="size-5 text-primary" />
              Cẩm nang 5 nguyên tắc vàng cho ba mẹ
            </CardTitle>
            <span className="text-xs font-extrabold text-primary">
              Đã ghi nhớ {extras.acknowledgedRuleIds.length}/
              {GOLDEN_SAFETY_RULES.length}
            </span>
          </div>
          <CardDescription className={bodySize}>
            Bấm đánh dấu từng nguyên tắc để cả nhà cùng thuộc lòng trước mọi chiêu
            lừa đảo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {GOLDEN_SAFETY_RULES.map((rule) => {
            const checked = extras.acknowledgedRuleIds.includes(rule.id);
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => onToggleRule(rule.id)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  checked
                    ? 'border-success-foreground/30 bg-story-sage/75'
                    : 'border-border bg-card hover:border-primary/40'
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="size-5 shrink-0 text-success-foreground mt-0.5" />
                ) : (
                  <Circle className="size-5 shrink-0 text-muted-foreground mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className={`font-extrabold text-foreground ${bodySize}`}>
                    {rule.title}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {rule.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Safety Activity Log + Backup / Reset */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl font-extrabold text-foreground">
            <History className="size-5 text-primary" />
            Nhật ký chăm sóc tài khoản &amp; Sao lưu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {extras.activityLog.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Các thay đổi về ảnh đại diện, danh bạ khẩn cấp và ngưỡng bảo vệ sẽ
              được ghi nhận tại đây.
            </p>
          ) : (
            <ul className="space-y-2">
              {extras.activityLog.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-foreground">
                    {item.message}
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {new Intl.DateTimeFormat('vi-VN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    }).format(new Date(item.timestamp))}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                downloadProfileBackupJson(email, extras);
                toast.success('Đã tải tệp sao lưu cài đặt hồ sơ (.json)');
              }}
              className="rounded-full font-bold"
            >
              <Download className="size-4 text-primary" />
              Xuất sao lưu (.json)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onResetExtras();
                toast.success('Đã khôi phục thiết lập hồ sơ mặc định.');
              }}
              className="rounded-full font-semibold text-muted-foreground"
            >
              <RotateCcw className="size-4" />
              Khôi phục mặc định
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
