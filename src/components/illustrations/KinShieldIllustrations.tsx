'use client';

interface IllustrationProps {
  className?: string;
}

/**
 * 1. Minh họa 4 Kịch bản Lừa Đảo Phổ Biến VN (cho dải Scenario Illustrations trên Trang chủ).
 */
export function ScamScenarioIllustration({
  scenario,
  className = 'w-full h-auto',
}: IllustrationProps & { scenario: 'bill' | 'deepvoice' | 'shipper' | 'police' }) {
  if (scenario === 'bill') {
    return (
      <svg viewBox="0 0 180 96" fill="none" className={className} role="img" aria-label="Minh họa chặn Bill giả và Quishing QR">
        <rect x="4" y="4" width="172" height="88" rx="14" fill="var(--muted)" />
        <rect x="20" y="14" width="66" height="68" rx="8" fill="var(--card)" stroke="var(--border)" strokeWidth="1.3" />
        <rect x="29" y="24" width="36" height="5" rx="2.5" fill="var(--border)" />
        <rect x="29" y="36" width="48" height="14" rx="4" fill="var(--warning)" stroke="var(--destructive)" strokeDasharray="3 2" />
        <text x="53" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--destructive)">SỬA BILL</text>
        <rect x="29" y="58" width="38" height="4.5" rx="2.2" fill="var(--border)" />
        <g className="anim-scan-beam">
          <line x1="18" y1="20" x2="88" y2="20" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
        </g>
        <rect x="102" y="18" width="58" height="60" rx="10" fill="var(--card)" stroke="var(--primary)" strokeWidth="1.4" />
        <text x="131" y="38" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--primary)">LỚP 1</text>
        <text x="131" y="52" textAnchor="middle" fontSize="7.2" fill="var(--muted-foreground)">ELA + EXIF</text>
        <rect x="111" y="60" width="40" height="12" rx="6" fill="var(--success)" />
        <text x="131" y="68.5" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="var(--success-foreground)">CHẶN 87đ</text>
      </svg>
    );
  }

  if (scenario === 'deepvoice') {
    return (
      <svg viewBox="0 0 180 96" fill="none" className={className} role="img" aria-label="Minh họa chặn DeepVoice giả con tai nạn">
        <rect x="4" y="4" width="172" height="88" rx="14" fill="var(--muted)" />
        <rect x="16" y="18" width="66" height="60" rx="10" fill="var(--card)" stroke="var(--destructive)" strokeDasharray="3 2" />
        <text x="49" y="34" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--destructive)">GIẢ GIỌNG</text>
        <rect x="30" y="46" width="4" height="12" rx="2" fill="var(--destructive)" className="anim-eq-bar" />
        <rect x="38" y="41" width="4" height="22" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.15s' }} />
        <rect x="46" y="44" width="4" height="16" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.3s' }} />
        <rect x="54" y="42" width="4" height="20" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.45s' }} />
        <rect x="62" y="47" width="4" height="10" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.6s' }} />
        <path d="M84 48 H98" stroke="var(--primary)" strokeWidth="1.8" className="anim-dash" />
        <rect x="100" y="18" width="64" height="60" rx="10" fill="var(--card)" stroke="var(--success-foreground)" strokeWidth="1.4" />
        <text x="132" y="36" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--success-foreground)">GỌI CON THẬT</text>
        <text x="132" y="50" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">Giữ 50tr / 180s</text>
        <rect x="112" y="59" width="40" height="12" rx="6" fill="var(--accent)" />
        <text x="132" y="67.5" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="var(--primary)">LỚP 2 + 3</text>
      </svg>
    );
  }

  if (scenario === 'shipper') {
    return (
      <svg viewBox="0 0 180 96" fill="none" className={className} role="img" aria-label="Minh họa chặn Shipper xin OTP">
        <rect x="4" y="4" width="172" height="88" rx="14" fill="var(--muted)" />
        <rect x="16" y="18" width="76" height="60" rx="10" fill="var(--card)" stroke="var(--border)" strokeWidth="1.3" />
        <text x="54" y="34" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--foreground)">Form lấy OTP</text>
        {[24, 34, 44, 54, 64, 74].map((x) => (
          <rect key={x} x={x} y="43" width="7.5" height="11" rx="2" fill="var(--warning)" stroke="var(--warning-foreground)" strokeWidth="0.9" />
        ))}
        <text x="54" y="68" textAnchor="middle" fontSize="6.8" fill="var(--destructive)" fontWeight="700">m0mo-huygoi.xyz</text>
        <g className="anim-float">
          <path d="M132 18 L158 28 V50 C158 66 147 76 132 82 C117 76 106 66 106 50 V28 L132 18 Z" fill="var(--primary)" />
          <text x="132" y="51" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">KHÔNG</text>
          <text x="132" y="61" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">OTP</text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 96" fill="none" className={className} role="img" aria-label="Minh họa chặn giả Công an và tệp VNeID APK">
      <rect x="4" y="4" width="172" height="88" rx="14" fill="var(--muted)" />
      <rect x="16" y="18" width="58" height="60" rx="10" fill="var(--card)" stroke="var(--destructive)" strokeWidth="1.4" />
      <text x="45" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--destructive)">.APK</text>
      <text x="45" y="55" textAnchor="middle" fontSize="6.8" fill="var(--muted-foreground)">VNeID giả</text>
      <line x1="22" y1="24" x2="68" y2="72" stroke="var(--destructive)" strokeWidth="2" strokeLinecap="round" className="anim-soft-pulse" />
      <path d="M76 48 H92" stroke="var(--primary)" strokeWidth="1.8" className="anim-dash" />
      <rect x="94" y="15" width="70" height="19" rx="6" fill="var(--accent)" />
      <text x="129" y="27.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="var(--primary)">L1 • Chặn .apk</text>
      <rect x="94" y="39" width="70" height="19" rx="6" fill="var(--warning)" />
      <text x="129" y="51.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="var(--warning-foreground)">L2 • Cắt cô lập</text>
      <rect x="94" y="63" width="70" height="19" rx="6" fill="var(--success)" />
      <text x="129" y="75.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="var(--success-foreground)">L3 • Khóa 180s</text>
    </svg>
  );
}

/**
 * 2. Minh họa động theo từng nhóm người dùng (Cha Mẹ / Con Cái / MoMo).
 */
export function AudienceIllustration({
  tab,
  className = 'w-full h-auto',
}: IllustrationProps & { tab: 'parents' | 'children' | 'momo' }) {
  if (tab === 'parents') {
    return (
      <svg viewBox="0 0 268 156" fill="none" className={className} role="img" aria-label="Giao diện chữ lớn và giọng ấm cho cha mẹ">
        <rect x="6" y="6" width="256" height="144" rx="22" fill="var(--background)" stroke="var(--border)" strokeWidth="1.5" />
        <rect x="24" y="24" width="134" height="108" rx="16" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
        <text x="38" y="48" fontSize="11.5" fontWeight="800" fill="var(--foreground)">Chữ lớn rõ ràng</text>
        <rect x="38" y="59" width="104" height="26" rx="9" fill="var(--accent)" />
        <text x="90" y="75.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--primary)">1 chạm kiểm tra</text>
        <rect x="38" y="94" width="84" height="20" rx="10" fill="var(--success)" />
        <text x="80" y="107" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--success-foreground)">An tâm giao dịch</text>
        <circle cx="208" cy="78" r="36" stroke="var(--primary)" strokeWidth="1.5" opacity="0.35" className="anim-radar" />
        <circle cx="208" cy="78" r="30" fill="var(--primary)" />
        <path d="M198 73 V83 H203.5 L211.5 90 V66 L203.5 73 H198 Z" fill="#ffffff" />
        <path d="M217 72 C221 75.5 221 80.5 217 84" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" className="anim-soft-pulse" />
      </svg>
    );
  }

  if (tab === 'children') {
    return (
      <svg viewBox="0 0 268 156" fill="none" className={className} role="img" aria-label="Tách 2 kênh bảo vệ riêng tư cho con cái">
        <rect x="6" y="6" width="256" height="144" rx="22" fill="var(--background)" stroke="var(--border)" strokeWidth="1.5" />
        <line x1="134" y1="20" x2="134" y2="136" stroke="var(--primary)" strokeWidth="2" className="anim-dash" />
        <rect x="100" y="66" width="68" height="24" rx="12" fill="var(--primary)" />
        <text x="134" y="81" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">RIÊNG TƯ</text>
        <rect x="20" y="34" width="70" height="88" rx="13" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
        <text x="55" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted-foreground)">Lời thoại</text>
        <rect x="30" y="65" width="50" height="6" rx="3" fill="var(--border)" />
        <rect x="30" y="77" width="36" height="6" rx="3" fill="var(--border)" />
        <rect x="28" y="96" width="54" height="16" rx="8" fill="var(--success)" />
        <text x="55" y="106.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="var(--success-foreground)">Ẩn 100%</text>
        <rect x="178" y="34" width="70" height="88" rx="13" fill="var(--card)" stroke="var(--primary)" strokeWidth="1.5" />
        <text x="213" y="54" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--primary)">Thẻ SOS</text>
        <text x="213" y="74" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--foreground)">50tr • 94đ</text>
        <rect x="188" y="88" width="50" height="20" rx="7" fill="var(--destructive)" className="anim-soft-pulse" />
        <text x="213" y="101" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">CHẶN</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 268 156" fill="none" className={className} role="img" aria-label="Hệ sinh thái khiên bảo vệ nhiều gia đình trên MoMo">
      <rect x="6" y="6" width="256" height="144" rx="22" fill="var(--background)" stroke="var(--border)" strokeWidth="1.5" />
      <circle cx="134" cy="78" r="40" stroke="var(--primary)" strokeWidth="1.3" opacity="0.35" className="anim-radar" />
      <circle cx="134" cy="78" r="32" fill="var(--accent)" stroke="var(--primary)" strokeWidth="2" />
      <text x="134" y="75" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--primary)">MoMo</text>
      <text x="134" y="88" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="var(--accent-foreground)">SDK 3 LỚP</text>
      {[
        { cx: 52, cy: 44, lbl: 'Lọc <50ms', path: 'M52 44 L134 78' },
        { cx: 216, cy: 44, lbl: 'Qdrant VN', path: 'M216 44 L134 78' },
        { cx: 52, cy: 112, lbl: 'Voice TTS', path: 'M52 112 L134 78' },
        { cx: 216, cy: 112, lbl: 'Co-Sign', path: 'M216 112 L134 78' },
      ].map((n, i) => (
        <g key={n.lbl}>
          <line x1={n.cx} y1={n.cy} x2="134" y2="78" stroke="var(--border)" strokeWidth="1.5" />
          <circle r="3" fill="var(--primary)">
            <animateMotion dur="2.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" path={n.path} />
          </circle>
          <rect x={n.cx - 33} y={n.cy - 13} width="66" height="26" rx="13" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
          <text x={n.cx} y={n.cy + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--foreground)">
            {n.lbl}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * 3. Minh họa kết trang (Closing CTA): Gia đình bình yên với 2 điện thoại đã bảo vệ.
 */
export function ClosingFamilyCtaIllustration({ className = 'w-full max-w-sm mx-auto h-auto' }: IllustrationProps) {
  return (
    <svg viewBox="0 0 320 96" fill="none" className={className} role="img" aria-label="Gia đình bình yên cùng KinShield">
      <circle cx="160" cy="48" r="36" stroke="var(--primary)" strokeWidth="1.3" opacity="0.35" className="anim-radar" />
      <path d="M56 48 H120" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" className="anim-dash" />
      <path d="M200 48 H264" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" className="anim-dash" />
      <circle r="3.5" fill="var(--primary)">
        <animateMotion dur="2.1s" repeatCount="indefinite" path="M56 48 L120 48" />
      </circle>
      <circle r="3.5" fill="var(--success-foreground)">
        <animateMotion dur="2.1s" begin="0.6s" repeatCount="indefinite" path="M200 48 L264 48" />
      </circle>
      <rect x="14" y="28" width="66" height="40" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="47" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--primary)">MÁY MẸ</text>
      <text x="47" y="58" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">Đang bảo vệ</text>
      <g className="anim-float">
        <circle cx="160" cy="48" r="26" fill="var(--primary)" />
        <path d="M150 48 L157 55 L171 41" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <rect x="240" y="28" width="66" height="40" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="273" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--success-foreground)">MÁY CON</text>
      <text x="273" y="58" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">An tâm 24/7</text>
    </svg>
  );
}

/**
 * 4. Minh họa Phòng Lab (/lab): Chuyển động theo chế độ Cuộc gọi hoặc Soi X-Ray.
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
