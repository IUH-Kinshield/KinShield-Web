'use client';

import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GOLDEN_SAFETY_RULES } from '@/features/profile/profile-extras-logic';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

const SCAM_PLAYBOOKS = [
  {
    id: 'police',
    tag: 'Giả danh Công an / VNeID',
    headline: 'Gọi video mặc sắc phục, dọa phong tỏa tài khoản',
    signs: [
      'Yêu cầu chuyển tiền vào “tài khoản tạm giữ để chứng minh trong sạch”.',
      'Gửi link lạ cài ứng dụng VNeID / Dịch vụ công giả (.apk).',
      'Cấm không được nói chuyện với con cái hay người thân.',
    ],
    action: 'Cúp máy ngay — Công an KHÔNG BAO GIỜ làm việc hay thu tiền qua điện thoại.',
    href: '/app/calls',
  },
  {
    id: 'shipper',
    tag: 'Giả danh Shipper giao hàng',
    headline: 'Gọi báo có đơn hàng 0đ hoặc hàng gửi về quê, xin chuyển khoản trước',
    signs: [
      'Giục chuyển khoản gấp vào số tài khoản cá nhân lạ rồi gửi link “hủy hội viên”.',
      'Báo “đã để hàng trước cửa” khi ở nhà không ai đặt.',
    ],
    action: 'Kiểm tra lại với người thân trong nhà và soi số tài khoản qua X-Ray trước khi gửi.',
    href: '/app/xray',
  },
  {
    id: 'utility',
    tag: 'Giả hóa đơn Điện / Nước',
    headline: 'Dọa cắt điện trong 2 giờ nếu không quét mã QR thanh toán ngay',
    signs: [
      'Gửi mã QR cá nhân hoặc đường link trang web có tên miền gần giống EVN.',
      'Thúc giục thao tác gấp, không cho thời gian kiểm tra.',
    ],
    action: 'Dán tin nhắn hoặc ảnh QR vào Soi 1 chạm X-Ray để xác minh người nhận thật.',
    href: '/app/xray',
  },
  {
    id: 'deepvoice',
    tag: 'Giả giọng người thân (AI DeepVoice)',
    headline: 'Cuộc gọi chập chờn giọng giống con cháu báo tai nạn cần tiền gấp',
    signs: [
      'Cuộc gọi ngắn, âm thanh rè rồi tắt, sau đó nhắn tin xin chuyển vào STK người lạ.',
      'Né tránh trả lời câu hỏi riêng tư của gia đình.',
    ],
    action: 'Gọi lại bằng số trong Danh bạ khẩn cấp KinShield và hỏi câu mật khẩu gia đình.',
    href: '/app/contacts',
  },
] as const;

export default function AppAcademyPage() {
  const { extras, toggleGoldenRule } = useAppWorkspace();
  const bodySize = extras.preferences.largeTextMode ? 'text-base' : 'text-sm';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <ShieldAlert className="size-3.5" />
          Cẩm nang phòng chống lừa đảo
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          5 Nguyên tắc Vàng &amp; Nhận diện Chiêu trò Mới
        </h1>
        <p className="text-sm text-muted-foreground">
          Đánh dấu những nguyên tắc gia đình đã thống nhất để tăng Điểm an toàn và đồng bộ lên tài
          khoản.
        </p>
      </div>

      {/* 5 Golden Rules Interactive Checklist */}
      <Card className="workspace-card rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            5 Nguyên tắc vàng chống lừa đảo ({extras.acknowledgedRuleIds.length}/
            {GOLDEN_SAFETY_RULES.length})
          </CardTitle>
          <CardDescription>
            Chạm vào từng nguyên tắc sau khi đọc cùng ông bà để đánh dấu đã ghi nhớ.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {GOLDEN_SAFETY_RULES.map((rule) => {
            const checked = extras.acknowledgedRuleIds.includes(rule.id);
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => toggleGoldenRule(rule.id)}
                className={`w-full flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  checked
                    ? 'border-emerald-500/35 bg-emerald-500/10'
                    : 'border-border bg-background/75 hover:border-primary/45'
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border ${
                    checked
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-muted-foreground/40 bg-card text-transparent'
                  }`}
                >
                  <CheckCircle2 className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className={`font-extrabold text-foreground ${bodySize}`}>{rule.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {rule.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* 4 Common Vietnam Scam Playbooks */}
      <section className="space-y-3">
        <h2 className="font-serif text-xl font-extrabold text-foreground">
          4 kịch bản lừa đảo phổ biến tại Việt Nam
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SCAM_PLAYBOOKS.map((item) => (
            <Card key={item.id} className="workspace-card rounded-2xl flex flex-col">
              <CardHeader className="pb-2">
                <span className="inline-flex w-fit rounded-full bg-primary/10 px-3 py-1 text-[11px] font-extrabold text-primary">
                  {item.tag}
                </span>
                <CardTitle className="font-serif text-lg pt-1">{item.headline}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-4 leading-relaxed">
                  {item.signs.map((sign) => (
                    <li key={sign}>{sign}</li>
                  ))}
                </ul>

                <div className="space-y-3">
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-3.5 py-2.5 text-xs font-medium text-amber-950 dark:text-amber-200">
                    <strong className="font-bold">Cách xử lý:</strong> {item.action}
                  </div>
                  <Link
                    href={item.href}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground hover:border-primary/45 transition"
                  >
                    <ScanSearch className="size-3.5 text-primary" />
                    Thực hành phòng vệ ngay
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
