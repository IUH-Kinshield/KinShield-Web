'use client';

import Image from 'next/image';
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
import { FamilyStorybook } from '@/components/story/FamilyStorybook';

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
    image: string;
    alt: string;
  }
> = {
  parents: {
    title: 'Chữ lớn. Giọng nói ấm áp như người nhà.',
    desc: 'Không thuật ngữ phức tạp — AI nói thẳng bằng tiếng Việt rõ ràng để cha mẹ dừng tay kịp lúc.',
    stat: '1 chạm',
    statLabel: 'Soi tin nhắn, QR hoặc bật nghe cùng',
    image: '/illustrations/audience-parents.jpg',
    alt: 'Đôi vợ chồng lớn tuổi Việt Nam mỉm cười xem điện thoại chữ lớn bên cửa sổ nắng ấm',
  },
  children: {
    title: 'An tâm đi xa. Trọn vẹn riêng tư.',
    desc: 'Không nghe lén hội thoại riêng tư — chỉ gửi thẻ đồng duyệt khi AI phát hiện nguy cơ mất tiền.',
    stat: '< 40ms',
    statLabel: 'Báo động tức thì tới máy con',
    image: '/illustrations/audience-children.jpg',
    alt: 'Người con đi làm xa an tâm nhìn điện thoại kết nối riêng tư tới ngôi nhà cha mẹ',
  },
  momo: {
    title: 'Từ ví thanh toán thành lá chắn gia đình.',
    desc: 'Lọc 85% giao dịch sạch ở Tầng 1 gần như 0₫, sẵn sàng mở rộng cho hàng chục triệu hộ gia đình.',
    stat: '3 lớp',
    statLabel: 'X-Ray • Voice • Family Co-Sign',
    image: '/illustrations/audience-momo.jpg',
    alt: 'Khu phố những ngôi nhà Việt Nam ấm áp kết nối quanh lá chắn trái tim hồng MoMo',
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

            <div className="pt-2 max-w-lg">
              <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-lg shadow-black/[0.04] group">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src="/illustrations/hero-family.jpg"
                    alt="Mẹ và con gái Việt Nam bình yên kết nối qua lá chắn trái tim KinShield"
                    fill
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover anim-ken-burns"
                    priority
                  />
                </div>
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/90 backdrop-blur-md border border-border text-[11px] font-bold text-foreground shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-primary anim-soft-pulse" />
                  Mẹ &amp; Con kết nối bình yên
                </div>
              </div>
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

        {/* ==================== ANIMATED FAMILY STORYBOOK ==================== */}
        <FamilyStorybook />

        {/* ==================== 3 LAYERS (ILLUSTRATED BENTO) ==================== */}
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
            <div className="group lg:col-span-6 rounded-3xl bg-zinc-900 dark:bg-card text-zinc-50 border border-zinc-800 dark:border-border p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xl shadow-black/10">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-primary">
                  <span className="w-2 h-2 rounded-full bg-primary anim-soft-pulse" />
                  Lớp 03 • Đột phá
                </span>
                <HeartHandshake className="w-5 h-5 text-primary" />
              </div>
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
                <Image
                  src="/illustrations/layer-cosign.jpg"
                  alt="Hai bàn tay cha mẹ và con cái kết nối đồng duyệt 180 giây"
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="space-y-2.5">
                <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white">
                  Hạ nhiệt 3 phút &amp; Con đồng duyệt
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed max-w-md">
                  Tạm đóng băng giao dịch lớn tới STK lạ và báo ngay sang điện thoại con để bấm chặn
                  từ xa.
                </p>
              </div>
              <Link
                href="/lab"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              >
                Thử trong Phòng Lab <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="group craft-card rounded-3xl p-5 flex flex-col justify-between gap-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-background">
                  <Image
                    src="/illustrations/layer-voice.jpg"
                    alt="Ông bố Việt Nam mở loa ngoài nghe giọng cảnh báo tiếng Việt ấm áp"
                    fill
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2 px-1">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary">
                    <Volume2 className="w-3.5 h-3.5" />
                    LỚP 02 • LIVE
                  </div>
                  <h3 className="font-extrabold text-lg">Giọng nói can thiệp</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Bắt bài thao túng tâm lý ngay trong cuộc gọi và cất tiếng Việt ngăn đọc OTP.
                  </p>
                </div>
              </div>

              <Link
                href="/lab?mode=xray"
                className="group craft-card rounded-3xl p-5 flex flex-col justify-between gap-5 hover:border-primary transition"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-background">
                  <Image
                    src="/illustrations/layer-xray.jpg"
                    alt="Mẹ Việt Nam soi bill giả và mã QR bằng kính lúp hồng KinShield"
                    fill
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2 px-1">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-warning-foreground">
                    <ScanSearch className="w-3.5 h-3.5" />
                    LỚP 01 • LIVE
                  </div>
                  <h3 className="font-extrabold text-lg">Soi 1 chạm X-Ray →</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Quét ảnh chat Zalo, bill giả, VietQR và link mới tạo chưa có trong blacklist.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== 4 REAL SCENARIOS ILLUSTRATED STRIP ==================== */}
        <section id="scenarios" className="space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold tracking-widest uppercase text-primary">
                4 kịch bản phổ biến tại Việt Nam
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Mỗi chiêu lừa có đúng một lá chắn đón sẵn.
              </h2>
            </div>
            <Link href="/lab" className="text-xs font-bold text-primary hover:underline">
              Thử cả 4 kịch bản trong Lab →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(
              [
                {
                  id: 'bill',
                  tag: 'S1 • LỚP 1',
                  title: 'Bill giả & Quishing QR',
                  desc: 'Soi vùng sửa số tiền ELA và bóc STK thật từ VietQR trong 1–2 giây.',
                  image: '/illustrations/scenario-bill.jpg',
                  alt: 'Cô bán hàng Việt Nam dùng lá chắn hồng soi bill chuyển khoản giả và mã QR',
                },
                {
                  id: 'deepvoice',
                  tag: 'S2 • LỚP 2 + 3',
                  title: 'DeepVoice giả tai nạn',
                  desc: 'Phát hiện hối chuyển gấp vào STK lạ và gọi thẳng máy thật của con.',
                  image: '/illustrations/scenario-deepvoice.jpg',
                  alt: 'Ông bố Việt Nam gọi video xác minh trực tiếp với con gái thật, đẩy lùi giọng robot giả',
                },
                {
                  id: 'shipper',
                  tag: 'S3 • LỚP 1 + 2',
                  title: 'Shipper hủy gói OTP',
                  desc: 'Chặn link giả đòi mật khẩu/OTP và nhắc cha mẹ tuyệt đối không đọc mã.',
                  image: '/illustrations/scenario-shipper.jpg',
                  alt: 'Mẹ Việt Nam bên kiện hàng bảo vệ 6 số OTP trong khóa khiên hồng',
                },
                {
                  id: 'police',
                  tag: 'S4 • CẢ 3 LỚP',
                  title: 'Giả Công an / VNeID .apk',
                  desc: 'Chặn tệp .apk, cắt cơn cô lập bằng giọng Việt và đóng băng 180 giây.',
                  image: '/illustrations/scenario-police.jpg',
                  alt: 'Ông bà Việt Nam bình tĩnh bên tách trà khi khiên hồng chặn cuộc gọi và ứng dụng giả',
                },
              ] as const
            ).map((sc) => (
              <div
                key={sc.id}
                className="group craft-card rounded-3xl p-4 flex flex-col justify-between gap-4 transition hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-background">
                  <Image
                    src={sc.image}
                    alt={sc.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 240px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-1.5 px-1 pb-1">
                  <div className="text-[11px] font-mono font-bold text-primary">{sc.tag}</div>
                  <h3 className="font-extrabold text-base text-foreground">{sc.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{sc.desc}</p>
                </div>
              </div>
            ))}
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
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center anim-fade-up"
          >
            <div className="md:col-span-6 space-y-3">
              <h2 className="text-2xl sm:text-4xl font-bold text-foreground leading-tight">
                {currentTab.title}
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed max-w-xl">{currentTab.desc}</p>
              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-3xl font-extrabold font-mono text-primary">
                  {currentTab.stat}
                </span>
                <span className="text-xs text-muted-foreground">{currentTab.statLabel}</span>
              </div>
            </div>
            <div className="md:col-span-6">
              <div className="relative aspect-[4/3] w-full max-w-md ml-auto overflow-hidden rounded-[1.5rem] border border-border bg-background shadow-sm">
                <Image
                  src={currentTab.image}
                  alt={currentTab.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 448px"
                  className="object-cover anim-ken-burns"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ==================== FAMILY REUNION CLOSING CTA ==================== */}
        <section className="craft-card rounded-[2rem] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] border border-border bg-background">
            <Image
              src="/illustrations/closing-reunion.jpg"
              alt="Gia đình Việt Nam nhiều thế hệ quây quần ấm áp bên mâm trà và hoa quả dưới lá chắn trái tim hồng"
              fill
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover anim-ken-burns"
            />
          </div>
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-primary">
              Bình yên cho mọi mái ấm Việt
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
              Trải nghiệm trực tiếp giữa Máy Mẹ &amp; Máy Con.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Thử chạy cả 4 kịch bản lừa đảo thật trong Phòng Lab để nghe giọng cảnh báo tiếng Việt
              và xem thẻ đồng duyệt 180 giây hoạt động ngay tức thì.
            </p>
            <div className="pt-1">
              <Link
                href="/lab"
                className="btn-shimmer inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-sm shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
              >
                Mở Phòng Lab KinShield
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 py-6 text-center text-xs text-muted-foreground">
        KinShield • MoMo TechDay 2026
      </footer>
    </div>
  );
}
