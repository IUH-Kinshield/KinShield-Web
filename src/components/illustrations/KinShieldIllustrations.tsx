'use client';

interface IllustrationProps {
  className?: string;
}

/**
 * Minh họa động Phòng Lab (/lab): Chuyển động theo chế độ Cuộc gọi hoặc Soi X-Ray.
 */
export function LabModeBannerIllustration({
  mode,
  className = 'w-full h-auto',
}: IllustrationProps & { mode: 'call' | 'xray' }) {
  if (mode === 'xray') {
    return (
      <svg viewBox="0 0 280 76" fill="none" className={className} role="img" aria-label="Minh họa chế độ soi X-Ray">
        <rect x="2" y="4" width="276" height="68" rx="16" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
        <rect x="16" y="16" width="54" height="44" rx="8" fill="var(--muted)" stroke="var(--border)" />
        <text x="43" y="36" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--foreground)">LINK/BILL</text>
        <text x="43" y="48" textAnchor="middle" fontSize="6.8" fill="var(--muted-foreground)">VietQR</text>
        <path d="M74 38 H108" stroke="var(--primary)" strokeWidth="2" className="anim-dash" />
        <circle r="3.4" fill="var(--primary)">
          <animateMotion dur="1.6s" repeatCount="indefinite" path="M74 38 L108 38" />
        </circle>
        <rect x="110" y="16" width="68" height="44" rx="10" fill="var(--accent)" stroke="var(--primary)" strokeWidth="1.4" />
        <text x="144" y="35" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--primary)">X-RAY AI</text>
        <text x="144" y="48" textAnchor="middle" fontSize="6.8" fill="var(--accent-foreground)">ELA • RAG</text>
        <path d="M180 38 H210" stroke="var(--success-foreground)" strokeWidth="2" className="anim-dash" />
        <rect x="212" y="18" width="54" height="40" rx="10" fill="var(--success)" />
        <text x="239" y="36" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--success-foreground)">CHẶN</text>
        <text x="239" y="47" textAnchor="middle" fontSize="6.8" fill="var(--success-foreground)">&lt; 2 giây</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 76" fill="none" className={className} role="img" aria-label="Minh họa chế độ Cuộc gọi và Đồng duyệt">
      <rect x="2" y="4" width="276" height="68" rx="16" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <rect x="14" y="16" width="58" height="44" rx="9" fill="var(--muted)" stroke="var(--border)" />
      <rect x="27" y="29" width="3.5" height="14" rx="1.75" fill="var(--primary)" className="anim-eq-bar" />
      <rect x="34" y="24" width="3.5" height="24" rx="1.75" fill="var(--primary)" className="anim-eq-bar" style={{ animationDelay: '0.16s' }} />
      <rect x="41" y="27" width="3.5" height="18" rx="1.75" fill="var(--primary)" className="anim-eq-bar" style={{ animationDelay: '0.32s' }} />
      <rect x="48" y="31" width="3.5" height="10" rx="1.75" fill="var(--primary)" className="anim-eq-bar" style={{ animationDelay: '0.48s' }} />
      <path d="M74 38 H106" stroke="var(--primary)" strokeWidth="2" className="anim-dash" />
      <circle r="3.4" fill="var(--primary)">
        <animateMotion dur="1.7s" repeatCount="indefinite" path="M74 38 L106 38" />
      </circle>
      <rect x="108" y="16" width="70" height="44" rx="10" fill="var(--accent)" stroke="var(--primary)" strokeWidth="1.4" />
      <text x="143" y="35" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--primary)">VOICE AI</text>
      <text x="143" y="48" textAnchor="middle" fontSize="6.8" fill="var(--accent-foreground)">4 bước • TTS</text>
      <path d="M180 38 H208" stroke="var(--warning-foreground)" strokeWidth="2" className="anim-dash" />
      <circle r="3.4" fill="var(--warning-foreground)">
        <animateMotion dur="1.7s" begin="0.5s" repeatCount="indefinite" path="M180 38 L208 38" />
      </circle>
      <rect x="210" y="18" width="56" height="40" rx="10" fill="var(--warning)" />
      <text x="238" y="36" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--warning-foreground)">180s</text>
      <text x="238" y="47" textAnchor="middle" fontSize="6.8" fill="var(--warning-foreground)">MÁY CON</text>
    </svg>
  );
}
