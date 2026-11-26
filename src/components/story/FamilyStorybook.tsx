'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { ChapterMiniAnimation } from '@/components/story/AnimatedMiniScenes';

const STORY_CHAPTERS = [
  {
    id: 0,
    chapter: 'Chương 1',
    time: '19:45 • Trên máy Mẹ',
    layer: 'Lớp 1 • Soi ảnh trên App',
    title: 'Mẹ nhận ảnh biên lai và mã QR lạ trên Zalo, bấm Chia sẻ sang app KinShield.',
    story:
      'Người bán thúc giục mẹ chuyển cọc gấp. Chỉ một chạm chia sẻ từ Zalo sang ứng dụng KinShield trên điện thoại, app lập tức phát hiện số tiền bị chỉnh sửa Photoshop và chặn đường dẫn độc hại trước khi mẹ kịp bấm.',
    emotion: 'Chạy ngay trên điện thoại trong 1–2 giây',
    badge: 'Chặn Bill giả & .APK',
    surface: 'bg-story-blush',
    pillTone: 'bg-card text-primary border-primary/20',
    image: '/illustrations/layer-xray.jpg',
    alt: 'Mẹ Việt Nam mỉm cười bên tách trà khi kính lúp hồng KinShield soi bill giả và mã QR trên điện thoại',
    ctaHref: '/auth/register',
    ctaLabel: 'Đăng ký bảo vệ gia đình',
  },
  {
    id: 1,
    chapter: 'Chương 2',
    time: '20:15 • Loa ngoài máy Ba',
    layer: 'Lớp 2 • Giọng Việt trên App',
    title: 'Số lạ giả công an hù dọa, ba chạm 1 nút trên app để KinShield nghe cùng.',
    story:
      'Trên giao diện chữ lớn của ứng dụng điện thoại, ba mở loa ngoài để KinShield đồng hành. Ngay khi kẻ xấu tìm cách cô lập, giọng nữ tiếng Việt ấm áp phát thẳng ra loa điện thoại giúp ba bừng tỉnh và cúp máy.',
    emotion: 'Giao diện 1 nút to, giọng nói dễ nghe cho người lớn tuổi',
    badge: 'Cắt cơn hoảng loạn',
    surface: 'bg-story-butter',
    pillTone: 'bg-card text-warning-foreground border-warning-foreground/20',
    image: '/illustrations/layer-voice.jpg',
    alt: 'Ông bố Việt Nam đeo kính mở loa ngoài mỉm cười yên tâm khi sóng giọng hồng đẩy lùi cuộc gọi lừa đảo',
    ctaHref: '/auth/register',
    ctaLabel: 'Cài cho máy ba mẹ',
  },
  {
    id: 2,
    chapter: 'Chương 3',
    time: '20:17 • Đồng bộ Máy Ba ↔ Máy Con',
    layer: 'Lớp 3 • Đồng duyệt 180s',
    title: 'App trên máy con rung chuông giữ lại khoản chuyển 50 triệu trong 3 phút.',
    story:
      'Khoản chuyển lớn tới số tài khoản lạ được ứng dụng tạm đóng băng 180 giây. Điện thoại của con ở xa bật sáng thẻ đồng duyệt (ẩn hoàn toàn nội dung trò chuyện riêng) để con gọi thăm và bấm Chặn từ xa.',
    emotion: 'Hết 180 giây con bận không mở app → tự hủy an toàn',
    badge: 'Đóng băng 180s • Báo Máy Con',
    surface: 'bg-story-sage',
    pillTone: 'bg-card text-success-foreground border-success-foreground/20',
    image: '/illustrations/layer-cosign.jpg',
    alt: 'Hai bàn tay cha mẹ và con cái nắm điện thoại nối qua cầu ánh sáng hồng với lá chắn và đồng hồ cát 180 giây',
    ctaHref: '/auth/register',
    ctaLabel: 'Ghép đôi Máy Mẹ ↔ Máy Con',
  },
  {
    id: 3,
    chapter: 'Chương 4',
    time: '20:20 • Ghép đôi cả gia đình',
    layer: 'Ứng dụng Android & iOS',
    title: 'Một ứng dụng nhẹ trên 2 chiếc điện thoại, giữ trọn bình yên và sự riêng tư.',
    story:
      'Chỉ cần ghép đôi máy ba mẹ và máy con bằng mã gia đình 6 số. Không nghe lén, không đọc trộm tin nhắn — ứng dụng chỉ lên tiếng đúng khoảnh khắc có nguy cơ mất tiền.',
    emotion: 'Nhẹ máy, tôn trọng sự độc lập của cha mẹ mỗi ngày',
    badge: 'Bảo vệ 100% gia đình',
    surface: 'bg-story-sky',
    pillTone: 'bg-card text-info-foreground border-info-foreground/20',
    image: '/illustrations/auth-family.jpg',
    alt: 'Gia đình Việt Nam mỉm cười hạnh phúc trước ngôi nhà mái ngói đỏ trong vòng lá chắn hồng bình yên',
    ctaHref: '/auth/register',
    ctaLabel: 'Tạo tài khoản ghép đôi app',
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
          <p className="text-xs font-extrabold tracking-widest uppercase text-primary">
            Cách ứng dụng điện thoại KinShield bảo vệ cả nhà
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
            Từ lúc nhận tin nhắn lạ đến khi Máy Con bấm giữ tiền.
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
        className={`${current.surface} relative overflow-hidden rounded-[2.5rem] border border-border/90 p-5 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-lg shadow-primary/[0.06] anim-page-turn`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary/10 blur-3xl anim-blob"
        />

        {/* Left: Clean Unobstructed Storybook Artwork */}
        <div className="lg:col-span-7 relative">
          <div className="relative rounded-[2rem] bg-card p-2.5 sm:p-3 border border-border shadow-md transition-transform duration-500 hover:-translate-y-1">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-background">
              <Image
                src={current.image}
                alt={current.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 620px"
                className="object-cover anim-ken-burns"
                priority={active === 0}
              />
              {active === 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-primary/20 to-transparent anim-xray-sweep"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right: Warm Picture-Book Text Column (Large, Easy to Read) */}
        <div className="lg:col-span-5 relative flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-extrabold tracking-wide uppercase text-primary">
              {current.chapter} • {current.time}
            </p>

            <h3 className="text-2xl sm:text-[1.85rem] font-extrabold font-serif text-foreground leading-snug">
              {current.title}
            </h3>

            <p className="text-base text-muted-foreground leading-relaxed">{current.story}</p>

            {/* Looping short animated illustration vignette for each chapter */}
            <ChapterMiniAnimation chapter={active} />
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
