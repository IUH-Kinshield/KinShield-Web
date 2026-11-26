'use client';

interface IllustrationProps {
  className?: string;
}

/**
 * 1. Hero Illustration: Lá chắn gia đình với vòng radar, gói tin chạy mượt
 *    và sóng âm thanh tiếng Việt kết nối Máy Mẹ ↔ Khiên ↔ Máy Con.
 */
export function HeroFamilyShieldIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 420 162"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa lá chắn gia đình kết nối máy cha mẹ và máy con"
    >
      <rect
        x="4"
        y="8"
        width="412"
        height="146"
        rx="24"
        fill="var(--card)"
        stroke="var(--border)"
        strokeWidth="1.5"
      />

      {/* Pulsing protection radar rings */}
      <circle cx="210" cy="80" r="54" stroke="var(--primary)" strokeWidth="1.4" opacity="0.35" className="anim-radar" />
      <circle cx="210" cy="80" r="46" fill="var(--accent)" opacity="0.72" />
      <circle cx="210" cy="80" r="36" fill="var(--primary)" opacity="0.1" />

      {/* Animated curved bridges */}
      <path
        id="heroLeftBridge"
        d="M114 80 C142 46, 162 46, 178 72"
        stroke="var(--primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="anim-dash"
      />
      <path
        id="heroRightBridge"
        d="M242 72 C258 46, 278 46, 306 80"
        stroke="var(--primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="anim-dash"
      />

      {/* Traveling signal packets */}
      <circle r="4.2" fill="var(--primary)">
        <animateMotion dur="2.2s" repeatCount="indefinite" path="M114 80 C142 46, 162 46, 178 72" />
      </circle>
      <circle r="4.2" fill="var(--success-foreground)">
        <animateMotion dur="2.2s" begin="0.7s" repeatCount="indefinite" path="M242 72 C258 46, 278 46, 306 80" />
      </circle>

      {/* Left Phone: Parent */}
      <g>
        <rect
          x="34"
          y="30"
          width="78"
          height="100"
          rx="16"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.9"
        />
        <rect x="61" y="37" width="24" height="4" rx="2" fill="var(--muted-foreground)" opacity="0.4" />
        {/* Animated equalizer voice bars */}
        <rect x="50" y="64" width="6" height="18" rx="3" fill="var(--primary)" opacity="0.65" className="anim-eq-bar" />
        <rect
          x="61"
          y="55"
          width="6"
          height="34"
          rx="3"
          fill="var(--primary)"
          className="anim-eq-bar"
          style={{ animationDelay: '0.18s' }}
        />
        <rect
          x="72"
          y="60"
          width="6"
          height="24"
          rx="3"
          fill="var(--primary)"
          opacity="0.85"
          className="anim-eq-bar"
          style={{ animationDelay: '0.35s' }}
        />
        <rect
          x="83"
          y="66"
          width="6"
          height="14"
          rx="3"
          fill="var(--primary)"
          opacity="0.55"
          className="anim-eq-bar"
          style={{ animationDelay: '0.5s' }}
        />
        <rect x="46" y="105" width="54" height="14" rx="7" fill="var(--accent)" />
        <text x="73" y="115" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="var(--accent-foreground)">
          MÁY MẸ
        </text>
      </g>

      {/* Center: Floating Shield + Home */}
      <g className="anim-float">
        <path
          d="M210 34 L244 47 V78 C244 102 229 118 210 126 C191 118 176 102 176 78 V47 L210 34 Z"
          fill="var(--primary)"
        />
        <path
          d="M210 42 L237 52.5 V77 C237 96 225 110 210 117 C195 110 183 96 183 77 V52.5 L210 42 Z"
          fill="#ffffff"
          opacity="0.14"
        />
        <path
          d="M195 75 L210 62 L225 75"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M201 83 L207.5 89.5 L220 76.5"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Right Phone: Guardian */}
      <g>
        <rect
          x="308"
          y="30"
          width="78"
          height="100"
          rx="16"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.9"
        />
        <rect x="335" y="37" width="24" height="4" rx="2" fill="var(--muted-foreground)" opacity="0.4" />
        <rect x="320" y="52" width="54" height="22" rx="8" fill="var(--success)" />
        <path
          d="M340 63 L345 68 L355 58"
          stroke="var(--success-foreground)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="320" y="82" width="38" height="5" rx="2.5" fill="var(--border)" />
        <rect x="320" y="91" width="48" height="5" rx="2.5" fill="var(--border)" />
        <rect x="320" y="105" width="54" height="14" rx="7" fill="var(--warning)" />
        <text x="347" y="115" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="var(--warning-foreground)">
          MÁY CON
        </text>
      </g>
    </svg>
  );
}

/**
 * 2. Lớp 01 · Soi 1 chạm X-Ray: Tia laser quét qua hóa đơn giả, VietQR & chặn .APK.
 */
export function LayerXRayIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa soi X-Ray bill giả, VietQR và đường dẫn lạ"
    >
      <rect x="6" y="8" width="228" height="108" rx="18" fill="var(--muted)" opacity="0.8" />

      {/* Fake transfer bill */}
      <rect x="26" y="20" width="90" height="82" rx="10" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <rect x="38" y="31" width="42" height="5.5" rx="2.75" fill="var(--border)" />
      <rect
        x="38"
        y="45"
        width="66"
        height="17"
        rx="5"
        fill="var(--warning)"
        stroke="var(--destructive)"
        strokeWidth="1.3"
        strokeDasharray="3 2"
        className="anim-soft-pulse"
      />
      <text x="71" y="56.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--destructive)">
        ELA 24.6x
      </text>
      <rect x="38" y="70" width="52" height="5" rx="2.5" fill="var(--border)" />
      <rect x="38" y="81" width="36" height="5" rx="2.5" fill="var(--border)" />

      {/* Animated X-Ray scanning beam sweeping vertically */}
      <g className="anim-scan-beam">
        <rect x="24" y="24" width="94" height="10" rx="5" fill="var(--primary)" opacity="0.16" />
        <line x1="24" y1="29" x2="118" y2="29" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* VietQR mini card */}
      <rect x="138" y="22" width="48" height="48" rx="10" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <rect x="146" y="30" width="12" height="12" rx="2" stroke="var(--foreground)" strokeWidth="2" />
      <rect x="166" y="30" width="12" height="12" rx="2" stroke="var(--foreground)" strokeWidth="2" />
      <rect x="146" y="50" width="12" height="12" rx="2" stroke="var(--foreground)" strokeWidth="2" />
      <rect x="166" y="50" width="5.5" height="5.5" fill="var(--primary)" />
      <rect x="173" y="57" width="5.5" height="5.5" fill="var(--primary)" />

      {/* Magnifying Glass */}
      <g className="anim-float">
        <circle cx="132" cy="68" r="22" fill="var(--accent)" fillOpacity="0.9" stroke="var(--primary)" strokeWidth="2.5" />
        <path
          d="M123 68 L129 74 L141 61"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="148" y1="84" x2="164" y2="100" stroke="var(--primary)" strokeWidth="4.2" strokeLinecap="round" />
      </g>

      {/* Block pill */}
      <rect x="172" y="82" width="52" height="22" rx="11" fill="var(--destructive)" />
      <text x="198" y="96" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
        CHẶN .APK
      </text>
    </svg>
  );
}

/**
 * 3. Lớp 02 · Giọng nói can thiệp: Sóng âm thanh chuyển động chặn lời hù dọa.
 */
export function LayerVoiceIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa giọng nói tiếng Việt can thiệp cuộc gọi lừa đảo"
    >
      <rect x="6" y="8" width="228" height="108" rx="18" fill="var(--muted)" opacity="0.8" />

      {/* Scammer pressure bubble */}
      <rect
        x="20"
        y="20"
        width="84"
        height="36"
        rx="10"
        fill="var(--card)"
        stroke="var(--destructive)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <text x="62" y="36" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="var(--destructive)">
        “Cấm kể con!”
      </text>
      <text x="62" y="48" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">
        Cô lập • Gấp 15p
      </text>

      {/* Pulsing red X */}
      <g className="anim-soft-pulse">
        <circle cx="118" cy="38" r="10.5" fill="var(--destructive)" />
        <path d="M114 34 L122 42 M122 34 L114 42" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
      </g>

      {/* Animated Speaker Emblem */}
      <circle cx="50" cy="84" r="18" fill="var(--accent)" stroke="var(--primary)" strokeWidth="1.6" />
      <path d="M43 80 V88 H47.5 L53.5 93 V75 L47.5 80 H43 Z" fill="var(--primary)" />
      <path d="M58 79 C61 82 61 86 58 89" stroke="var(--primary)" strokeWidth="1.9" strokeLinecap="round" className="anim-soft-pulse" />
      <path
        d="M62.5 75.5 C67 80 67 88 62.5 92.5"
        stroke="var(--primary)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.6"
        className="anim-soft-pulse"
        style={{ animationDelay: '0.35s' }}
      />

      {/* Warm Vietnamese Voice Banner with animated equalizer */}
      <rect x="92" y="58" width="130" height="46" rx="13" fill="var(--primary)" />
      <rect x="104" y="75" width="4" height="12" rx="2" fill="#ffffff" opacity="0.7" className="anim-eq-bar" />
      <rect
        x="111"
        y="69"
        width="4"
        height="24"
        rx="2"
        fill="#ffffff"
        className="anim-eq-bar"
        style={{ animationDelay: '0.16s' }}
      />
      <rect
        x="118"
        y="73"
        width="4"
        height="16"
        rx="2"
        fill="#ffffff"
        opacity="0.88"
        className="anim-eq-bar"
        style={{ animationDelay: '0.32s' }}
      />
      <text x="130" y="77" fontSize="8.6" fontWeight="800" fill="#ffffff">
        Giọng Việt ấm áp
      </text>
      <text x="130" y="91" fontSize="7.6" fill="#ffffff" opacity="0.9">
        “Cô chú dừng lại nhé!”
      </text>
    </svg>
  );
}

/**
 * 4. Lớp 03 · Hạ nhiệt 3 phút & Con đồng duyệt: Đồng hồ đếm vòng xoay + gói tin SOS.
 */
export function LayerCoSignIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 380 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa giữ tạm 180 giây và đồng duyệt từ máy con"
    >
      <rect
        x="2"
        y="6"
        width="376"
        height="116"
        rx="20"
        fill="rgba(255,255,255,0.05)"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.2"
      />

      {/* Left card: Held transfer */}
      <rect x="18" y="24" width="106" height="80" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
      <text x="71" y="44" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#d4d4d8">
        LỆNH CHUYỂN
      </text>
      <text x="71" y="66" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
        50.000.000₫
      </text>
      <rect x="31" y="77" width="80" height="16" rx="8" fill="var(--primary)" opacity="0.92" />
      <text x="71" y="88" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#ffffff">
        TẠM ĐÓNG BĂNG
      </text>

      {/* Connector 1 + traveling packet */}
      <path d="M126 64 H152" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" className="anim-dash" />
      <circle r="3.6" fill="var(--primary)">
        <animateMotion dur="1.8s" repeatCount="indefinite" path="M126 64 L152 64" />
      </circle>

      {/* Center: Animated 180s Timer */}
      <circle cx="190" cy="64" r="35" fill="#ffffff" />
      <circle cx="190" cy="64" r="28" stroke="#e4e4e7" strokeWidth="3" />
      <circle
        cx="190"
        cy="64"
        r="28"
        stroke="var(--primary)"
        strokeWidth="3.2"
        strokeLinecap="round"
        transform="rotate(-90 190 64)"
        className="anim-timer-ring"
      />
      <text x="190" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#18181b">
        180s
      </text>
      <text x="190" y="74" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="var(--primary)">
        HẠ NHIỆT
      </text>

      {/* Connector 2 + traveling packet */}
      <path d="M228 64 H254" stroke="#86efac" strokeWidth="2" strokeLinecap="round" className="anim-dash" />
      <circle r="3.6" fill="#86efac">
        <animateMotion dur="1.8s" begin="0.6s" repeatCount="indefinite" path="M228 64 L254 64" />
      </circle>

      {/* Right card: Guardian action */}
      <rect x="256" y="24" width="106" height="80" rx="14" fill="#ffffff" />
      <text x="309" y="43" textAnchor="middle" fontSize="8" fontWeight="800" fill="#18181b">
        MÁY CON DUYỆT
      </text>
      <text x="309" y="56" textAnchor="middle" fontSize="7.4" fill="#64676e">
        Ẩn 100% lời thoại
      </text>
      <rect x="268" y="67" width="39" height="23" rx="7" fill="var(--destructive)" />
      <text x="287.5" y="81.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
        CHẶN
      </text>
      <rect x="311" y="67" width="39" height="23" rx="7" fill="#f4f3f0" stroke="#e7e5e0" />
      <text x="330.5" y="81.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#18181b">
        DUYỆT
      </text>
    </svg>
  );
}

/**
 * 5. Minh họa 4 Kịch bản Lừa Đảo Phổ Biến VN (cho dải Scenario Illustrations trên Trang chủ).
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
        {/* Fake audio waveform */}
        <rect x="16" y="18" width="66" height="60" rx="10" fill="var(--card)" stroke="var(--destructive)" strokeDasharray="3 2" />
        <text x="49" y="34" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--destructive)">GIẢ GIỌNG</text>
        <rect x="30" y="46" width="4" height="12" rx="2" fill="var(--destructive)" className="anim-eq-bar" />
        <rect x="38" y="41" width="4" height="22" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.15s' }} />
        <rect x="46" y="44" width="4" height="16" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.3s' }} />
        <rect x="54" y="42" width="4" height="20" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.45s' }} />
        <rect x="62" y="47" width="4" height="10" rx="2" fill="var(--destructive)" className="anim-eq-bar" style={{ animationDelay: '0.6s' }} />
        <path d="M84 48 H98" stroke="var(--primary)" strokeWidth="1.8" className="anim-dash" />
        {/* Real child verify */}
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
        {/* 6 OTP boxes */}
        {[24, 34, 44, 54, 64, 74].map((x) => (
          <rect key={x} x={x} y="43" width="7.5" height="11" rx="2" fill="var(--warning)" stroke="var(--warning-foreground)" strokeWidth="0.9" />
        ))}
        <text x="54" y="68" textAnchor="middle" fontSize="6.8" fill="var(--destructive)" fontWeight="700">m0mo-huygoi.xyz</text>
        {/* Shield Stop */}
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
      {/* Blocked APK file */}
      <rect x="16" y="18" width="58" height="60" rx="10" fill="var(--card)" stroke="var(--destructive)" strokeWidth="1.4" />
      <text x="45" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--destructive)">.APK</text>
      <text x="45" y="55" textAnchor="middle" fontSize="6.8" fill="var(--muted-foreground)">VNeID giả</text>
      <line x1="22" y1="24" x2="68" y2="72" stroke="var(--destructive)" strokeWidth="2" strokeLinecap="round" className="anim-soft-pulse" />
      {/* 3-Layer Stack */}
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
 * 6. Minh họa động theo từng nhóm người dùng (Cha Mẹ / Con Cái / MoMo).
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
        {/* Pulsing speaker */}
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
        {/* Left: hidden transcript */}
        <rect x="20" y="34" width="70" height="88" rx="13" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
        <text x="55" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted-foreground)">Lời thoại</text>
        <rect x="30" y="65" width="50" height="6" rx="3" fill="var(--border)" />
        <rect x="30" y="77" width="36" height="6" rx="3" fill="var(--border)" />
        <rect x="28" y="96" width="54" height="16" rx="8" fill="var(--success)" />
        <text x="55" y="106.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="var(--success-foreground)">Ẩn 100%</text>
        {/* Right: SOS summary */}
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
 * 7. Minh họa kết trang (Closing CTA): Gia đình bình yên với 2 điện thoại đã bảo vệ.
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
      {/* Left badge */}
      <rect x="14" y="28" width="66" height="40" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="47" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--primary)">MÁY MẸ</text>
      <text x="47" y="58" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">Đang bảo vệ</text>
      {/* Center emblem */}
      <g className="anim-float">
        <circle cx="160" cy="48" r="26" fill="var(--primary)" />
        <path d="M150 48 L157 55 L171 41" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Right badge */}
      <rect x="240" y="28" width="66" height="40" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="273" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--success-foreground)">MÁY CON</text>
      <text x="273" y="58" textAnchor="middle" fontSize="7" fill="var(--muted-foreground)">An tâm 24/7</text>
    </svg>
  );
}

/**
 * 8. Minh họa Phòng Lab (/lab): Chuyển động theo chế độ Cuộc gọi hoặc Soi X-Ray.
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

/**
 * 9. Minh họa trang Đăng nhập / Đăng ký: Không gian bình yên với vòng radar bảo vệ.
 */
export function AuthFamilyIllustration({ className = 'w-full max-w-md h-auto' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 420 206"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa bảo vệ tài khoản gia đình KinShield"
    >
      <rect x="4" y="6" width="412" height="194" rx="28" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
      <circle cx="210" cy="103" r="68" stroke="var(--primary)" strokeWidth="1.4" opacity="0.32" className="anim-radar" />
      <circle cx="210" cy="103" r="60" fill="var(--accent)" opacity="0.68" />
      <circle cx="210" cy="103" r="44" fill="var(--primary)" opacity="0.1" />

      {/* Connecting curves */}
      <path d="M140 70 C158 70, 162 84, 172 90" stroke="var(--border)" strokeWidth="1.5" className="anim-dash" />
      <path d="M140 136 C158 136, 162 122, 172 116" stroke="var(--border)" strokeWidth="1.5" className="anim-dash" />
      <path d="M280 70 C262 70, 258 84, 248 90" stroke="var(--border)" strokeWidth="1.5" className="anim-dash" />
      <path d="M280 136 C262 136, 258 122, 248 116" stroke="var(--border)" strokeWidth="1.5" className="anim-dash" />

      {/* Left top: X-Ray */}
      <rect x="24" y="44" width="116" height="52" rx="14" fill="var(--background)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="38" y="66" fontSize="8" fontWeight="800" fill="var(--primary)">LỚP 1 • X-RAY</text>
      <text x="38" y="82" fontSize="9.5" fontWeight="700" fill="var(--foreground)">Soi Link &amp; Bill</text>

      {/* Left bottom: Privacy */}
      <rect x="24" y="110" width="116" height="50" rx="14" fill="var(--success)" />
      <text x="38" y="131" fontSize="8" fontWeight="800" fill="var(--success-foreground)">RIÊNG TƯ 100%</text>
      <text x="38" y="147" fontSize="9" fontWeight="600" fill="var(--foreground)">Không nghe lén</text>

      {/* Center Shield */}
      <g className="anim-float">
        <path
          d="M210 48 L252 64 V104 C252 132 234 152 210 162 C186 152 168 132 168 104 V64 L210 48 Z"
          fill="var(--primary)"
        />
        <path d="M192 100 L210 84 L228 100" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M199 111 L207 119 L222 103" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Right top: Voice */}
      <rect x="280" y="44" width="116" height="52" rx="14" fill="var(--background)" stroke="var(--border)" strokeWidth="1.4" />
      <text x="294" y="66" fontSize="8" fontWeight="800" fill="var(--warning-foreground)">LỚP 2 • VOICE</text>
      <text x="294" y="82" fontSize="9.5" fontWeight="700" fill="var(--foreground)">Nhắc giọng Việt</text>

      {/* Right bottom: Co-Sign */}
      <rect x="280" y="110" width="116" height="50" rx="14" fill="var(--warning)" />
      <text x="294" y="131" fontSize="8" fontWeight="800" fill="var(--warning-foreground)">LỚP 3 • 180 GIÂY</text>
      <text x="294" y="147" fontSize="9" fontWeight="600" fill="var(--foreground)">Con đồng duyệt</text>
    </svg>
  );
}
