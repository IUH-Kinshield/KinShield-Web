'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Pause,
  Play,
  ScanSearch,
  ShieldCheck,
  Volume2,
} from 'lucide-react';

const STORY_CHAPTERS = [
  {
    id: 0,
    chapter: 'Chương 1',
    time: '19:45 • Bên ấm trà tối',
    layer: 'Lớp 1 • Soi 1 chạm X-Ray',
    title: 'Mẹ nhận được ảnh biên lai và mã QR lạ trên Zalo.',
    story:
      'Người bán thúc giục mẹ chuyển cọc gấp. Chỉ một chạm chia sẻ sang KinShield, kính lúp dịu dàng lập tức phát hiện số tiền bị sửa Photoshop và chặn đường dẫn độc hại trước khi mẹ kịp bấm.',
    emotion: 'Bình tĩnh kiểm chứng chỉ trong 1–2 giây',
    badge: 'Chặn Bill giả & .APK',
    surface: 'bg-story-blush',
    pillTone: 'bg-card text-primary border-primary/20',
    image: '/illustrations/layer-xray.jpg',
    alt: 'Mẹ Việt Nam mỉm cười bên tách trà khi kính lúp hồng KinShield soi bill giả và mã QR trên điện thoại',
    ctaHref: '/lab?mode=xray',
    ctaLabel: 'Thử soi ảnh Bill & QR',
  },
  {
    id: 1,
    chapter: 'Chương 2',
    time: '20:15 • Số lạ gọi đến',
    layer: 'Lớp 2 • Giọng Việt ấm áp',
    title: 'Kẻ gian giả công an hù dọa, dặn ba “tuyệt đối không kể cho con”.',
    story:
      'Ba chạm một nút mở loa ngoài để KinShield nghe cùng. Ngay khi kẻ xấu tìm cách cô lập, một giọng nữ tiếng Việt ấm áp vang lên như người thân bên cạnh giúp ba bừng tỉnh và cúp máy.',
    emotion: 'Giọng nói gần gũi, dễ nghe với người lớn tuổi',
    badge: 'Cắt cơn hoảng loạn',
    surface: 'bg-story-butter',
    pillTone: 'bg-card text-warning-foreground border-warning-foreground/20',
    image: '/illustrations/layer-voice.jpg',
    alt: 'Ông bố Việt Nam đeo kính mở loa ngoài mỉm cười yên tâm khi sóng giọng hồng đẩy lùi cuộc gọi lừa đảo',
    ctaHref: '/lab',
    ctaLabel: 'Nghe thử giọng cảnh báo',
  },
  {
    id: 2,
    chapter: 'Chương 3',
    time: '20:17 • 30 giây chí mạng',
    layer: 'Lớp 3 • Con đồng duyệt 180s',
    title: 'Nếu cha mẹ vẫn lỡ bấm chuyển 50 triệu, cầu nối gia đình lập tức giữ lại.',
    story:
      'Khoản chuyển lớn tới số tài khoản lạ được tạm đóng băng 3 phút. Điện thoại của con ở xa sáng lên thẻ báo động (ẩn hoàn toàn nội dung trò chuyện riêng) để con gọi hỏi thăm và bấm Chặn từ xa.',
    emotion: 'Hết 180 giây con bận không nghe → tự hủy an toàn',
    badge: 'Đóng băng 180s • Báo Máy Con',
    surface: 'bg-story-sage',
    pillTone: 'bg-card text-success-foreground border-success-foreground/20',
    image: '/illustrations/layer-cosign.jpg',
    alt: 'Hai bàn tay cha mẹ và con cái nắm điện thoại nối qua cầu ánh sáng hồng với lá chắn và đồng hồ cát 180 giây',
    ctaHref: '/lab',
    ctaLabel: 'Trải nghiệm Máy Mẹ ↔ Máy Con',
  },
  {
    id: 3,
    chapter: 'Chương 4',
    time: '20:20 • Bình yên trở lại',
    layer: 'Trọn vẹn mái ấm',
    title: 'Tiền vẫn nguyên trong ví. Niềm tin và sự riêng tư của cả nhà còn vẹn nguyên.',
    story:
      'Không nghe lén, không đọc trộm tin nhắn — KinShield chỉ xuất hiện đúng khoảnh khắc nguy hiểm nhất, để cha mẹ tự tin dùng điện thoại mỗi ngày và con cái đi xa luôn an lòng.',
    emotion: 'Tôn trọng sự độc lập của cha mẹ mỗi ngày',
    badge: 'Bảo vệ 100% gia đình',
    surface: 'bg-story-sky',
    pillTone: 'bg-card text-info-foreground border-info-foreground/20',
    image: '/illustrations/auth-family.jpg',
    alt: 'Gia đình Việt Nam mỉm cười hạnh phúc trước ngôi nhà mái ngói đỏ trong vòng lá chắn hồng bình yên',
    ctaHref: '/auth/register',
    ctaLabel: 'Tạo tài khoản gia đình',
  },
] as const;

export function FamilyStorybook() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % STORY_CHAPTERS.length);
    }, 6400);
    return () => clearInterval(timer);
  }, [playing]);

  const current = STORY_CHAPTERS[active];

  const handleStep = (delta: number) => {
    setActive((prev) => (prev + delta + STORY_CHAPTERS.length) % STORY_CHAPTERS.length);
  };

  return (
    <section id="story" className="space-y-7">
      {/* Storybook Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-story-blush border border-primary/15 px-3.5 py-1 text-xs font-extrabold text-primary">
            <BookOpen className="w-3.5 h-3.5" />
            Cuốn truyện 4 chương • Một buổi tối bình yên
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
            Khi KinShield lặng lẽ đồng hành cùng ba mẹ.
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Trang truyện trước"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-border bg-card text-xs font-bold text-foreground hover:border-primary/40 transition cursor-pointer shadow-xs"
          >
            {playing ? <Pause className="w-3.5 h-3.5 text-primary" /> : <Play className="w-3.5 h-3.5 text-primary" />}
            {playing ? 'Tạm dừng' : 'Đọc tiếp'}
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Trang truyện tiếp theo"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Storybook Chapter Tabs (Soft Rounded Pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STORY_CHAPTERS.map((ch, idx) => {
          const isCurrent = idx === active;
          const isDone = idx < active;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`text-left rounded-[1.5rem] border p-4 transition cursor-pointer ${
                isCurrent
                  ? `${ch.surface} border-primary/50 shadow-sm -translate-y-0.5`
                  : 'border-border bg-card/80 hover:border-primary/30 hover:bg-card'
              }`}
            >
              <div className="h-1.5 w-full rounded-full bg-border/70 overflow-hidden mb-2.5">
                {isCurrent ? (
                  <div
                    key={`${active}-${playing ? 'play' : 'pause'}`}
                    className={`h-full w-full rounded-full bg-primary ${playing ? 'anim-story-progress' : ''}`}
                  />
                ) : (
                  <div
                    className={`h-full rounded-full bg-primary/45 transition-all ${
                      isDone ? 'w-full' : 'w-0'
                    }`}
                  />
                )}
              </div>
              <div className="text-[11px] font-extrabold text-primary">{ch.chapter}</div>
              <div className="text-xs font-bold text-foreground truncate mt-0.5">{ch.layer}</div>
            </button>
          );
        })}
      </div>

      {/* Main Open Storybook Spread */}
      <div
        key={current.id}
        className={`${current.surface} rounded-[2.5rem] border border-border/90 p-5 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-lg shadow-primary/[0.06] anim-story-reveal`}
      >
        {/* Left: Framed Storybook Artwork */}
        <div className="lg:col-span-7">
          <div className="relative rounded-[2rem] bg-card p-2.5 sm:p-3 border border-border shadow-md">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-background">
              <Image
                src={current.image}
                alt={current.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 620px"
                className="object-cover anim-ken-burns"
                priority={active === 0}
              />

              {/* Top floating time pill */}
              <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/95 backdrop-blur-md border border-border text-xs font-bold text-foreground shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary anim-soft-pulse" />
                {current.time}
              </div>

              {/* Bottom floating animated badge */}
              <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-extrabold shadow-lg anim-float">
                {active === 0 ? (
                  <ScanSearch className="w-3.5 h-3.5" />
                ) : active === 1 ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : active === 2 ? (
                  <HeartHandshake className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                {current.badge}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Warm Picture-Book Text Column (Large, Easy to Read) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-extrabold ${current.pillTone}`}
            >
              {current.chapter} • {current.layer}
            </span>

            <h3 className="text-2xl sm:text-[1.85rem] font-extrabold font-serif text-foreground leading-snug">
              {current.title}
            </h3>

            <p className="text-base text-muted-foreground leading-relaxed">{current.story}</p>

            {/* Playful micro-animation accent for Voice Chapter */}
            {active === 1 && (
              <div className="inline-flex items-center gap-3 rounded-2xl bg-card/90 border border-border px-4 py-2.5">
                <div className="flex items-end gap-1 h-5" aria-hidden="true">
                  <span className="w-1 rounded-full bg-primary anim-voice-bar" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 rounded-full bg-primary anim-voice-bar" style={{ animationDelay: '140ms' }} />
                  <span className="w-1 rounded-full bg-primary anim-voice-bar" style={{ animationDelay: '280ms' }} />
                  <span className="w-1 rounded-full bg-primary anim-voice-bar" style={{ animationDelay: '90ms' }} />
                </div>
                <span className="text-xs font-bold text-foreground">
                  “Bác bình tĩnh nhé, tuyệt đối không đọc mã OTP!”
                </span>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-border/80">
            <div className="flex items-center gap-2 text-sm font-bold text-success-foreground">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {current.emotion}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-extrabold transition shadow-md shadow-primary/20 hover:-translate-y-0.5"
              >
                {current.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <div className="inline-flex items-center gap-1.5">
                {STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    aria-label={`Xem ${ch.chapter}`}
                    onClick={() => setActive(idx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === active ? 'w-7 bg-primary' : 'w-2.5 bg-border hover:bg-primary/45'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
