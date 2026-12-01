'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  BarChart3,
  ExternalLink,
  FileCode2,
  Heart,
  HeartHandshake,
  Home,
  LogIn,
  PhoneCall,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { FamilyStorybook } from '@/components/story/FamilyStorybook';
import { FloatingBubbles, ScrollProgressBar, StoryReveal } from '@/components/story/StoryMotion';

const SCENARIOS = [
  {
    id: 'bill',
    tag: 'Tình huống 1 • Chia sẻ sang App',
    title: 'Bill chuyển khoản giả & mã QR đánh tráo',
    desc: 'Chỉ cần bấm Chia sẻ ảnh từ Zalo sang ứng dụng KinShield, app tự soi vết sửa số tiền và bóc đúng STK thật từ VietQR.',
    surface: 'bg-story-blush',
    tilt: 'hover:-rotate-1',
    image: '/illustrations/scenario-bill.jpg',
    alt: 'Cô bán hàng Việt Nam dùng lá chắn hồng soi bill chuyển khoản giả và mã QR',
  },
  {
    id: 'deepvoice',
    tag: 'Tình huống 2 • App Cha Mẹ + Máy Con',
    title: 'Giả giọng con gọi báo tai nạn gấp',
    desc: 'App nhận ra kịch bản hối chuyển tiền vào STK lạ và hiện nút gọi thẳng video tới máy thật của con đã ghép đôi.',
    surface: 'bg-story-sky',
    tilt: 'hover:rotate-1',
    image: '/illustrations/scenario-deepvoice.jpg',
    alt: 'Ông bố Việt Nam gọi video xác minh trực tiếp với con gái thật, đẩy lùi giọng robot giả',
  },
  {
    id: 'shipper',
    tag: 'Tình huống 3 • Cảnh báo ngay trên điện thoại',
    title: 'Shipper gọi hủy gói cước, đòi đọc mã OTP',
    desc: 'Ứng dụng chặn đường link giả mạo ngân hàng và phát tiếng Việt qua loa điện thoại nhắc mẹ giữ kín 6 số OTP.',
    surface: 'bg-story-butter',
    tilt: 'hover:-rotate-1',
    image: '/illustrations/scenario-shipper.jpg',
    alt: 'Mẹ Việt Nam bên kiện hàng bảo vệ 6 số OTP trong khóa khiên hồng',
  },
  {
    id: 'police',
    tag: 'Tình huống 4 • Chặn .APK & Đồng duyệt',
    title: 'Giả Công an, gửi tệp VNeID .apk giả',
    desc: 'App trên Android cảnh báo tệp .apk độc hại, cắt đứt lời hù dọa bằng giọng nói ấm áp và khóa lệnh chuyển 180 giây.',
    surface: 'bg-story-sage',
    tilt: 'hover:rotate-1',
    image: '/illustrations/scenario-police.jpg',
    alt: 'Ông bà Việt Nam bình tĩnh bên tách trà khi khiên hồng chặn cuộc gọi và ứng dụng giả',
  },
] as const;

const BENCHMARK_SUITES = [
  {
    suite: 'Lớp 1 · 14 Ảnh thật (ELA Bill giả, VietQR PNG, Zalo/SMS)',
    passed: '14 / 14',
    accuracy: '100.0%',
    f1: '100.0%',
    fpr: '0.0%',
  },
  {
    suite: 'Lớp 2 · Cuộc gọi thao túng đơn lượt (Công an, Shipper, EVN...)',
    passed: '18 / 18',
    accuracy: '100.0%',
    f1: '100.0%',
    fpr: '0.0%',
  },
  {
    suite: 'Lớp 2 · Cuộc gọi leo thang đa lượt (có lịch sử hội thoại)',
    passed: '8 / 8',
    accuracy: '100.0%',
    f1: '100.0%',
    fpr: '0.0%',
  },
  {
    suite: 'Lớp 2 · Cuộc gọi né từ khóa, không dấu STT & tiếng lóng',
    passed: '6 / 6',
    accuracy: '100.0%',
    f1: '100.0%',
    fpr: '0.0%',
  },
  {
    suite: 'Lớp 1 · Tin nhắn Zalo / SMS & Link Phishing / .APK',
    passed: '31 / 34',
    accuracy: '91.2%',
    f1: '93.0%',
    fpr: '8.3%',
  },
  {
    suite: 'Lớp 1 · Kịch bản lách luật, chuỗi VietQR & Ca bẫy khó',
    passed: '18 / 20',
    accuracy: '90.0%',
    f1: '90.9%',
    fpr: '11.1%',
  },
] as const;

const BENCHMARK_REPORT_URL = 'https://iuh-kinshield.github.io/KinShield-Benchmark/';
const BENCHMARK_REPO_URL = 'https://github.com/IUH-Kinshield/KinShield-Benchmark';

function WaveDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none text-primary/30 select-none ${
        flip ? 'rotate-180' : ''
      }`}
    >
      <svg viewBox="0 0 1200 44" fill="none" className="w-full h-7 sm:h-9">
        <path
          d="M0 24C180 4 360 44 600 22C840 0 1020 40 1200 18"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 10"
          className="anim-wave-flow"
        />
      </svg>
    </div>
  );
}

export default function FamilyLandingPage() {
  return (
    <div className="min-h-screen viet-craft-bg text-foreground">
      <ScrollProgressBar />
      <Navbar />

      {/* ==================== 1. FULL-BLEED BUBBLE HERO + MOBILE APP ==================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-story-blush via-story-blush/55 to-background pt-10 sm:pt-16 pb-20 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/12 blur-3xl anim-blob"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-[6%] w-[28rem] h-[28rem] rounded-full bg-amber-300/22 dark:bg-amber-400/10 blur-3xl anim-blob-alt"
        />
        <FloatingBubbles />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Clean Headline + Auth CTAs */}
          <div className="lg:col-span-6 space-y-7 anim-story-reveal">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase text-primary">
              <Heart className="w-3.5 h-3.5 fill-primary text-primary anim-heartbeat" />
              Ứng dụng điện thoại KinShield • Android &amp; iOS
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold leading-[1.1] tracking-tight text-foreground">
              Giữ bình yên cho{' '}
              <span className="text-primary whitespace-nowrap">ba mẹ,</span>{' '}
              ngay trên điện thoại mỗi ngày.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              Cài ứng dụng KinShield cho máy ba mẹ và máy con: chia sẻ ảnh bill, mã QR từ Zalo để
              soi trong 1 chạm, bật loa nghe giọng Việt cảnh báo cuộc gọi lạ, và đồng duyệt khoản
              chuyển lớn từ xa.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/auth/register"
                className="btn-shimmer inline-flex items-center gap-2 px-7 py-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-sm shadow-xl shadow-primary/25 transition hover:-translate-y-0.5"
              >
                <UserPlus className="w-4 h-4" />
                Đăng ký bảo vệ cả nhà
              </Link>
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-card hover:bg-secondary border border-border text-foreground font-bold text-sm shadow-sm transition hover:-translate-y-0.5"
              >
                <LogIn className="w-4 h-4 text-primary" />
                Đăng nhập
              </Link>
            </div>
          </div>

          {/* Right: Sleek KinShield Smartphone App Showcase + 2 Floating Family Illustrations */}
          <div className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-8 anim-story-reveal">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-primary/18 via-story-butter to-story-sage/80 blur-2xl opacity-85"
            />

            <div className="hidden sm:block absolute left-0 xl:-left-4 bottom-8 z-10 w-40 md:w-44 storybook-card rounded-[1.5rem] p-2 anim-float-left hover:z-30 transition-shadow duration-500 hover:shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.1rem] bg-background">
                <Image
                  src="/illustrations/daily-morning-tea.jpg"
                  alt="Ông bà Việt Nam uống trà sáng thảnh thơi bên điện thoại an toàn"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="hidden sm:block absolute right-0 xl:-right-3 top-8 z-10 w-40 md:w-44 storybook-card rounded-[1.5rem] p-2 anim-float-right hover:z-30 transition-shadow duration-500 hover:shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.1rem] bg-background">
                <Image
                  src="/illustrations/daily-family-call.jpg"
                  alt="Cháu nhỏ và bà cười vui bên nút lá chắn hồng KinShield"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="relative z-20 w-[290px] sm:w-[318px] phone-bezel rounded-[3rem] p-3.5 transition-transform duration-700 hover:-translate-y-1">
              <div className="flex items-center justify-between px-3 pt-0.5 pb-2.5 text-[11px] font-bold text-muted-foreground">
                <span>09:41</span>
                <div className="w-20 h-4 rounded-full bg-foreground/90" />
                <span>5G</span>
              </div>

              <div className="rounded-[2.25rem] bg-background border border-border/80 overflow-hidden">
                <div className="bg-story-blush px-4 pt-4 pb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-primary">KinShield App • Máy Mẹ</p>
                    <p className="text-sm font-extrabold text-foreground">Chào cô Lan, cả nhà bình yên</p>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-3.5 space-y-3">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card">
                    <Image
                      src="/illustrations/hero-family.jpg"
                      alt="Màn hình ứng dụng KinShield kết nối bình yên giữa mẹ và con gái"
                      fill
                      sizes="290px"
                      className="object-cover anim-ken-burns"
                      priority
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href="#story"
                      className="rounded-2xl bg-story-butter border border-border p-3 space-y-1.5 transition hover:border-primary/45"
                    >
                      <span className="w-8 h-8 rounded-full bg-card text-warning-foreground flex items-center justify-center shadow-xs">
                        <ScanSearch className="w-4 h-4" />
                      </span>
                      <p className="text-xs font-extrabold text-foreground leading-tight">
                        Soi bill &amp; QR
                      </p>
                      <p className="text-[10px] font-semibold text-muted-foreground">Chia sẻ từ Zalo</p>
                    </a>

                    <a
                      href="#story"
                      className="rounded-2xl bg-story-blush border border-border p-3 space-y-1.5 transition hover:border-primary/45"
                    >
                      <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                        <Volume2 className="w-4 h-4" />
                      </span>
                      <p className="text-xs font-extrabold text-foreground leading-tight">
                        Nghe cuộc gọi
                      </p>
                      <p className="text-[10px] font-semibold text-muted-foreground">Phát giọng Việt</p>
                    </a>
                  </div>

                  <div className="rounded-2xl bg-story-sage border border-border px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-card text-success-foreground flex items-center justify-center shrink-0">
                        <HeartHandshake className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-foreground truncate">
                          Máy Con • Minh
                        </p>
                        <p className="text-[10px] font-semibold text-success-foreground">
                          Đã ghép đôi • Đồng duyệt 180s
                        </p>
                      </div>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-success-foreground shrink-0 anim-soft-pulse" />
                  </div>
                </div>

                {/* Mobile App Bottom Tab Bar */}
                <div className="grid grid-cols-4 border-t border-border bg-card/95 px-2 py-2 text-[10px] font-bold text-muted-foreground">
                  <span className="flex flex-col items-center gap-0.5 text-primary">
                    <Home className="w-3.5 h-3.5" />
                    Trang chủ
                  </span>
                  <span className="flex flex-col items-center gap-0.5">
                    <ScanSearch className="w-3.5 h-3.5" />
                    Soi X-Ray
                  </span>
                  <span className="flex flex-col items-center gap-0.5">
                    <PhoneCall className="w-3.5 h-3.5" />
                    Cuộc gọi
                  </span>
                  <span className="flex flex-col items-center gap-0.5">
                    <Users className="w-3.5 h-3.5" />
                    Gia đình
                  </span>
                </div>
              </div>

              <div className="pt-3 pb-0.5 flex justify-center">
                <div className="w-24 h-1 rounded-full bg-border" />
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 overflow-hidden leading-none text-background"
        >
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="w-full h-8 sm:h-14 fill-current"
          >
            <path d="M0,40 C320,84 640,0 960,36 C1180,60 1340,48 1440,28 L1440,72 L0,72 Z" />
          </svg>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-5 sm:px-6 pt-8 sm:pt-12 pb-24 space-y-16 sm:space-y-20">
        {/* ==================== 2. 4-CHAPTER STORYBOOK (COVERS ALL 3 PROTECTION LAYERS) ==================== */}
        <StoryReveal>
          <FamilyStorybook />
        </StoryReveal>

        <WaveDivider />

        {/* ==================== 3. FOUR REAL VIETNAM SCENARIOS ==================== */}
        <section id="scenarios" className="space-y-8">
          <StoryReveal className="space-y-2 max-w-2xl">
            <p className="text-xs font-extrabold tracking-widest uppercase text-primary">
              4 tình huống hay gặp ở nhà mình
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              Mỗi chiêu lừa đều có lá chắn đón sẵn.
            </h2>
          </StoryReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SCENARIOS.map((sc, idx) => (
              <StoryReveal key={sc.id} delayMs={idx * 90} className="h-full">
                <div
                  className={`group h-full rounded-[2rem] border border-border ${sc.surface} p-4 flex flex-col justify-between gap-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${sc.tilt} hover:-translate-y-1.5 hover:shadow-md hover:border-primary/45 shadow-xs`}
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
                    <div className="space-y-1.5 px-1 pb-1">
                      <div className="text-[11px] font-extrabold text-primary">{sc.tag}</div>
                      <h3 className="font-extrabold text-base text-foreground leading-snug">
                        {sc.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {sc.desc}
                      </p>
                    </div>
                  </div>
                </div>
              </StoryReveal>
            ))}
          </div>
        </section>

        <WaveDivider flip />

        {/* ==================== 4. FAMILY REUNION & ACCOUNT CLOSING ==================== */}
        <StoryReveal>
          <section className="relative overflow-hidden rounded-[2.75rem] bg-story-blush border border-border p-6 sm:p-10 lg:p-12 shadow-xl shadow-primary/[0.08]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-primary/12 blur-3xl anim-blob-alt"
            />
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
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
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest uppercase text-primary">
                  <Smartphone className="w-3.5 h-3.5" />
                  Ứng dụng điện thoại Android &amp; iOS • Ghép đôi 2 máy
                </p>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
                  Cài KinShield trên máy ba mẹ và máy con ngay hôm nay.
                </h2>

                <p className="text-base text-muted-foreground leading-relaxed">
                  Tạo tài khoản gia đình để ghép đôi ứng dụng trên điện thoại của ba mẹ và con chỉ
                  bằng mã 6 số — bảo vệ cả nhà trước mọi chiêu lừa đảo qua điện thoại.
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
              </div>
            </div>
          </section>
        </StoryReveal>

        <WaveDivider />

        {/* ==================== 5. PUBLIC 100-CASE BENCHMARK PROOF ==================== */}
        <StoryReveal>
          <section
            id="benchmark"
            className="rounded-[2.25rem] bg-card border border-border p-6 sm:p-10 shadow-sm space-y-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest uppercase text-primary">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Kiểm chứng thực nghiệm • 100 kịch bản lừa đảo Việt Nam
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
                  Khả năng chống lừa đảo đã được đo lường công khai.
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Đánh giá trực tiếp trên hệ thống KinShield-AI production (Claude + Qdrant RAG +
                  ELA/VietQR) qua 6 nhóm tình huống thực tế: 65 ca lừa đảo đa dạng và 35 ca an toàn
                  dễ nhầm lẫn.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={BENCHMARK_REPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs sm:text-sm shadow-md shadow-primary/20 transition hover:-translate-y-0.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  Xem báo cáo 100 ca
                </a>
                <a
                  href={BENCHMARK_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-background hover:bg-secondary border border-border text-foreground font-bold text-xs sm:text-sm transition"
                >
                  <FileCode2 className="w-4 h-4 text-primary" />
                  Dữ liệu nguồn
                </a>
              </div>
            </div>

            {/* 4 Key Benchmark Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl bg-story-blush/60 border border-border p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Độ chính xác tổng thể
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">95.0%</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  95 / 100 ca • F1-Score 96.12%
                </p>
              </div>
              <div className="rounded-2xl bg-background border border-border p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Chặn cuộc gọi (Lớp 2)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">100%</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  32 / 32 ca đơn &amp; đa lượt • 0% báo nhầm
                </p>
              </div>
              <div className="rounded-2xl bg-background border border-border p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Soi ảnh thật &amp; QR (Lớp 1)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">100%</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  14 / 14 ảnh bill ELA, QR &amp; chat
                </p>
              </div>
              <div className="rounded-2xl bg-background border border-border p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Tỷ lệ báo nhầm (FPR)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">5.7%</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  33 / 35 mẫu an toàn &amp; bẫy khó đúng
                </p>
              </div>
            </div>

            {/* Compact Continuous Academic Breakdown Table */}
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-secondary/60 border-b border-border text-foreground">
                    <th className="py-3 px-4 font-bold">Nhóm kịch bản kiểm thử (6 Suites)</th>
                    <th className="py-3 px-3 font-bold text-right whitespace-nowrap">Đạt</th>
                    <th className="py-3 px-3 font-bold text-right whitespace-nowrap">Accuracy</th>
                    <th className="py-3 px-3 font-bold text-right whitespace-nowrap">F1-Score</th>
                    <th className="py-3 px-4 font-bold text-right whitespace-nowrap">FPR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {BENCHMARK_SUITES.map((row) => (
                    <tr key={row.suite} className="hover:bg-secondary/30 transition-colors">
                      <td className="py-2.5 px-4 text-foreground font-medium">{row.suite}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                        {row.passed}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground whitespace-nowrap">
                        {row.accuracy}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                        {row.f1}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-muted-foreground whitespace-nowrap">
                        {row.fpr}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-secondary/50 font-bold text-foreground border-t border-border">
                    <td className="py-3 px-4">Tổng thể toàn hệ thống (100 kịch bản thực tế)</td>
                    <td className="py-3 px-3 text-right font-mono whitespace-nowrap">95 / 100</td>
                    <td className="py-3 px-3 text-right font-mono text-primary whitespace-nowrap">
                      95.0%
                    </td>
                    <td className="py-3 px-3 text-right font-mono whitespace-nowrap">96.1%</td>
                    <td className="py-3 px-4 text-right font-mono whitespace-nowrap">5.7%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </StoryReveal>
      </main>

      <footer className="border-t border-border/80 bg-card/60 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="space-y-0.5">
              <p className="font-extrabold text-foreground">
                KinShield – Khiên Gia Đình
              </p>
              <p className="text-[11px] font-semibold text-muted-foreground">
                Dự án tham gia <span className="text-primary font-bold">MoMo TechDay 2026</span> •
                Nhận diện &amp; cảnh báo lừa đảo trước khi mất tiền hoặc thông tin
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-bold">
            <Link href="/" className="hover:text-primary transition">
              Trang chính
            </Link>
            <a href="#story" className="hover:text-primary transition">
              Cách hoạt động
            </a>
            <a href="#scenarios" className="hover:text-primary transition">
              Tình huống
            </a>
            <a href="#benchmark" className="hover:text-primary transition">
              Kiểm chứng
            </a>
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
