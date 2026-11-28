'use client';

import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  PhoneCall,
  QrCode,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Zap,
} from 'lucide-react';
import { RiskRadialGauge } from '@/components/RiskRadialGauge';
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
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [result, setResult] = useState<XRayAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = Boolean(text.trim() || url.trim() || imageBase64);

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
    setResult(null);
    setError(null);
    setLatencyMs(null);
  };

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
      <div className="lg:col-span-7 workspace-card rounded-2xl p-6 min-h-[430px] flex flex-col justify-between space-y-5">
        {!result ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-14 space-y-3">
            <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-primary flex items-center justify-center">
              <Sparkles className="size-6" />
            </div>
            <h2 className="font-sans text-lg font-bold text-slate-900 dark:text-white">
              Tải ảnh biên lai, dán link hoặc mã QR để kiểm tra
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Hệ thống giải mã VietQR EMVCo, kiểm tra độ nguyên vẹn CRC-16, phát hiện dấu vết sửa
              ảnh (ELA) và cảnh báo bằng tiếng Việt dễ hiểu.
            </p>
          </div>
        ) : (
          <div className="space-y-5 anim-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <RiskRadialGauge score={result.riskScore} level={result.level} />
              <div className="text-left sm:text-right space-y-1 text-xs">
                {latencyMs !== null && (
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-semibold">
                    <Zap className="size-3.5 text-primary" />
                    Thời gian soi: {latencyMs}ms
                  </div>
                )}
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Engine: {result.engine}
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl p-4 border space-y-2.5 ${
                result.riskScore >= 75
                  ? 'bg-red-50 dark:bg-red-950/35 border-red-200 dark:border-red-900'
                  : result.riskScore >= 50
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-900'
                    : 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  {result.riskScore >= 50 ? (
                    <ShieldAlert className="size-4 text-destructive" />
                  ) : (
                    <ShieldCheck className="size-4 text-emerald-600" />
                  )}
                  {result.scamCategory}
                </span>
                <button
                  type="button"
                  onClick={() => void playVoiceWarning(result.elderlyVoiceScript)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-primary text-xs font-semibold text-primary cursor-pointer"
                >
                  <Volume2 className="size-3.5" />
                  Nghe tiếng Việt
                </button>
              </div>
              <p className="text-sm font-bold text-slate-950 dark:text-white">
                {result.verdict}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                “{result.elderlyVoiceScript}”
              </p>
            </div>

            {result.tier1Signals.vietQr && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <QrCode className="size-4 text-primary" />
                    Giải mã VietQR EMVCo
                  </span>
                  {result.tier1Signals.vietQr.crcValid === false && (
                    <span className="rounded-md bg-destructive/15 px-2 py-0.5 text-[11px] font-bold text-destructive">
                      CRC-16 không hợp lệ!
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-white dark:bg-slate-950/60 rounded-lg p-3 border border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Ngân hàng</div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {result.tier1Signals.vietQr.bankName}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Số tài khoản</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      {result.tier1Signals.vietQr.accountNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Số tiền</div>
                    <div className="font-mono font-bold text-primary">
                      {result.tier1Signals.vietQr.amountVnd !== null
                        ? `${VND_FORMATTER.format(result.tier1Signals.vietQr.amountVnd)}₫`
                        : 'Tự nhập'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Nội dung</div>
                    <div className="font-semibold truncate text-slate-900 dark:text-white">
                      {result.tier1Signals.vietQr.purpose || '—'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result.recommendedActions.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Khuyến nghị hành động
                </div>
                <ul className="space-y-1 text-xs text-slate-800 dark:text-slate-200">
                  {result.recommendedActions.map((action) => (
                    <li key={action} className="flex items-start gap-2">
                      <CheckCircle2 className="size-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.findings.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Chi tiết phân tích
                </div>
                <div className="space-y-2">
                  {result.findings.map((finding) => {
                    const high = finding.score >= 75;
                    const med = finding.score >= 50 && finding.score < 75;
                    return (
                      <div
                        key={finding.agent}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {finding.agent}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-mono font-bold ${
                              high
                                ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                                : med
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {finding.status} · {finding.score}%
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {finding.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {result.riskScore >= 50 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/app/contacts"
                  className="inline-flex h-9 items-center gap-1.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition"
                >
                  <PhoneCall className="size-3.5" />
                  Gọi xác minh người thân ngay
                </Link>
                <button
                  type="button"
                  onClick={onOpenCallTab}
                  className="inline-flex h-9 items-center gap-1.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition"
                >
                  Mở Bảo vệ cuộc gọi
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
