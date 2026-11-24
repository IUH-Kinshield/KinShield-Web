'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Home,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { RiskLevel } from '@/lib/kinshield-types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:4000';

interface IncidentReport {
  id: string;
  source: 'XRAY' | 'FAMILY_CALL';
  createdAt: string;
  roomId?: string;
  scamCategory: string;
  riskScore: number;
  level: RiskLevel;
  summary: string;
  indicators: string[];
  amountProtectedVnd?: number;
  status: 'DETECTED' | 'BLOCKED_SAFE' | 'ESCALATED_TO_GUARDIAN';
}

export default function ReportPage() {
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/reports`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setReports(data.reports ?? []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const clearAll = async () => {
    await fetch(`${API_BASE}/api/reports`, { method: 'DELETE' }).catch(() => {});
    setReports([]);
  };

  return (
    <div className="min-h-screen viet-craft-bg text-[#1E2229] pb-16">
      <header className="print:hidden sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#F9F6F0]/92 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Home className="w-4 h-4 text-[#264673]" />
              <span>KinShield</span>
              <span className="text-[#C85A32]">• Biên Bản Chứng Cứ</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#264673] hover:bg-[#1C3559] text-white cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              In / Lưu PDF gửi MoMo &amp; A05
            </button>
            {reports.length > 0 && (
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E5DDD0] bg-white text-[#5A616D] hover:text-[#B91C1C] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Xóa
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 pt-8 space-y-6">
        <div className="craft-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DDD0] pb-5">
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#264673]">
                Hồ Sơ Chứng Cứ Chống Lừa Đảo • KinShield AI
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Biên Bản Ghi Nhận &amp; Tố Giác Lừa Đảo Trực Tuyến
              </h1>
              <p className="text-xs text-[#5A616D]">
                Tổng hợp tự động các dấu hiệu kỹ thuật (URL, VietQR, kịch bản tâm lý) phục vụ báo
                cáo cho MoMo và Cục An ninh mạng (A05).
              </p>
            </div>
            <div className="text-right font-mono text-xs text-[#5A616D]">
              <div>Tổng số ca: {reports.length}</div>
              <div>Chuẩn xuất: PDF / In trực tiếp</div>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-[#5A616D]">Đang tải biên bản...</div>
          ) : reports.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <FileText className="w-10 h-10 mx-auto text-[#264673]/50" />
              <div className="font-bold text-sm">Chưa có ca lừa đảo nào được ghi nhận</div>
              <p className="text-xs text-[#5A616D]">
                Hãy thử quét 1 mẫu ở trang Soi X-Ray hoặc chặn giao dịch ở Phòng Gia Đình — biên bản
                sẽ tự động xuất hiện tại đây.
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Link
                  href="/xray"
                  className="px-4 py-2 rounded-xl bg-[#264673] text-white text-xs font-bold"
                >
                  Thử Soi X-Ray
                </Link>
                <Link
                  href="/family"
                  className="px-4 py-2 rounded-xl border border-[#E5DDD0] bg-[#F9F6F0] text-xs font-bold"
                >
                  Mở Phòng Gia Đình
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((r) => (
                <article
                  key={r.id}
                  className="rounded-2xl border border-[#E5DDD0] bg-[#F9F6F0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {r.status === 'BLOCKED_SAFE' ? (
                        <ShieldCheck className="w-4 h-4 text-[#2E6F5E]" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-[#B91C1C]" />
                      )}
                      <span className="font-mono text-xs font-bold text-[#264673]">{r.id}</span>
                      <span className="font-extrabold text-sm">{r.scamCategory}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="px-2 py-0.5 rounded bg-red-100 text-[#B91C1C] font-bold">
                        {r.riskScore}/100 ({r.level})
                      </span>
                      <span className="text-[#5A616D]">
                        {new Date(r.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#323740] font-medium leading-relaxed">{r.summary}</p>

                  {r.indicators.length > 0 && (
                    <ul className="text-xs text-[#5A616D] list-disc pl-5 space-y-1">
                      {r.indicators.map((ind, idx) => (
                        <li key={idx} className="break-all">
                          {ind}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
