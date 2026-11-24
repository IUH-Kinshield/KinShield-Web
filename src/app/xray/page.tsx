'use client';

import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  FileText,
  Home,
  ImagePlus,
  QrCode,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  Volume2,
  Zap,
} from 'lucide-react';
import { RiskRadialGauge } from '@/components/RiskRadialGauge';
import type { RiskLevel } from '@/lib/kinshield-types';
import { playVoiceWarning } from '@/lib/tts-player';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:4000';

interface VietQrInfo {
  rawPayload: string;
  isVietQr: boolean;
  bankBin: string | null;
  bankName: string | null;
  accountNumber: string | null;
  amountVnd: number | null;
  description: string | null;
  embeddedUrl: string | null;
}

interface Tier1Result {
  latencyMs: number;
  riskScore: number;
  extractedUrls: string[];
  flags: string[];
  signals: {
    hasApk: boolean;
    hasShortLink: boolean;
    hasRiskyTld: boolean;
    typosquattingTarget: string | null;
    isOfficialDomain: boolean;
    usesHttps: boolean | null;
    dnsResolved: boolean | null;
  };
  vietQr: VietQrInfo | null;
}

interface AgentFinding {
  agent: string;
  status: string;
  score: number;
  detail: string;
}

interface XRayResult {
  id: string;
  analyzedAt: string;
  risk_score: number;
  level: RiskLevel;
  scam_category: string;
  verdict: string;
  elderly_voice_script: string;
  recommended_actions: string[];
  findings: AgentFinding[];
  tier1: Tier1Result;
  engine: string;
}

interface XRaySample {
  id: string;
  label: string;
  tag: string;
  text: string;
  url?: string;
  rawQrPayload?: string;
}

const SAMPLES: XRaySample[] = [
  {
    id: 'vneid',
    label: 'Link VNeID .APK',
    tag: 'Zero-Day',
    url: 'https://dichvucong-vneid-vn.top/cap-nhat.apk',
    text: 'Tin nhắn Zalo từ "Cán bộ Công an": Anh/chị bấm https://dichvucong-vneid-vn.top/cap-nhat.apk cập nhật định danh mức 2 trong 15 phút, nếu không sẽ khóa tài khoản. Tuyệt đối không chia sẻ cho người khác.',
  },
  {
    id: 'momo',
    label: 'Web nhái m0mo',
    tag: 'Typosquat',
    url: 'https://m0mo-hoantien.xyz/nhan-qua',
    text: '[MoMo] Tài khoản nhận được 2.500.000đ tiền hoàn tri ân. Truy cập https://m0mo-hoantien.xyz/nhan-qua nhập mật khẩu và 6 số OTP trước 21h hôm nay!',
  },
  {
    id: 'vietqr',
    label: 'VietQR Cọc Trọ',
    tag: 'EMVCo QR',
    rawQrPayload:
      '00020101021238540010A00000072701240006970422011009998887770208QRIBFTTA5303704540750000005802VN62180814COC PHONG TRO16304ABCD',
    text: 'Phòng trọ giá rẻ trung tâm, nhiều người hỏi lắm em quét mã VietQR đặt cọc giữ phòng 5 triệu ngay qua https://bit.ly/coc-phong-gap-2026 nhé!',
  },
  {
    id: 'bill',
    label: 'Ảnh Bill Giả',
    tag: 'Shop / Bán hàng',
    text: 'Khách lạ gửi ảnh biên lai chuyển khoản 8.500.000đ: "Em chuyển rồi nha chị, chắc mạng chậm chưa nổi tiền, chị giao hàng gấp cho shipper đang đợi ngoài cửa giúp em với!"',
  },
];

export default function XRayPage() {
  const [text, setText] = useState(SAMPLES[0].text);
  const [url, setUrl] = useState(SAMPLES[0].url ?? '');
  const [rawQrPayload, setRawQrPayload] = useState(SAMPLES[0].rawQrPayload ?? '');
  const [activeSample, setActiveSample] = useState(SAMPLES[0].id);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<XRayResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [escalatedRoom, setEscalatedRoom] = useState<string | null>(null);

  const selectSample = (sample: XRaySample) => {
    setActiveSample(sample.id);
    setText(sample.text);
    setUrl(sample.url ?? '');
    setRawQrPayload(sample.rawQrPayload ?? '');
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    setEscalatedRoom(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setActiveSample('custom');
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const runScan = async () => {
    setScanning(true);
    setError(null);
    setEscalatedRoom(null);

    try {
      let res: Response;
      if (imageFile) {
        const form = new FormData();
        form.append('image', imageFile);
        if (text.trim()) form.append('text', text.trim());
        if (url.trim()) form.append('url', url.trim());
        if (rawQrPayload.trim()) form.append('rawQrPayload', rawQrPayload.trim());
        res = await fetch(`${API_BASE}/api/xray`, { method: 'POST', body: form });
      } else {
        res = await fetch(`${API_BASE}/api/xray`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: text.trim() || undefined,
            url: url.trim() || undefined,
            rawQrPayload: rawQrPayload.trim() || undefined,
          }),
        });
      }

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as XRayResult;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Không kết nối được KinShield-Core (:4000): ${err.message}`
          : 'Lỗi khi quét X-Ray',
      );
    } finally {
      setScanning(false);
    }
  };

  const handleEscalateToFamily = async () => {
    if (!result) return;
    try {
      const res = await fetch(`${API_BASE}/api/family/FAM-2026/escalate-xray`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scamCategory: result.scam_category,
          riskScore: result.risk_score,
          verdict: result.verdict,
          voiceWarningScript: result.elderly_voice_script,
          targetAccount:
            result.tier1.vietQr?.accountNumber ??
            result.tier1.extractedUrls[0] ??
            'Nội dung nghi vấn X-Ray',
          amountVnd: result.tier1.vietQr?.amountVnd ?? 10_000_000,
        }),
      });
      if (res.ok) {
        setEscalatedRoom('FAM-2026');
      }
    } catch {
      setError('Không gửi được báo động sang phòng FAM-2026');
    }
  };

  return (
    <div className="min-h-screen viet-craft-bg text-[#1E2229] pb-16">
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#F9F6F0]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] transition"
              title="Trang chủ"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Home className="w-4 h-4 text-[#264673]" />
              <span>KinShield</span>
              <span className="text-[#C85A32]">• Soi X-Ray Zero-Day</span>
            </div>
          </div>

          <nav className="flex items-center gap-2 text-xs font-bold">
            <Link
              href="/family"
              className="px-3 py-1.5 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] transition"
            >
              Phòng Gia Đình
            </Link>
            <Link
              href="/report"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Biên Bản PDF
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 pt-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest text-[#C85A32]">
              Lớp 01 • Kiểm Tra 1 Chạm Không Cần Blacklist
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2229]">
              Soi tin nhắn, mã VietQR &amp; đường link lạ.
            </h1>
          </div>
          <div className="text-xs font-mono text-[#5A616D]">
            Tầng 1 (&lt;50ms) + 4 AI Agents
          </div>
        </div>

        {/* 4 Quick Samples */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              onClick={() => selectSample(s)}
              className={`text-left px-4 py-3 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between gap-2 ${
                activeSample === s.id
                  ? 'border-[#264673] bg-[#EDF2F9]/85'
                  : 'border-[#E5DDD0] bg-white hover:border-[#CFC4B2]'
              }`}
            >
              <span className="font-extrabold text-xs sm:text-sm truncate">{s.label}</span>
              <span className="px-2 py-0.5 rounded bg-[#FDF1EC] text-[#C85A32] font-mono text-[11px] font-bold shrink-0">
                {s.tag}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: INPUT PANEL */}
          <div className="lg:col-span-5 craft-card rounded-3xl p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#5A616D]">
                Nội dung tin nhắn / Đoạn chat nghi ngờ
              </label>
              <textarea
                rows={4}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setActiveSample('custom');
                }}
                placeholder="Dán tin nhắn Zalo, SMS hoặc lời nhắn đòi chuyển tiền..."
                className="w-full rounded-2xl border border-[#E5DDD0] bg-[#F9F6F0] p-3.5 text-sm leading-relaxed focus:outline-none focus:border-[#264673] focus:bg-white resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#5A616D]">
                Đường link cần soi (tùy chọn)
              </label>
              <input
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setActiveSample('custom');
                }}
                placeholder="https://m0mo-hoantien.xyz/..."
                className="w-full rounded-xl border border-[#E5DDD0] bg-[#F9F6F0] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#264673] focus:bg-white"
              />
            </div>

            {/* Image Upload (Chat Screenshot / Bill / VietQR) */}
            <label className="block rounded-2xl border-2 border-dashed border-[#D8CEC0] hover:border-[#264673] bg-[#F9F6F0]/70 p-4 text-center cursor-pointer transition">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {imagePreview ? (
                <div className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-36 mx-auto rounded-xl border border-[#E5DDD0] object-contain"
                  />
                  <div className="text-xs font-bold text-[#264673] inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Đổi ảnh khác ({imageFile?.name})
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 py-2">
                  <ImagePlus className="w-6 h-6 mx-auto text-[#264673]" />
                  <div className="text-xs font-bold text-[#1E2229]">
                    Tải ảnh chụp chat Zalo, ảnh Bill hoặc mã VietQR
                  </div>
                  <div className="text-[11px] text-[#5A616D]">
                    PNG / JPG tối đa 5MB • Tự giải mã VietQR EMVCo
                  </div>
                </div>
              )}
            </label>

            <button
              onClick={runScan}
              disabled={scanning}
              className="btn-shimmer w-full py-3.5 rounded-2xl bg-[#264673] hover:bg-[#1C3559] disabled:opacity-60 text-white font-extrabold text-sm shadow-lg shadow-[#264673]/20 inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <ScanSearch className="w-4 h-4" />
              {scanning ? 'Đang soi 2 tầng (NestJS + AI Agents)...' : 'Quét X-Ray Zero-Day Ngay'}
            </button>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#B91C1C] font-semibold">
                {error}
              </div>
            )}
          </div>

          {/* RIGHT: TRANSPARENT 2-TIER RESULT */}
          <div className="lg:col-span-7 craft-card rounded-3xl p-6 min-h-[460px] flex flex-col justify-between space-y-5">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#EDF2F9] text-[#264673] flex items-center justify-center">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-[#1E2229]">
                  Chọn 1 mẫu thử ở trên hoặc thả ảnh vào đây
                </h2>
                <p className="text-xs text-[#5A616D] max-w-md leading-relaxed">
                  Hệ thống chạy Tầng 1 siêu tốc (&lt;50ms) kiểm tra typosquatting, link độc &amp;
                  VietQR rồi tổng hợp cùng 4 AI Agent để giải thích rõ từng dấu hiệu.
                </p>
              </div>
            ) : (
              <div className="space-y-5 anim-fade-up">
                {/* Header Summary + Gauge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE9DE]">
                  <RiskRadialGauge score={result.risk_score} level={result.level} />
                  <div className="text-left sm:text-right space-y-1 text-xs">
                    <div className="font-mono text-[#5A616D]">Mã phiên: {result.id}</div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF2F9] text-[#264673] font-mono font-bold">
                      <Zap className="w-3.5 h-3.5" /> Tầng 1: {result.tier1.latencyMs}ms
                    </div>
                    <div className="text-[11px] font-mono text-[#5A616D]">
                      Engine: {result.engine}
                    </div>
                  </div>
                </div>

                {/* Elderly Voice Explanation Card */}
                <div
                  className={`rounded-2xl p-4 border space-y-2.5 ${
                    result.risk_score >= 75
                      ? 'bg-red-50 border-red-200'
                      : result.risk_score >= 50
                        ? 'bg-[#FCF6E8] border-[#D49A3A]/40'
                        : 'bg-[#EBF5F2] border-[#2E6F5E]/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                      {result.risk_score >= 75 ? (
                        <ShieldAlert className="w-4 h-4 text-[#B91C1C]" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-[#2E6F5E]" />
                      )}
                      {result.scam_category}
                    </span>
                    <button
                      onClick={() => void playVoiceWarning(result.elderly_voice_script)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-[#E5DDD0] hover:border-[#264673] text-xs font-bold text-[#264673] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe tiếng Việt
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#1E2229] leading-relaxed">
                    &ldquo;{result.elderly_voice_script}&rdquo;
                  </p>
                </div>

                {/* Decoded VietQR Card (if QR present) */}
                {result.tier1.vietQr?.isVietQr && (
                  <div className="rounded-2xl border border-[#264673]/25 bg-[#EDF2F9]/60 p-4 space-y-2 text-xs">
                    <div className="font-extrabold text-[#264673] inline-flex items-center gap-1.5">
                      <QrCode className="w-4 h-4" /> Giải mã VietQR EMVCo trực tiếp
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white rounded-xl p-3 border border-[#E5DDD0]">
                      <div>
                        <div className="text-[#5A616D]">Ngân hàng</div>
                        <div className="font-bold">{result.tier1.vietQr.bankName ?? '—'}</div>
                      </div>
                      <div>
                        <div className="text-[#5A616D]">Số tài khoản</div>
                        <div className="font-mono font-bold">
                          {result.tier1.vietQr.accountNumber ?? '—'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5A616D]">Số tiền</div>
                        <div className="font-mono font-bold text-[#C85A32]">
                          {result.tier1.vietQr.amountVnd
                            ? `${result.tier1.vietQr.amountVnd.toLocaleString('vi-VN')}₫`
                            : 'Tự nhập'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5A616D]">Nội dung</div>
                        <div className="font-bold truncate">
                          {result.tier1.vietQr.description ?? '—'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4 Transparent Agents Breakdown */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#5A616D]">
                    Kết quả phân tích minh bạch từng Agent
                  </div>
                  <div className="space-y-2">
                    {result.findings.map((f) => {
                      const high = f.score >= 75;
                      const med = f.score >= 50 && f.score < 75;
                      return (
                        <div
                          key={f.agent}
                          className="rounded-2xl border border-[#E5DDD0] bg-[#F9F6F0] p-3.5 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-[#1E2229]">{f.agent}</span>
                            <span
                              className={`px-2 py-0.5 rounded font-mono font-bold ${
                                high
                                  ? 'bg-red-100 text-[#B91C1C]'
                                  : med
                                    ? 'bg-[#FCF6E8] text-[#8F6217]'
                                    : 'bg-[#EBF5F2] text-[#2E6F5E]'
                              }`}
                            >
                              {f.status} • {f.score}%
                            </span>
                          </div>
                          <p className="text-[#4A505C] leading-relaxed">{f.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Footer: Escalate to Family Co-Sign & View Report */}
                <div className="pt-3 border-t border-[#EFE9DE] flex flex-wrap items-center justify-between gap-3">
                  {result.risk_score >= 50 && (
                    <button
                      onClick={handleEscalateToFamily}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#AD4824] text-white font-bold text-xs cursor-pointer transition"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      Báo động ngay sang Máy Con (FAM-2026)
                    </button>
                  )}

                  {escalatedRoom && (
                    <Link
                      href="/family"
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2E6F5E] hover:underline"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Đã đẩy sang phòng {escalatedRoom} — Mở
                      xem →
                    </Link>
                  )}

                  <Link
                    href="/report"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] text-xs font-bold text-[#264673] transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Xem Biên Bản PDF
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
