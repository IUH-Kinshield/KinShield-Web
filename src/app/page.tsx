'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Lock,
  PhoneIncoming,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';

type AudienceTab = 'parents' | 'children' | 'momo';
type PreviewStep = 0 | 1 | 2;

const HERO_PREVIEW_STEPS = [
  {
    id: 0 as PreviewStep,
    tab: '01. Nghe',
    status: 'Phát hiện thao túng',
    badge: 'CẢNH BÁO',
    risk: 68,
    quote: '“Vụ án mật, cô tuyệt đối không kể với con cái!”',
    note: 'Cô lập 95% • Gây sợ 92%',
    tone: 'warn' as const,
  },
  {
    id: 1 as PreviewStep,
    tab: '02. Cảnh báo',
    status: 'AI cất tiếng Việt',
    badge: 'LOCKDOWN',
    risk: 96,
    quote: '“Cô chú dừng lại! Công an không bao giờ bắt chuyển tiền xác minh.”',
    note: 'Đóng băng 3 phút • Báo Máy Con',
    tone: 'danger' as const,
  },
  {
    id: 2 as PreviewStep,
    tab: '03. Chặn',
    status: 'Bảo vệ thành công',
    badge: 'ĐÃ CỨU 50TR',
    risk: 0,
    quote: 'Con trai đã bấm chặn lệnh 50.000.000₫ sau 18 giây.',
    note: 'Tiền an toàn trong ví MoMo',
    tone: 'safe' as const,
  },
];

const AUDIENCE_DATA: Record<
  AudienceTab,
  {
    title: string;
    desc: string;
    stat: string;
    statLabel: string;
  }
> = {
  parents: {
    title: 'Chữ lớn. Giọng nói ấm áp như người nhà.',
    desc: 'Không thuật ngữ phức tạp — AI nói thẳng bằng tiếng Việt rõ ràng để cha mẹ dừng tay kịp lúc.',
    stat: '1 chạm',
    statLabel: 'Soi tin nhắn, QR hoặc bật nghe cùng',
  },
  children: {
    title: 'An tâm đi xa. Trọn vẹn riêng tư.',
    desc: 'Không nghe lén hội thoại riêng tư — chỉ gửi thẻ đồng duyệt khi AI phát hiện nguy cơ mất tiền.',
    stat: '< 40ms',
    statLabel: 'Báo động tức thì tới máy con',
  },
  momo: {
    title: 'Từ ví thanh toán thành lá chắn gia đình.',
    desc: 'Lọc 85% giao dịch sạch ở Tầng 1 gần như 0₫, sẵn sàng mở rộng cho hàng chục triệu hộ gia đình.',
    stat: '3 lớp',
    statLabel: 'X-Ray • Voice • Family Co-Sign',
  },
};

export default function FamilyLandingPage() {
  const [audience, setAudience] = useState<AudienceTab>('parents');
  const [previewStep, setPreviewStep] = useState<PreviewStep>(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setPreviewStep((prev) => (((prev + 1) % 3) as PreviewStep));
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const currentTab = AUDIENCE_DATA[audience];
  const currentPreview = HERO_PREVIEW_STEPS[previewStep];

  return (
    <div className="min-h-screen viet-craft-bg text-foreground">
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 py-14 sm:py-20 space-y-24 pb-24">
        {/* ==================== AIRY EDITORIAL HERO ==================== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-primary">
              <span className="w-6 h-px bg-primary" />
              KinShield • MoMo TechDay 2026
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] text-foreground">
              Giữ bình yên cho <span className="text-primary">cha mẹ</span> trong{' '}
              <span className="text-primary">30 giây chí mạng.</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              AI bắt bài thao túng, cất tiếng cảnh báo tiếng Việt và mời con cái đồng duyệt trước
              khi tiền rời ví.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/lab"
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
              >
                <FlaskConical className="w-4 h-4" />
                Mở Phòng Lab
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#layers"
                className="text-sm font-bold text-muted-foreground hover:text-primary transition px-2 py-2"
              >
                Xem 3 lớp bảo vệ
              </a>
            </div>
          </div>

          {/* Right Minimal Phone Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-sm space-y-3.5">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-card/90 border border-border">
                {HERO_PREVIEW_STEPS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setPreviewStep(st.id)}
                    className={`py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      previewStep === st.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {st.tab}
                  </button>
                ))}
              </div>

              <div className="phone-bezel rounded-[2.5rem] p-4">
                <div className="flex items-center justify-between px-2 pb-3 text-[11px] font-mono text-muted-foreground">
                  <span>21:30</span>
                  <div className="w-16 h-3.5 rounded-full bg-foreground" />
                  <span>5G</span>
                </div>

                <div
                  key={currentPreview.id}
                  className="rounded-3xl bg-background border border-border p-5 space-y-5 min-h-[280px] flex flex-col justify-between anim-fade-up"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          currentPreview.tone === 'danger'
                            ? 'bg-destructive text-destructive-foreground'
                            : currentPreview.tone === 'safe'
                              ? 'bg-success-foreground text-primary-foreground'
                              : 'bg-warning text-warning-foreground'
                        }`}
                      >
                        {currentPreview.tone === 'danger' ? (
                          <ShieldAlert className="w-4 h-4" />
                        ) : currentPreview.tone === 'safe' ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : (
                          <PhoneIncoming className="w-4 h-4" />
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-foreground">
                        {currentPreview.status}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                        currentPreview.tone === 'danger'
                          ? 'bg-destructive text-destructive-foreground'
                          : currentPreview.tone === 'safe'
                            ? 'bg-success text-success-foreground'
                            : 'bg-warning text-warning-foreground'
                      }`}
                    >
                      {currentPreview.badge}
                    </span>
                  </div>

                  <div
                    className={`rounded-2xl p-4 space-y-2 ${
                      currentPreview.tone === 'danger'
                        ? 'bg-destructive text-destructive-foreground'
                        : currentPreview.tone === 'safe'
                          ? 'bg-success text-foreground'
                          : 'bg-card text-foreground border border-border'
                    }`}
                  >
                    <p className="text-sm font-semibold leading-relaxed">{currentPreview.quote}</p>
                    <div className="flex items-center justify-between text-[11px] font-semibold opacity-80 pt-1">
                      <span className="inline-flex items-center gap-1">
                        {currentPreview.tone === 'danger' ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : currentPreview.tone === 'safe' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <BellRing className="w-3.5 h-3.5" />
                        )}
                        {currentPreview.note}
                      </span>
                      {currentPreview.risk > 0 && (
                        <span className="font-mono">{currentPreview.risk}%</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1 text-success-foreground">
                      <Lock className="w-3.5 h-3.5" /> Không lưu ghi âm
                    </span>
                    <Link href="/lab" className="text-primary font-bold hover:underline">
                      Chạy thử →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 3 LAYERS (QUIET BENTO) ==================== */}
        <section id="layers" className="space-y-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Ba lớp chắn trước khi mất tiền.
            </h2>
            <span className="hidden sm:inline text-xs font-mono text-muted-foreground">
              X-RAY • VOICE • CO-SIGN
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-3xl bg-primary text-primary-foreground p-8 flex flex-col justify-between gap-10 shadow-xl shadow-primary/15">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest uppercase text-primary-foreground">
                  Lớp 03 • Đột phá
                </span>
                <HeartHandshake className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl sm:text-3xl font-bold font-serif">
                  Hạ nhiệt 3 phút &amp; Con đồng duyệt
                </h3>
                <p className="text-sm text-primary-foreground/90 leading-relaxed max-w-md">
                  Tạm đóng băng giao dịch lớn tới STK lạ và báo ngay sang điện thoại con để bấm chặn
                  từ xa.
                </p>
              </div>
              <Link
                href="/lab"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-foreground hover:underline"
              >
                Thử trong Phòng Lab <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="craft-card rounded-3xl p-7 flex flex-col justify-between gap-8">
                <div className="w-10 h-10 rounded-xl bg-accent text-primary flex items-center justify-center">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-primary">LỚP 02 • LIVE</div>
                  <h3 className="font-extrabold text-lg">Giọng nói can thiệp</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Bắt bài thao túng tâm lý ngay trong cuộc gọi và cất tiếng Việt ngăn đọc OTP.
                  </p>
                </div>
              </div>

              <Link
                href="/lab?mode=xray"
                className="craft-card rounded-3xl p-7 flex flex-col justify-between gap-8 hover:border-primary transition"
              >
                <div className="w-10 h-10 rounded-xl bg-warning text-warning-foreground flex items-center justify-center">
                  <ScanSearch className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-warning-foreground">LỚP 01 • LIVE</div>
                  <h3 className="font-extrabold text-lg">Soi 1 chạm X-Ray →</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Quét ảnh chat Zalo, bill giả, VietQR và link mới tạo chưa có trong blacklist.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== QUIET AUDIENCE TABS ==================== */}
        <section id="for-who" className="craft-card rounded-[2rem] p-8 sm:p-12 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-bold tracking-widest uppercase text-primary">
              Thiết kế vì con người
            </div>
            <div className="inline-flex rounded-2xl bg-background border border-border p-1 gap-1 text-xs font-bold">
              {(
                [
                  { id: 'parents', label: 'Cha Mẹ' },
                  { id: 'children', label: 'Con Cái' },
                  { id: 'momo', label: 'MoMo' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setAudience(t.id)}
                  className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                    audience === t.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div
            key={audience}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end anim-fade-up"
          >
            <div className="md:col-span-8 space-y-3">
              <h2 className="text-2xl sm:text-4xl font-bold text-foreground leading-tight">
                {currentTab.title}
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed max-w-xl">{currentTab.desc}</p>
            </div>
            <div className="md:col-span-4 md:text-right border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-8">
              <div className="text-4xl font-extrabold font-mono text-primary">
                {currentTab.stat}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{currentTab.statLabel}</div>
            </div>
          </div>
        </section>

        {/* ==================== MINIMAL CLOSING CTA ==================== */}
        <section className="text-center space-y-6 py-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Trải nghiệm trực tiếp giữa Máy Mẹ &amp; Máy Con.
          </h2>
          <Link
            href="/lab"
            className="btn-shimmer inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-sm shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
          >
            Mở Phòng Lab KinShield
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>

      <footer className="border-t border-border/80 py-6 text-center text-xs text-muted-foreground">
        KinShield • MoMo TechDay 2026
      </footer>
    </div>
  );
}
