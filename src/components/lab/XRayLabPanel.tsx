'use client';

import Link from 'next/link';
import { useEffect, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Loader2,
  PhoneCall,
  QrCode,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { getApiErrorMessage } from '@/lib/api/api-error';
import { apiClient } from '@/lib/api/client';
import type { RiskLevel } from '@/lib/kinshield-types';
import { playVoiceWarning } from '@/lib/tts-player';

interface XRayAgentFinding {
  agent: string;
  status: string;
  score: number;
  detail: string;
}

interface XRayVietQr {
  aid: string;
  bankBin: string;
  bankName: string;
  accountNumber: string;
  amountVnd: number | null;
  purpose: string;
  crcValid: boolean | null;
  isDynamic: boolean;
}

interface XRayAnalysisResponse {
  riskScore: number;
  level: RiskLevel;
  scamCategory: string;
  verdict: string;
  elderlyVoiceScript: string;
  recommendedActions: string[];
  findings: XRayAgentFinding[];
  tier1Signals: {
    riskScore: number;
    flags: string[];
    vietQr: XRayVietQr | null;
  };
  engine: string;
  analyzedAt: string;
}

type AllowedMime = 'image/jpeg' | 'image/png' | 'image/webp';

interface XRayLabPanelProps {
  onOpenCallTab: () => void;
}

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

interface Tier1Preview {
  flags: string[];
  hasHotRisk: boolean;
  summary: string;
}

function runInstantTier1Check(input: {
  text: string;
  url: string;
  hasImage: boolean;
}): Tier1Preview {
  const combined = `${input.text} ${input.url}`.toLowerCase();
  const flags: string[] = [];

  if (/\.apk\b|dichvucong|vneid/i.test(combined)) {
    flags.push('Nghi dấu hiệu tệp cài đặt .apk hoặc giả mạo VNeID');
  }
  if (/otp|mật khẩu|mat khau|6 số|6 so|mã pin|ma pin/i.test(combined)) {
    flags.push('Phát hiện từ khóa yêu cầu mã OTP hoặc mật khẩu');
  }
  if (/\.(xyz|top|tk|vip|buzz|icu)\b|m0mo|evn-|nhantien/i.test(combined)) {
    flags.push('Đường dẫn có đuôi tên miền hoặc ký tự khả nghi');
  }
  if (/000201\d{10,}/.test(combined)) {
    flags.push('Nhận diện chuỗi mã VietQR — đang kiểm tra toàn vẹn CRC-16');
  }

  const hasHotRisk = flags.some((flag) => !flag.startsWith('Nhận diện chuỗi mã'));
  if (flags.length > 0) {
    return {
      flags: flags.slice(0, 2),
      hasHotRisk,
      summary: hasHotRisk
        ? 'Phát hiện dấu hiệu đáng ngờ ngay ở tầng lọc nhanh'
        : flags[0],
    };
  }

  return {
    flags: [],
    hasHotRisk: false,
    summary: input.hasImage
      ? 'Đã tiếp nhận ảnh — chuyển sang Tầng 2 đọc chữ & soi chỉnh sửa'
      : 'Chưa thấy từ khóa nguy hiểm rõ rệt — đang soi sâu ở Tầng 2',
  };
}

function getTier2Steps(hasImage: boolean): readonly string[] {
  return hasImage
    ? [
        'Đọc chữ trên ảnh & soi dấu vết chỉnh sửa (ELA)',
        'Đối chiếu 22 kịch bản lừa đảo Việt Nam',
        'AI đang tổng hợp mức cảnh báo cho gia đình',
      ]
    : [
        'Kiểm tra đường dẫn & giải mã VietQR',
        'Đối chiếu 22 kịch bản lừa đảo Việt Nam',
        'AI đang tổng hợp mức cảnh báo cho gia đình',
      ];
}

function normalizeMime(mime: string): AllowedMime {
  if (mime === 'image/png') return 'image/png';
  if (mime === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

function readFileAsBase64(file: File): Promise<{ base64: string; preview: string; mime: AllowedMime }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Định dạng ảnh không hợp lệ.'));
        return;
      }
      resolve({
        base64: dataUrl.slice(commaIdx + 1),
        preview: dataUrl,
        mime: normalizeMime(file.type),
      });
    };
    reader.readAsDataURL(file);
  });
}

export function XRayLabPanel({ onOpenCallTab }: XRayLabPanelProps) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [imageName, setImageName] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<AllowedMime>('image/jpeg');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [tier1Preview, setTier1Preview] = useState<Tier1Preview | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [result, setResult] = useState<XRayAnalysisResponse | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = Boolean(text.trim() || url.trim() || imageBase64);

  useEffect(() => {
    if (!scanning) return;
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      setElapsedMs(Math.round(performance.now() - startedAt));
    }, 150);
    return () => window.clearInterval(timer);
  }, [scanning]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Ảnh vượt quá 4MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }

    try {
      const encoded = await readFileAsBase64(file);
      setImageName(file.name);
      setImageBase64(encoded.base64);
      setImageMime(encoded.mime);
      setImagePreview(encoded.preview);
      setError(null);
      setResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xử lý được ảnh.');
    }
  };

  const clearImage = () => {
    setImageName(null);
    setImageBase64(null);
    setImagePreview(null);
  };

  const runScan = async () => {
    if (!canSubmit || scanning) return;
    setTier1Preview(
      runInstantTier1Check({
        text: text.trim(),
        url: url.trim(),
        hasImage: Boolean(imageBase64),
      }),
    );
    setResult(null);
    setElapsedMs(0);
    setScanning(true);
    setError(null);
    const startedAt = performance.now();

    try {
      const { data } = await apiClient.post<XRayAnalysisResponse>('/xray/analyze', {
        text: text.trim() || undefined,
        url: url.trim() || undefined,
        imageBase64: imageBase64 ?? undefined,
        imageMime: imageBase64 ? imageMime : undefined,
      });
      setLatencyMs(Math.round(performance.now() - startedAt));
      setResult(data);
      setShowDetails(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setText('');
    setUrl('');
    clearImage();
    setTier1Preview(null);
    setResult(null);
    setError(null);
    setLatencyMs(null);
    setElapsedMs(0);
  };

  const tier2Progress = Math.min(94, Math.round(18 + 76 * (1 - Math.exp(-elapsedMs / 5000))));
  const activeTier2Step = elapsedMs < 2400 ? 0 : elapsedMs < 5500 ? 1 : 2;
  const tier2Steps = getTier2Steps(Boolean(imageBase64));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Input Panel */}
      <div className="lg:col-span-5 workspace-card rounded-2xl p-5 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Ảnh biên lai / Mã QR / Ảnh chụp chat
            </span>
            {imagePreview && (
              <button
                type="button"
                onClick={clearImage}
                className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                Gỡ ảnh
              </button>
            )}
          </div>
          <label className="block rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-primary bg-slate-50/70 dark:bg-slate-900/50 p-4 text-center cursor-pointer transition">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => void handleFileChange(event)}
              className="hidden"
            />
            {imagePreview ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Ảnh biên lai cần kiểm tra"
                  className="max-h-40 mx-auto rounded-lg border border-slate-200 dark:border-slate-700 object-contain"
                />
                <div className="text-xs font-semibold text-primary inline-flex items-center gap-1">
                  <Upload className="size-3.5" />
                  Đổi ảnh khác ({imageName})
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 py-2">
                <ImagePlus className="size-6 mx-auto text-primary" />
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Tải ảnh biên lai chuyển khoản, ảnh chat hoặc mã QR
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  JPG, PNG hoặc WebP tối đa 4MB
                </div>
              </div>
            )}
          </label>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="xray-web-url"
            className="text-xs font-bold text-slate-700 dark:text-slate-300"
          >
            Đường link web / tệp .apk
          </label>
          <input
            id="xray-web-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="xray-web-text"
            className="text-xs font-bold text-slate-700 dark:text-slate-300"
          >
            Nội dung tin nhắn hoặc chuỗi VietQR (tùy chọn)
          </label>
          <textarea
            id="xray-web-text"
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Dán tin nhắn Zalo, SMS hoặc chuỗi mã VietQR..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void runScan()}
            disabled={!canSubmit || scanning}
            className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground font-bold text-sm shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <ScanSearch className="size-4" />
            {scanning ? 'Đang soi 2 tầng (Core + AI)...' : 'Soi X-Ray ngay'}
          </button>
          {(canSubmit || result) && (
            <button
              type="button"
              onClick={handleReset}
              className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition"
            >
              Xóa
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive font-semibold">
            {error}
          </div>
        )}
      </div>

      {/* Result Panel */}
      <div className="lg:col-span-7 workspace-card rounded-2xl p-6 min-h-[380px] flex flex-col justify-between">
        {scanning ? (
          <div className="space-y-4 anim-fade-up">
            {/* Tier 1: Instant pre-screen result */}
            {tier1Preview && (
              <div
                className={`rounded-2xl border p-4 space-y-2 ${
                  tier1Preview.hasHotRisk
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/25'
                    : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                    {tier1Preview.hasHotRisk ? (
                      <ShieldAlert className="size-4 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    Tầng 1 · Kiểm tra nhanh
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      tier1Preview.hasHotRisk
                        ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200'
                        : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-200'
                    }`}
                  >
                    {tier1Preview.hasHotRisk ? 'Có dấu hiệu nóng' : 'Xong · < 50ms'}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {tier1Preview.summary}
                </p>
                {tier1Preview.flags.length > 0 && (
                  <ul className="space-y-0.5 text-xs text-slate-700 dark:text-slate-300">
                    {tier1Preview.flags.map((flag) => (
                      <li key={flag}>• {flag}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Tier 2: Live AI progress */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Loader2 className="size-4 text-primary animate-spin" />
                  Tầng 2 · AI đang soi chuyên sâu
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {(elapsedMs / 1000).toFixed(1)}s · {tier2Progress}%
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${tier2Progress}%` }}
                />
              </div>

              <ul className="space-y-2.5 text-xs">
                {tier2Steps.map((step, index) => {
                  const done = index < activeTier2Step;
                  const active = index === activeTier2Step;
                  return (
                    <li
                      key={step}
                      className={`flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : done
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : active ? (
                        <Loader2 className="size-4 shrink-0 text-primary animate-spin" />
                      ) : (
                        <span className="size-4 shrink-0 inline-flex items-center justify-center">
                          <span className="size-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                        </span>
                      )}
                      <span>{step}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : !result ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-2.5">
            <div className="size-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-primary flex items-center justify-center">
              <Sparkles className="size-5" />
            </div>
            <h2 className="font-sans text-base font-bold text-slate-900 dark:text-white">
              Tải ảnh, dán link hoặc mã QR để kiểm tra
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Hệ thống trả về cảnh báo ngắn gọn, dễ hiểu trong vài giây.
            </p>
          </div>
        ) : (
          <div className="space-y-4 anim-fade-up">
            {/* Single unified Alert Card */}
            <div
              className={`rounded-2xl border p-5 space-y-4 ${
                result.riskScore >= 75
                  ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30'
                  : result.riskScore >= 50
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  {result.riskScore >= 50 ? (
                    <ShieldAlert
                      className={`size-5 ${
                        result.riskScore >= 75 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                  ) : (
                    <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span
                    className={`text-sm font-extrabold tracking-wide ${
                      result.riskScore >= 75
                        ? 'text-red-700 dark:text-red-300'
                        : result.riskScore >= 50
                          ? 'text-amber-800 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {result.level === 'LOCKDOWN'
                      ? 'NGUY HIỂM CAO'
                      : result.level === 'BLOCK'
                        ? 'NGUY HIỂM'
                        : result.level === 'WARN'
                          ? 'CẢNH BÁO'
                          : 'AN TOÀN'}
                  </span>
                  <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5 text-xs font-mono font-bold text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-700">
                    {result.riskScore}/100
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void playVoiceWarning(result.elderlyVoiceScript)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-primary text-xs font-semibold text-primary cursor-pointer"
                >
                  <Volume2 className="size-3.5" />
                  Nghe cảnh báo
                </button>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-950 dark:text-white leading-snug">
                  {result.verdict}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {result.elderlyVoiceScript}
                </p>
              </div>

              {result.tier1Signals.vietQr && (
                <div className="rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <QrCode className="size-3.5 text-primary" />
                    {result.tier1Signals.vietQr.bankName} · {result.tier1Signals.vietQr.accountNumber}
                    {result.tier1Signals.vietQr.amountVnd !== null
                      ? ` · ${VND_FORMATTER.format(result.tier1Signals.vietQr.amountVnd)}₫`
                      : ''}
                  </span>
                  {result.tier1Signals.vietQr.crcValid === false && (
                    <span className="rounded bg-red-100 dark:bg-red-950 px-2 py-0.5 font-bold text-red-700 dark:text-red-300">
                      CRC-16 không hợp lệ
                    </span>
                  )}
                </div>
              )}

              {result.recommendedActions.length > 0 && (
                <ul className="space-y-1 border-t border-slate-900/10 dark:border-white/10 pt-3 text-sm text-slate-800 dark:text-slate-200">
                  {result.recommendedActions.slice(0, 2).map((action) => (
                    <li key={action} className="leading-snug">
                      • {action}
                    </li>
                  ))}
                </ul>
              )}

              {result.riskScore >= 50 && (
                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/app/contacts"
                    className="inline-flex h-10 items-center gap-1.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition"
                  >
                    <PhoneCall className="size-3.5" />
                    Gọi xác minh người thân
                  </Link>
                  <button
                    type="button"
                    onClick={onOpenCallTab}
                    className="inline-flex h-10 items-center px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition"
                  >
                    Bảo vệ cuộc gọi
                  </button>
                </div>
              )}
            </div>

            {/* Collapsible technical details */}
            {result.findings.length > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <ChevronDown
                    className={`size-3.5 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                  />
                  {showDetails ? 'Ẩn chi tiết kỹ thuật' : 'Xem chi tiết kỹ thuật'}
                  {latencyMs !== null && (
                    <span className="font-mono text-[11px] opacity-75">
                      ({latencyMs}ms · {result.engine})
                    </span>
                  )}
                </button>

                {showDetails && (
                  <div className="mt-2.5 space-y-2">
                    {result.findings.map((finding) => (
                      <div
                        key={finding.agent}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {finding.agent}
                          </span>
                          <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                            {finding.score}/100
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {finding.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
