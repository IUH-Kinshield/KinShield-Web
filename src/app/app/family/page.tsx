'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BellRing,
  PhoneCall,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  formatVnd,
  THRESHOLD_OPTIONS_VND,
} from '@/features/profile/profile-extras-logic';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppFamilyPage() {
  const { extras, updatePreferences } = useAppWorkspace();
  const prefs = extras.preferences;

  const handleThreshold = (value: number) => {
    updatePreferences({ coSignThresholdVnd: value });
    toast.success(`Đã đặt ngưỡng hỏi ý người thân: ${formatVnd(value)}`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <Users className="size-3.5" />
          Lớp 3 • Vòng tròn Gia đình &amp; Đồng duyệt
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          Thiết lập Bảo vệ Chung cho Cả Nhà
        </h1>
        <p className="text-sm text-muted-foreground">
          Khi giao dịch vượt ngưỡng an toàn hoặc xuất hiện cuộc gọi nghi ngờ, KinShield nhắc ông bà
          hỏi ý kiến con cháu trước khi bấm chuyển tiền.
        </p>
      </div>

      {/* Co-sign Threshold Selector */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Wallet className="size-5 text-primary" />
            Ngưỡng giao dịch cần người thân đồng duyệt
          </CardTitle>
          <CardDescription>
            Mức hiện tại:{' '}
            <strong className="text-primary">{formatVnd(prefs.coSignThresholdVnd)}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            {THRESHOLD_OPTIONS_VND.map((amount) => {
              const selected = prefs.coSignThresholdVnd === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleThreshold(amount)}
                  className={`rounded-full border px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                    selected
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-card text-foreground hover:border-primary/45'
                  }`}
                >
                  {formatVnd(amount)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                updatePreferences({ coSignAlertEnabled: !prefs.coSignAlertEnabled })
              }
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4 text-left hover:border-primary/45 transition cursor-pointer"
            >
              <div>
                <p className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
                  <BellRing className="size-4 text-primary" />
                  Nhắc hỏi ý con khi chuyển khoản lớn
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Tự động bật cảnh báo đồng duyệt khi vượt ngưỡng trên.
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
                  prefs.coSignAlertEnabled
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {prefs.coSignAlertEnabled ? 'Đang bật' : 'Đã tắt'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => updatePreferences({ blockOtpInCalls: !prefs.blockOtpInCalls })}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4 text-left hover:border-primary/45 transition cursor-pointer"
            >
              <div>
                <p className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-primary" />
                  Chặn nhắc đọc mã OTP khi nghe máy
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Cảnh báo ngay nếu người lạ hỏi mã xác thực ngân hàng.
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
                  prefs.blockOtpInCalls
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {prefs.blockOtpInCalls ? 'Đang bật' : 'Đã tắt'}
              </span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Family Contacts Overview */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <PhoneCall className="size-5 text-primary" />
              Người bảo vệ trong gia đình ({extras.emergencyContacts.length})
            </CardTitle>
            <CardDescription>
              Những người thân được gọi kiểm chứng ngay khi có dấu hiệu bất thường.
            </CardDescription>
          </div>
          <Link
            href="/app/contacts"
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition"
          >
            Thêm / sửa danh bạ
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {extras.emergencyContacts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center space-y-2">
              <p className="text-sm font-bold text-foreground">
                Chưa có người thân nào trong danh sách bảo vệ
              </p>
              <p className="text-xs text-muted-foreground">
                Hãy thêm số điện thoại của con cái hoặc vợ/chồng ở mục Danh bạ &amp; STK tin cậy.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {extras.emergencyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-foreground">
                      {contact.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{contact.relation}</p>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="shrink-0 rounded-full bg-primary/10 px-3 py-1.5 font-mono text-xs font-extrabold text-primary hover:bg-primary hover:text-primary-foreground transition"
                  >
                    {contact.phone}
                  </a>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
