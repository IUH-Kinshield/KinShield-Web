'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  HeartHandshake,
  Pause,
  Play,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';

const STORY_CHAPTERS = [
  {
    id: 0,
    chapter: 'Chương 01',
    time: '19:45 • Phòng khách',
    layer: 'Lớp 1 • Soi X-Ray',
    title: 'Mẹ nhận được ảnh biên lai và mã QR lạ trên Zalo.',
    story:
      'Người bán thúc giục mẹ chuyển cọc gấp. Chỉ một chạm chia sẻ sang KinShield, kính lúp AI lập tức phát hiện số tiền bị chỉnh sửa Photoshop và chặn đường dẫn độc hại trước khi mẹ kịp bấm.',
    emotion: 'Bình tĩnh kiểm chứng trong 1–2 giây',
    badge: 'Chặn Bill giả & .APK',
    image: '/illustrations/layer-xray.jpg',
    alt: 'Mẹ Việt Nam mỉm cười bên tách trà khi kính lúp hồng KinShield soi bill giả và mã QR trên điện thoại',
    darkFrame: false,
    ctaHref: '/lab?mode=xray',
    ctaLabel: 'Thử soi ảnh Bill & QR',
  },
  {
    id: 1,
    chapter: 'Chương 02',
    time: '20:15 • Số lạ gọi đến',
    layer: 'Lớp 2 • Giọng Việt can thiệp',
    title: 'Kẻ gian giả công an hù dọa, dặn ba “tuyệt đối không kể cho con”.',
    story:
      'Ba chạm một nút mở loa ngoài để KinShield nghe cùng. Ngay khi kẻ xấu tìm cách cô lập, một giọng nữ tiếng Việt ấm áp vang lên dịu dàng giúp ba bừng tỉnh, cắt đứt cơn hoảng loạn và cúp máy.',
    emotion: 'Giọng nói ấm áp như người thân bên cạnh',
    badge: 'Cắt cơn hoảng loạn',
    image: '/illustrations/layer-voice.jpg',
    alt: 'Ông bố Việt Nam đeo kính mở loa ngoài mỉm cười yên tâm khi sóng giọng hồng đẩy lùi cuộc gọi lừa đảo',
    darkFrame: false,
    ctaHref: '/lab',
    ctaLabel: 'Nghe thử giọng cảnh báo',
  },
  {
    id: 2,
    chapter: 'Chương 03',
    time: '20:17 • 30 giây chí mạng',
    layer: 'Lớp 3 • Đồng duyệt 180 giây',
    title: 'Nếu cha mẹ vẫn lỡ bấm chuyển 50 triệu, cầu nối gia đình lập tức giữ lại.',
    story:
      'Khoản chuyển lớn tới số tài khoản lạ được tạm đóng băng 3 phút. Điện thoại của con ở xa sáng lên thẻ báo động (ẩn 100% nội dung trò chuyện riêng) để con gọi hỏi thăm và bấm Chặn từ xa.',
    emotion: 'Hết 180 giây con bận không nghe → tự hủy an toàn',
    badge: 'Đóng băng 180s • Báo Máy Con',
    image: '/illustrations/layer-cosign.jpg',
    alt: 'Hai bàn tay cha mẹ và con cái nắm điện thoại nối qua cầu ánh sáng hồng với lá chắn và đồng hồ cát 180 giây',
    darkFrame: true,
    ctaHref: '/lab',
    ctaLabel: 'Trải nghiệm Máy Mẹ ↔ Máy Con',
  },
  {
    id: 3,
    chapter: 'Chương 04',
    time: '20:20 • Bình yên trở lại',
    layer: 'Trọn vẹn gia đình',
    title: 'Tiền vẫn nguyên trong ví. Niềm tin và sự riêng tư của cả nhà còn vẹn nguyên.',
    story:
      'Không nghe lén, không đọc trộm tin nhắn — KinShield chỉ xuất hiện đúng khoảnh khắc nguy hiểm nhất, để cha mẹ tự tin dùng điện thoại mỗi ngày và con cái đi xa vẫn an lòng.',
    emotion: 'An tâm mỗi ngày cho cả hai thế hệ',
    badge: 'Bảo vệ 100% gia đình',
    image: '/illustrations/auth-family.jpg',
    alt: 'Gia đình Việt Nam mỉm cười hạnh phúc trước ngôi nhà mái ngói đỏ trong vòng lá chắn hồng bình yên',
    darkFrame: false,
    ctaHref: '/auth/register',
    ctaLabel: 'Tạo lá chắn gia đình',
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

  return (
    <section id="story" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-primary">
            <Sparkles className="w-3.5 h-3.5" />
            Câu chuyện một buổi tối bình yên
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Khi KinShield đồng hành cùng ba mẹ.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-bold text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? 'Tạm dừng truyện' : 'Chạy tiếp truyện'}
        </button>
      </div>

      {/* Story Progress Chapters Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {STORY_CHAPTERS.map((ch, idx) => {
          const isCurrent = idx === active;
          const isDone = idx < active;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`text-left rounded-2xl border p-3.5 transition cursor-pointer ${
                isCurrent
                  ? 'border-primary bg-card shadow-sm'
                  : 'border-border bg-card/65 hover:border-primary/40'
              }`}
            >
              <div className="h-1 w-full rounded-full bg-muted overflow-hidden mb-2.5">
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
              <div className="text-[11px] font-mono font-bold text-primary">{ch.chapter}</div>
              <div className="text-xs font-bold text-foreground truncate mt-0.5">{ch.layer}</div>
            </button>
          );
        })}
      </div>

      {/* Main Illustrated Story Stage */}
      <div
        key={current.id}
        className="craft-card rounded-[2rem] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center anim-story-reveal"
      >
        {/* Animated Artwork Frame */}
        <div className="lg:col-span-7 relative">
          <div
            className={`relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden rounded-[1.5rem] border ${
              current.darkFrame
                ? 'border-zinc-800 bg-zinc-900'
                : 'border-border bg-background'
            }`}
          >
            <Image
              src={current.image}
              alt={current.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 620px"
              className="object-cover anim-ken-burns"
              priority={active === 0}
            />

            {/* Soft floating live story caption badge */}
            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card/92 backdrop-blur-md border border-border text-[11px] font-bold text-foreground shadow-sm">
              <span className="w-2 h-2 rounded-full bg-primary anim-soft-pulse" />
              {current.time}
            </div>

            <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold shadow-md anim-float">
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

        {/* Narrative Text Column */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">
              {current.chapter} • {current.layer}
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold font-serif text-foreground leading-snug">
              {current.title}
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {current.story}
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-semibold text-success-foreground">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {current.emotion}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm"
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
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === active ? 'w-6 bg-primary' : 'w-2 bg-border hover:bg-primary/50'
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
