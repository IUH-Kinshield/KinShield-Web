'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FlaskConical,
  Heart,
  HeartHandshake,
  Lock,
  LogIn,
  MoonStar,
  PhoneIncoming,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  UserPlus,
  Volume2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { FamilyStorybook } from '@/components/story/FamilyStorybook';

type AudienceKey = 'parents' | 'children' | 'momo';
type PreviewStep = 0 | 1 | 2;

const HERO_PREVIEW_STEPS = [
  {
    id: 0 as PreviewStep,
    tab: '1. Nghe cùng',
    status: 'Phát hiện dấu hiệu lạ',
    badge: 'CHÚ Ý',
    risk: 68,
    quote: '“Vụ án mật, cô tuyệt đối không kể với con cái!”',
    note: 'Nhận diện chiêu cô lập • Sẵn sàng nhắc',
    tone: 'warn' as const,
  },
  {
    id: 1 as PreviewStep,
    tab: '2. Nhắc tiếng Việt',
    status: 'Giọng ấm áp cất lên',
    badge: 'ĐANG BẢO VỆ',
    risk: 96,
    quote: '“Cô chú dừng lại nhé! Công an không bao giờ bắt chuyển tiền xác minh.”',
    note: 'Tạm giữ 3 phút • Nhắn ngay máy con',
    tone: 'danger' as const,
  },
  {
    id: 2 as PreviewStep,
    tab: '3. Cả nhà an tâm',
    status: 'Đã giữ trọn khoản tiền',
    badge: 'AN TOÀN 50TR',
    risk: 0,
    quote: 'Con trai đã bấm giữ lại lệnh 50.000.000₫ sau 18 giây.',
    note: 'Tiền nguyên vẹn trong ví MoMo',
    tone: 'safe' as const,
  },
];

const DAILY_MOMENTS = [
  {
    id: 'morning',
    time: '07:30 • Buổi sáng',
    title: 'Uống trà sáng, đọc tin nhắn thật thảnh thơi',
    desc: 'Ông bà yên tâm mở điện thoại mỗi sáng, link lạ hay tin nhắn giả đều có lá chắn hồng soi hộ.',
    surface: 'bg-story-butter',
    pill: 'Trà sáng bình yên',
    image: '/illustrations/daily-morning-tea.jpg',
    alt: 'Ông bà Việt Nam uống trà sen buổi sáng trên ban công đầy nắng, xem điện thoại an tâm bên lá chắn trái tim hồng',
    icon: Sunrise,
  },
  {
    id: 'noon',
    time: '12:10 • Giữa trưa',
    title: 'Đi chợ quét mã QR, chuẩn từng đồng',
    desc: 'Đi chợ hay nhận bill chuyển khoản, chỉ 1 chạm X-Ray là biết ngay mã QR thật hay ảnh đã bị chỉnh sửa.',
    surface: 'bg-story-blush',
    pill: 'Quét mã an tâm',
    image: '/illustrations/daily-market-qr.jpg',
    alt: 'Mẹ Việt Nam đi chợ trái cây tươi cười quét mã thanh toán an toàn dưới ánh sáng bảo vệ dịu hồng',
    icon: Sun,
  },
  {
    id: 'afternoon',
    time: '16:00 • Buổi chiều',
    title: 'Chỉ một nút bấm to, ông bà dùng là quen ngay',
    desc: 'Chữ lớn, ít bước, tiếng Việt gần gũi — cháu chỉ cần hướng dẫn bà một lần bên ghế sofa.',
    surface: 'bg-story-sage',
    pill: 'Ba thế hệ cùng vui',
    image: '/illustrations/daily-family-call.jpg',
    alt: 'Cháu nhỏ ngồi bên bà trên ghế sofa nắng ấm, vui vẻ chỉ bà nút lá chắn hồng thật to trên điện thoại',
    icon: Sunset,
  },
  {
    id: 'evening',
    time: '21:30 • Buổi tối',
    title: 'Con đi làm xa vẫn thấy lòng nhẹ nhõm',
    desc: 'Cuối ngày cả nhà gọi video thăm hỏi nhau — tiền bạc và sự riêng tư của ba mẹ luôn được nâng niu.',
    surface: 'bg-story-sky',
    pill: 'Đêm ngon giấc',
    image: '/illustrations/daily-night-peace.jpg',
    alt: 'Ba mẹ Việt Nam ngồi hiên nhà đèn vàng gọi video vui vẻ cùng các con dưới bầu trời sao và lá chắn trái tim hồng',
    icon: MoonStar,
  },
] as const;

const SCENARIOS = [
  {
    id: 'bill',
    tag: 'Tình huống 1 • Lớp Soi X-Ray',
    title: 'Bill chuyển khoản giả & mã QR đánh tráo',
    desc: 'Phát hiện vùng sửa số tiền bằng phân tích ảnh và bóc đúng số tài khoản thật từ VietQR chỉ trong 1–2 giây.',
    surface: 'bg-story-blush',
    tilt: 'hover:-rotate-1',
    image: '/illustrations/scenario-bill.jpg',
    alt: 'Cô bán hàng Việt Nam dùng lá chắn hồng soi bill chuyển khoản giả và mã QR',
    href: '/lab?mode=xray',
  },
  {
    id: 'deepvoice',
    tag: 'Tình huống 2 • Giọng Việt + Đồng duyệt',
    title: 'Giả giọng con gọi báo tai nạn gấp',
    desc: 'Nhận ra kịch bản hối chuyển tiền ngay vào tài khoản lạ và nhắc ba mẹ gọi thẳng video cho con thật.',
    surface: 'bg-story-sky',
    tilt: 'hover:rotate-1',
    image: '/illustrations/scenario-deepvoice.jpg',
    alt: 'Ông bố Việt Nam gọi video xác minh trực tiếp với con gái thật, đẩy lùi giọng robot giả',
    href: '/lab',
  },
  {
    id: 'shipper',
    tag: 'Tình huống 3 • Chặn link & OTP',
    title: 'Shipper gọi hủy gói cước, đòi đọc mã OTP',
    desc: 'Chặn đường link mạo danh ngân hàng và cất tiếng nhắc mẹ tuyệt đối không đọc 6 số OTP cho bất kỳ ai.',
    surface: 'bg-story-butter',
    tilt: 'hover:-rotate-1',
    image: '/illustrations/scenario-shipper.jpg',
    alt: 'Mẹ Việt Nam bên kiện hàng bảo vệ 6 số OTP trong khóa khiên hồng',
    href: '/lab',
  },
  {
    id: 'police',
    tag: 'Tình huống 4 • Cả 3 lớp bảo vệ',
    title: 'Giả Công an, gửi tệp VNeID .apk giả',
    desc: 'Chặn cài tệp .apk độc hại, cắt đứt lời đe dọa bằng giọng nói ấm áp và đóng băng lệnh chuyển 180 giây.',
    surface: 'bg-story-sage',
    tilt: 'hover:rotate-1',
    image: '/illustrations/scenario-police.jpg',
    alt: 'Ông bà Việt Nam bình tĩnh bên tách trà khi khiên hồng chặn cuộc gọi và ứng dụng giả',
    href: '/lab',
  },
] as const;

const AUDIENCE_CARDS: Array<{
  id: AudienceKey;
  who: string;
  title: string;
  desc: string;
  stat: string;
  statLabel: string;
  surface: string;
  image: string;
  alt: string;
}> = [
  {
    id: 'parents',
    who: 'Cho Ba Mẹ & Ông Bà',
    title: 'Chữ thật to. Giọng nói dịu dàng như người nhà.',
    desc: 'Không thuật ngữ khó hiểu — chỉ một chạm là soi được tin nhắn lạ và nghe lời khuyên tiếng Việt rõ ràng.',
    stat: '1 chạm',
    statLabel: 'Dễ dùng ngay từ lần đầu tiên',
    surface: 'bg-story-butter',
    image: '/illustrations/audience-parents.jpg',
    alt: 'Đôi vợ chồng lớn tuổi Việt Nam mỉm cười xem điện thoại chữ lớn bên cửa sổ nắng ấm',
  },
  {
    id: 'children',
    who: 'Cho Con Cái Đi Xa',
    title: 'An tâm làm việc. Trọn vẹn sự riêng tư.',
    desc: 'Không nghe lén hay đọc trộm cuộc gọi của ba mẹ — chỉ gửi thẻ đồng duyệt khi thực sự có nguy cơ mất tiền.',
    stat: '< 40ms',
    statLabel: 'Báo động tức thì tới điện thoại con',
    surface: 'bg-story-sage',
    image: '/illustrations/audience-children.jpg',
    alt: 'Người con đi làm xa an tâm nhìn điện thoại kết nối riêng tư tới ngôi nhà cha mẹ',
  },
  {
    id: 'momo',
    who: 'Cho Cộng Đồng MoMo',
    title: 'Từ ví thanh toán thành mái nhà bình yên.',
    desc: 'Tầng lọc thông minh xử lý 85% giao dịch sạch gần như 0₫, sẵn sàng bảo vệ hàng chục triệu gia đình Việt.',
    stat: '3 lớp',
    statLabel: 'X-Ray • Giọng nói • Đồng duyệt 180s',
    surface: 'bg-story-blush',
    image: '/illustrations/audience-momo.jpg',
    alt: 'Khu phố những ngôi nhà Việt Nam ấm áp kết nối quanh lá chắn trái tim hồng MoMo',
  },
];

function WaveDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none text-border/55 select-none ${
        flip ? 'rotate-180' : ''
      }`}
    >
      <svg viewBox="0 0 1200 44" fill="none" className="w-full h-7 sm:h-9">
        <path
          d="M0 24C180 4 360 44 600 22C840 0 1020 40 1200 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="6 10"
        />
      </svg>
    </div>
  );
}

export default function FamilyLandingPage() {
  const [selectedMoment, setSelectedMoment] = useState<string>('morning');
  const [selectedAudience, setSelectedAudience] = useState<AudienceKey>('parents');
  const [previewStep, setPreviewStep] = useState<PreviewStep>(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setPreviewStep((prev) => (((prev + 1) % 3) as PreviewStep));
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const currentPreview = HERO_PREVIEW_STEPS[previewStep];

  return (
    <div className="min-h-screen viet-craft-bg text-foreground">
      <Navbar />

      <main className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-14 pb-24 space-y-20 sm:space-y-24">
        {/* ==================== 1. COZY STORYBOOK HERO ==================== */}
        <section className="rounded-[2.75rem] bg-story-blush/85 border border-border p-6 sm:p-10 lg:p-12 shadow-xl shadow-primary/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Emotional Greeting + Auth & Lab CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-primary/20 px-4 py-1.5 text-xs font-extrabold text-primary shadow-xs">
                <Heart className="w-3.5 h-3.5 fill-primary text-primary anim-heartbeat" />
                Khiên Gia Đình • MoMo TechDay 2026
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.12] text-foreground">
                Giữ bình yên cho <span className="text-primary">ba mẹ</span>, trọn vẹn từng ngày bên
                nhau.
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Người bạn đồng hành dịu dàng trên điện thoại: soi tin nhắn giả trong 1 chạm, cất
                tiếng Việt ấm áp khi có cuộc gọi lừa đảo, và hỏi ý con trước khoản chuyển lớn.
              </p>

              {/* Prominent Register + Login + Lab Pill CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/auth/register"
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-sm shadow-lg shadow-primary/25 transition hover:-translate-y-0.5"
                >
                  <UserPlus className="w-4 h-4" />
                  Đăng ký bảo vệ cả nhà
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-card hover:bg-secondary border border-border text-foreground font-bold text-sm shadow-xs transition hover:-translate-y-0.5"
                >
                  <LogIn className="w-4 h-4 text-primary" />
                  Đăng nhập
                </Link>
                <Link
                  href="/lab"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-extrabold text-primary hover:underline"
                >
                  <FlaskConical className="w-4 h-4" />
                  Thử Phòng Lab
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Warm Trust Pills (FamilyAlbum Style) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-bold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 border border-border px-3.5 py-1.5">
                  <Lock className="w-3.5 h-3.5 text-success-foreground" />
                  Không lưu ghi âm riêng tư
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 border border-border px-3.5 py-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  Chữ lớn, dễ dùng cho ông bà
                </span>
              </div>
            </div>

            {/* Right: Illustrated Hero Storybook Frame + Live 3-Step Mini Preview */}
            <div className="lg:col-span-6 space-y-4">
              <div className="storybook-card rounded-[2.25rem] p-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] bg-background">
                  <Image
                    src="/illustrations/hero-family.jpg"
                    alt="Mẹ và con gái Việt Nam bình yên kết nối qua lá chắn trái tim KinShield"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover anim-ken-burns"
                    priority
                  />
                  <div className="absolute top-3 left-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/95 backdrop-blur-md border border-border text-xs font-extrabold text-foreground shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-primary anim-soft-pulse" />
                    Mẹ &amp; Con luôn kết nối
                  </div>
                  <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-extrabold shadow-md anim-float">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    An tâm mỗi ngày
                  </div>
                </div>
              </div>

              {/* Cozy Interactive Live Guardian Strip */}
              <div className="storybook-card rounded-[1.75rem] p-4 space-y-3">
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-secondary border border-border">
                  {HERO_PREVIEW_STEPS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setPreviewStep(st.id)}
                      className={`py-1.5 px-2 rounded-full text-[11px] sm:text-xs font-extrabold transition cursor-pointer ${
                        previewStep === st.id
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {st.tab}
                    </button>
                  ))}
                </div>

                <div
                  key={currentPreview.id}
                  className={`rounded-2xl p-3.5 flex items-start gap-3 anim-fade-up ${
                    currentPreview.tone === 'danger'
                      ? 'bg-story-blush border border-primary/25'
                      : currentPreview.tone === 'safe'
                        ? 'bg-story-sage border border-success-foreground/20'
                        : 'bg-story-butter border border-warning-foreground/20'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${
                      currentPreview.tone === 'danger'
                        ? 'bg-primary text-primary-foreground'
                        : currentPreview.tone === 'safe'
                          ? 'bg-success-foreground text-primary-foreground'
                          : 'bg-warning-foreground text-primary-foreground'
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
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-foreground">
                        {currentPreview.status}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-card text-[10px] font-extrabold text-primary border border-border">
                        {currentPreview.badge}
                        {currentPreview.risk > 0 ? ` • ${currentPreview.risk}%` : ''}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed">
                      {currentPreview.quote}
                    </p>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        {currentPreview.tone === 'danger' ? (
                          <Volume2 className="w-3.5 h-3.5 text-primary" />
                        ) : currentPreview.tone === 'safe' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-success-foreground" />
                        ) : (
                          <BellRing className="w-3.5 h-3.5 text-warning-foreground" />
                        )}
                        {currentPreview.note}
                      </span>
                      <Link href="/lab" className="text-primary font-extrabold hover:underline">
                        Chạy thử →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 2. HEADSPACE DAILY MOMENTS STRIP (4 NEW ILLUSTRATIONS) ==================== */}
        <section id="daily-life" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-story-butter border border-warning-foreground/15 px-4 py-1 text-xs font-extrabold text-warning-foreground">
              <Sun className="w-3.5 h-3.5" />
              Nhịp sống gia đình từ sáng đến tối
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
              Nhẹ nhàng hiện diện trong từng khoảnh khắc quen thuộc.
            </h2>
            <p className="text-base text-muted-foreground">
              Không làm phiền cuộc sống thường ngày — KinShield chỉ dịu dàng bảo vệ mỗi khi gia đình
              cần nhất.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DAILY_MOMENTS.map((moment) => {
              const Icon = moment.icon;
              const isSelected = selectedMoment === moment.id;
              return (
                <button
                  key={moment.id}
                  type="button"
                  onClick={() => setSelectedMoment(moment.id)}
                  className={`group text-left rounded-[2rem] border p-4 flex flex-col justify-between gap-4 transition duration-300 cursor-pointer ${
                    moment.surface
                  } ${
                    isSelected
                      ? 'border-primary/55 shadow-lg shadow-primary/10 -translate-y-1'
                      : 'border-border hover:-translate-y-1 hover:border-primary/35'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-card border border-border/80 shadow-xs">
                      <Image
                        src={moment.image}
                        alt={moment.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 270px"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-card/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-extrabold text-foreground shadow-xs">
                        <Icon className="w-3 h-3 text-primary" />
                        {moment.time}
                      </span>
                    </div>

                    <div className="space-y-1.5 px-1">
                      <h3 className="font-extrabold text-base sm:text-lg text-foreground leading-snug">
                        {moment.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {moment.desc}
                      </p>
                    </div>
                  </div>

                  <div className="px-1 pt-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-[11px] font-extrabold text-primary border border-border">
                      <Heart className="w-3 h-3 fill-primary/20 text-primary" />
                      {moment.pill}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <WaveDivider />

        {/* ==================== 3. ANIMATED 4-CHAPTER FAMILY STORYBOOK ==================== */}
        <FamilyStorybook />

        <WaveDivider flip />

        {/* ==================== 4. THREE GENTLE LAYERS (FAMILYALBUM BIG CARDS) ==================== */}
        <section id="layers" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-story-sage border border-success-foreground/15 px-4 py-1 text-xs font-extrabold text-success-foreground">
              <ShieldCheck className="w-3.5 h-3.5" />
              Đơn giản cho ông bà • Vững vàng cho cả nhà
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              Ba vòng tay bảo vệ trước khi tiền rời ví.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Layer 1 */}
            <Link
              href="/lab?mode=xray"
              className="group rounded-[2.25rem] bg-story-butter border border-border p-5 flex flex-col justify-between gap-5 transition hover:-translate-y-1 hover:border-primary/45 shadow-sm"
            >
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.6rem] bg-card border border-border">
                  <Image
                    src="/illustrations/layer-xray.jpg"
                    alt="Mẹ Việt Nam soi bill giả và mã QR bằng kính lúp hồng KinShield"
                    fill
                    sizes="(max-width: 1024px) 100vw, 350px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1 text-[11px] font-extrabold text-warning-foreground shadow-xs">
                    <ScanSearch className="w-3.5 h-3.5" />
                    Vòng 1 • Soi X-Ray
                  </span>
                </div>
                <div className="space-y-2 px-1">
                  <h3 className="text-xl font-extrabold text-foreground">
                    Chia sẻ 1 chạm là biết thật giả
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Soi ảnh chụp Zalo, biên lai chuyển khoản, mã VietQR và link lạ ngay trên điện
                    thoại trước khi bấm.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-1 text-xs font-extrabold text-primary group-hover:underline">
                Thử soi X-Ray ngay <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Layer 2 */}
            <Link
              href="/lab"
              className="group rounded-[2.25rem] bg-story-blush border border-border p-5 flex flex-col justify-between gap-5 transition hover:-translate-y-1 hover:border-primary/45 shadow-sm"
            >
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.6rem] bg-card border border-border">
                  <Image
                    src="/illustrations/layer-voice.jpg"
                    alt="Ông bố Việt Nam mở loa ngoài nghe giọng cảnh báo tiếng Việt ấm áp"
                    fill
                    sizes="(max-width: 1024px) 100vw, 350px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1 text-[11px] font-extrabold text-primary shadow-xs">
                    <Volume2 className="w-3.5 h-3.5" />
                    Vòng 2 • Giọng Việt
                  </span>
                </div>
                <div className="space-y-2 px-1">
                  <h3 className="text-xl font-extrabold text-foreground">
                    Nhắc nhẹ bằng tiếng Việt ấm áp
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Khi cuộc gọi có dấu hiệu hù dọa hay đòi OTP, giọng nữ dịu dàng cất lên giúp ba
                    mẹ bình tĩnh cúp máy.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-1 text-xs font-extrabold text-primary group-hover:underline">
                Nghe thử giọng cảnh báo <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Layer 3 */}
            <Link
              href="/lab"
              className="group rounded-[2.25rem] bg-story-sage border border-border p-5 flex flex-col justify-between gap-5 transition hover:-translate-y-1 hover:border-primary/45 shadow-sm"
            >
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.6rem] bg-card border border-border">
                  <Image
                    src="/illustrations/layer-cosign.jpg"
                    alt="Hai bàn tay cha mẹ và con cái kết nối đồng duyệt 180 giây"
                    fill
                    sizes="(max-width: 1024px) 100vw, 350px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1 text-[11px] font-extrabold text-success-foreground shadow-xs">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    Vòng 3 • Đồng duyệt 180s
                  </span>
                </div>
                <div className="space-y-2 px-1">
                  <h3 className="text-xl font-extrabold text-foreground">
                    Hạ nhiệt 3 phút &amp; Con bấm giữ tiền
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Tạm giữ khoản chuyển lớn tới STK lạ và báo sang máy con. Hết 180 giây con bận →
                    tự động hủy an toàn.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-1 text-xs font-extrabold text-primary group-hover:underline">
                Xem cầu nối Máy Mẹ ↔ Máy Con <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </section>

        {/* ==================== 5. FOUR FAMILIAR SCENARIOS (SCRAPBOOK JOURNAL CARDS) ==================== */}
        <section id="scenarios" className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-story-blush border border-primary/15 px-3.5 py-1 text-xs font-extrabold text-primary">
                4 tình huống hay gặp ở nhà mình
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground">
                Mỗi chiêu lừa đều có lá chắn đón sẵn.
              </h2>
            </div>
            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-4 py-2 text-xs font-extrabold text-primary hover:border-primary/40 transition"
            >
              Thử cả 4 tình huống trong Lab
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SCENARIOS.map((sc) => (
              <Link
                key={sc.id}
                href={sc.href}
                className={`group rounded-[2rem] border border-border ${sc.surface} p-4 flex flex-col justify-between gap-4 transition duration-300 ${sc.tilt} hover:-translate-y-1 hover:border-primary/45 shadow-xs`}
              >
                <div className="space-y-3.5">
                  <div className="rounded-[1.5rem] bg-card p-1.5 border border-border/80 shadow-xs">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.15rem] bg-background">
                      <Image
                        src={sc.image}
                        alt={sc.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 250px"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5 px-1">
                    <div className="text-[11px] font-extrabold text-primary">{sc.tag}</div>
                    <h3 className="font-extrabold text-base text-foreground leading-snug">
                      {sc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {sc.desc}
                    </p>
                  </div>
                </div>
                <span className="px-1 text-xs font-extrabold text-primary group-hover:underline">
                  Thử kịch bản này →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <WaveDivider />

        {/* ==================== 6. FOR EVERY GENERATION (ALL 3 ILLUSTRATIONS VISIBLE!) ==================== */}
        <section id="for-who" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-story-sky border border-info-foreground/15 px-4 py-1 text-xs font-extrabold text-info-foreground">
              <HeartHandshake className="w-3.5 h-3.5" />
              Mỗi người trong nhà đều thấy thật dễ chịu
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              Ba mẹ tự tin. Con cái nhẹ lòng.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AUDIENCE_CARDS.map((item) => {
              const isFocused = selectedAudience === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedAudience(item.id)}
                  className={`group text-left rounded-[2.25rem] border p-5 flex flex-col justify-between gap-5 transition duration-300 cursor-pointer ${
                    item.surface
                  } ${
                    isFocused
                      ? 'border-primary/55 shadow-lg shadow-primary/10 -translate-y-1'
                      : 'border-border hover:-translate-y-1 hover:border-primary/35'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="rounded-[1.6rem] bg-card p-2 border border-border shadow-xs">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.2rem] bg-background">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 340px"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 px-1">
                      <span className="inline-flex rounded-full bg-card border border-border px-3 py-1 text-[11px] font-extrabold text-primary">
                        {item.who}
                      </span>
                      <h3 className="text-xl font-extrabold text-foreground leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-card/90 border border-border px-4 py-3 flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-extrabold font-mono text-primary">
                      {item.stat}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground text-right">
                      {item.statLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ==================== 7. FAMILY ACCOUNT & REUNION CLOSING CARD ==================== */}
        <section className="rounded-[2.75rem] bg-story-blush border border-border p-6 sm:p-10 lg:p-12 shadow-xl shadow-primary/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="storybook-card rounded-[2.25rem] p-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] bg-background">
                  <Image
                    src="/illustrations/closing-reunion.jpg"
                    alt="Gia đình Việt Nam nhiều thế hệ quây quần ấm áp bên mâm trà và hoa quả dưới lá chắn trái tim hồng"
                    fill
                    sizes="(max-width: 1024px) 100vw, 540px"
                    className="object-cover anim-ken-burns"
                  />
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3.5 py-1.5 text-xs font-extrabold text-primary shadow-sm anim-sway">
                    <Heart className="w-3.5 h-3.5 fill-primary text-primary" />
                    Bình yên cho mọi mái ấm Việt
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-primary/20 px-4 py-1 text-xs font-extrabold text-primary">
                Bắt đầu trong 1 phút • Hoàn toàn miễn phí
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
                Mở vòng tay bảo vệ cho ba mẹ ngay hôm nay.
              </h2>

              <p className="text-base text-muted-foreground leading-relaxed">
                Tạo tài khoản gia đình để kết nối Máy Cha Mẹ và Máy Con, hoặc vào thẳng Phòng Lab để
                nghe thử giọng cảnh báo tiếng Việt và trải nghiệm đồng duyệt 180 giây.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/auth/register"
                  className="btn-shimmer inline-flex items-center gap-2 px-7 py-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-sm shadow-lg shadow-primary/25 transition hover:-translate-y-0.5"
                >
                  <UserPlus className="w-4 h-4" />
                  Đăng ký tài khoản gia đình
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-card hover:bg-secondary border border-border text-foreground font-bold text-sm shadow-xs transition hover:-translate-y-0.5"
                >
                  <LogIn className="w-4 h-4 text-primary" />
                  Đăng nhập
                </Link>
              </div>

              <div className="pt-1">
                <Link
                  href="/lab"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline"
                >
                  <FlaskConical className="w-4 h-4" />
                  Hoặc trải nghiệm ngay Phòng Lab không cần đăng nhập
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-card/60 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            KinShield – Khiên Gia Đình • MoMo TechDay 2026
          </div>
          <div className="flex flex-wrap items-center gap-5 font-bold">
            <Link href="/" className="hover:text-primary transition">
              Trang chính
            </Link>
            <Link href="/lab" className="hover:text-primary transition">
              Phòng Lab
            </Link>
            <Link href="/auth" className="hover:text-primary transition">
              Đăng nhập
            </Link>
            <Link href="/auth/register" className="hover:text-primary transition">
              Đăng ký
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
