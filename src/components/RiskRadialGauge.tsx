'use client';

import type { RiskLevel } from '@/lib/kinshield-types';

interface RiskRadialGaugeProps {
  score: number;
  level: RiskLevel;
}

export function RiskRadialGauge({ score, level }: RiskRadialGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 75
      ? 'var(--destructive)'
      : clamped >= 55
        ? 'var(--warning-foreground)'
        : 'var(--success-foreground)';

  const pillClass =
    level === 'LOCKDOWN' || level === 'BLOCK'
      ? 'bg-destructive/10 text-destructive border-destructive/25'
      : level === 'WARN'
        ? 'bg-warning text-warning-foreground border-warning-foreground/40'
        : 'bg-success text-success-foreground border-success-foreground/25';

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className="text-3xl font-extrabold font-mono tabular-nums leading-none"
            style={{ color: strokeColor }}
          >
            {clamped}
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground mt-1">/ 100</span>
        </div>
      </div>

      <div className="space-y-2 min-w-0">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${pillClass}`}
        >
          {level}
        </span>
        <div className="text-xs text-muted-foreground leading-relaxed">
          {clamped >= 90
            ? 'Xác định thao túng chí mạng — đã kích hoạt đóng băng & báo Con.'
            : clamped >= 75
              ? 'Nguy cơ mất tiền rất cao — phát giọng nói cảnh báo ngay.'
              : clamped >= 55
                ? 'Phát hiện dấu hiệu khả nghi — gợi ý câu hỏi kiểm chứng.'
                : 'Luồng hội thoại đang ở trạng thái an toàn.'}
        </div>
      </div>
    </div>
  );
}
