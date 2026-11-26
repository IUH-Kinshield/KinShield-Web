'use client';

interface ChapterMiniAnimationProps {
  chapter: number;
}

export function ChapterMiniAnimation({ chapter }: ChapterMiniAnimationProps) {
  if (chapter === 0) {
    return (
      <div className="rounded-2xl bg-card/90 border border-border p-3 flex items-center gap-3.5 anim-fade-up">
        <svg
          viewBox="0 0 112 72"
          className="w-28 h-[72px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          {/* Mini Bill / QR paper card */}
          <rect x="14" y="10" width="52" height="54" rx="10" fill="#FFFBF5" stroke="#E5D8CA" strokeWidth="2" />
          <rect x="22" y="18" width="22" height="5" rx="2.5" fill="#E5D8CA" />
          <rect x="22" y="27" width="34" height="4" rx="2" fill="#EFE5DA" />
          {/* Tampered amount bar highlighted softly */}
          <rect x="22" y="36" width="26" height="8" rx="4" fill="#FDEBF3" stroke="#C82775" strokeWidth="1.5" />
          <rect x="22" y="49" width="18" height="4" rx="2" fill="#EFE5DA" />

          {/* Sweeping pink laser scan line */}
          <line
            x1="18"
            y1="16"
            x2="62"
            y2="16"
            stroke="#C82775"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="anim-mini-scan"
          />

          {/* Gliding magnifying glass */}
          <g className="anim-mini-loupe">
            <circle cx="62" cy="36" r="14" fill="#FFF0F6" fillOpacity="0.82" stroke="#C82775" strokeWidth="3" />
            <circle cx="57" cy="31" r="3" fill="#FFFFFF" opacity="0.9" />
            <line x1="72" y1="46" x2="82" y2="56" stroke="#C82775" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Animated green safe check shield popping on right */}
          <g className="anim-mini-pop">
            <circle cx="94" cy="24" r="12" fill="#EAF8F0" stroke="#1B6B42" strokeWidth="2" />
            <path
              d="M89 24l3.5 3.5L99.5 20"
              fill="none"
              stroke="#1B6B42"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        <div className="space-y-0.5 text-xs">
          <p className="font-extrabold text-foreground">Kính lúp X-Ray đang soi ảnh bill</p>
          <p className="text-muted-foreground leading-snug">
            Phát hiện vùng sửa số tiền &amp; bóc đúng STK thật từ mã QR
          </p>
        </div>
      </div>
    );
  }

  if (chapter === 1) {
    return (
      <div className="rounded-2xl bg-card/90 border border-border p-3 flex items-center gap-3.5 anim-fade-up">
        <svg
          viewBox="0 0 112 72"
          className="w-28 h-[72px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          {/* Expanding gentle rose voice ripples */}
          <circle cx="38" cy="36" r="16" fill="none" stroke="#C82775" strokeWidth="2" className="anim-radar" />
          <circle
            cx="38"
            cy="36"
            r="16"
            fill="none"
            stroke="#C82775"
            strokeWidth="1.5"
            className="anim-radar"
            style={{ animationDelay: '0.9s' }}
          />

          {/* Friendly glowing shield speaker */}
          <g className="anim-heartbeat" style={{ transformOrigin: '38px 36px' }}>
            <circle cx="38" cy="36" r="16" fill="#C82775" />
            <path
              d="M32 33h4l5-4v14l-5-4h-4v-6z"
              fill="#FFFFFF"
            />
            <path
              d="M44 32c2 2 2 6 0 8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Animated voice wave equalizer bars */}
          <g transform="translate(64, 22)">
            <rect x="0" y="6" width="5" height="16" rx="2.5" fill="#C82775" className="anim-eq-bar" />
            <rect x="9" y="2" width="5" height="24" rx="2.5" fill="#E54D96" className="anim-eq-bar" style={{ animationDelay: '0.15s' }} />
            <rect x="18" y="8" width="5" height="12" rx="2.5" fill="#F59E0B" className="anim-eq-bar" style={{ animationDelay: '0.3s' }} />
            <rect x="27" y="4" width="5" height="20" rx="2.5" fill="#C82775" className="anim-eq-bar" style={{ animationDelay: '0.45s' }} />
          </g>
        </svg>

        <div className="space-y-0.5 text-xs">
          <p className="font-extrabold text-foreground">“Bác bình tĩnh, đừng đọc OTP nhé!”</p>
          <p className="text-muted-foreground leading-snug">
            Giọng nữ tiếng Việt phát trực tiếp từ loa điện thoại
          </p>
        </div>
      </div>
    );
  }

  if (chapter === 2) {
    return (
      <div className="rounded-2xl bg-card/90 border border-border p-3 flex items-center gap-3.5 anim-fade-up">
        <svg
          viewBox="0 0 112 72"
          className="w-28 h-[72px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          {/* Left Phone (Máy Ba Mẹ) */}
          <rect x="8" y="18" width="24" height="40" rx="6" fill="#FFFBF5" stroke="#2C2427" strokeWidth="2.2" />
          <rect x="13" y="25" width="14" height="16" rx="3" fill="#FFF6E4" />
          <circle cx="20" cy="52" r="2" fill="#C82775" />

          {/* Right Phone (Máy Con) */}
          <rect x="80" y="18" width="24" height="40" rx="6" fill="#FFFBF5" stroke="#2C2427" strokeWidth="2.2" />
          <rect x="85" y="25" width="14" height="16" rx="3" fill="#EAF8F0" />
          <path d="M89 33l2.5 2.5L96 31" fill="none" stroke="#1B6B42" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="92" cy="52" r="2" fill="#1B6B42" />

          {/* Animated arched light bridge between phones */}
          <path
            d="M32 32 C48 12, 64 12, 80 32"
            fill="none"
            stroke="#C82775"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="anim-dash"
          />

          {/* Floating heart shield at top of bridge */}
          <g className="anim-float">
            <circle cx="56" cy="21" r="10" fill="#FFF0F6" stroke="#C82775" strokeWidth="2" />
            <path
              d="M56 26.2l-4.2-3.8a2.7 2.7 0 0 1 3.8-3.8l.4.4.4-.4a2.7 2.7 0 0 1 3.8 3.8L56 26.2z"
              fill="#C82775"
            />
          </g>
        </svg>

        <div className="flex-1 space-y-1.5 text-xs">
          <div className="flex items-center justify-between font-extrabold">
            <span className="text-foreground">Cầu nối Máy Ba ↔ Máy Con</span>
            <span className="font-mono text-primary">180s</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full w-full rounded-full bg-primary anim-cooldown-bar" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-card/90 border border-border p-3 flex items-center gap-3.5 anim-fade-up">
      <svg
        viewBox="0 0 112 72"
        className="w-28 h-[72px] shrink-0 overflow-visible"
        aria-hidden="true"
      >
        {/* Soft glowing protective halo around Vietnamese home */}
        <circle cx="56" cy="40" r="28" fill="#FFF0F6" className="anim-soft-pulse" />

        {/* Cozy red-roof Vietnamese home */}
        <path d="M30 40 L56 18 L82 40 Z" fill="#C82775" />
        <rect x="37" y="40" width="38" height="24" rx="4" fill="#FFFBF5" stroke="#E5D8CA" strokeWidth="2" />
        <rect x="50" y="47" width="12" height="17" rx="3" fill="#FFF6E4" stroke="#D97706" strokeWidth="1.5" />
        <circle cx="43" cy="49" r="3" fill="#FDEBF3" />
        <circle cx="69" cy="49" r="3" fill="#FDEBF3" />

        {/* Floating mini hearts rising gently above home */}
        <path
          d="M56 15l-3.2-2.9a2.1 2.1 0 0 1 3-3l.2.3.2-.3a2.1 2.1 0 0 1 3 3L56 15z"
          fill="#C82775"
          className="anim-mini-heart"
        />
        <circle cx="24" cy="22" r="2.5" fill="#F59E0B" className="anim-twinkle" />
        <circle cx="88" cy="24" r="2.5" fill="#C82775" className="anim-twinkle" style={{ animationDelay: '1.1s' }} />
      </svg>

      <div className="space-y-0.5 text-xs">
        <p className="font-extrabold text-foreground">Mái ấm luôn được che chở dịu dàng</p>
        <p className="text-muted-foreground leading-snug">
          Ghép đôi bằng mã 6 số • Riêng tư tuyệt đối cho cả nhà
        </p>
      </div>
    </div>
  );
}
