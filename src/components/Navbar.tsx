'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ArrowRight, FlaskConical, Home } from 'lucide-react';

interface NavbarProps {
  rightSlot?: ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Trang chính' },
  { href: '/lab', label: 'Phòng Lab' },
] as const;

export function Navbar({ rightSlot }: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DDD0]/80 bg-[#F9F6F0]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#264673] flex items-center justify-center shadow-sm">
            <Home className="w-4 h-4 text-[#F9F6F0]" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-[#1E2229]">
            KinShield
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="inline-flex items-center gap-1 rounded-2xl border border-[#E5DDD0] bg-white/85 p-1 text-xs font-bold"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-xl transition ${
                  active
                    ? 'bg-[#264673] text-white shadow-xs'
                    : 'text-[#5A616D] hover:text-[#1E2229]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {rightSlot ?? (
            <Link
              href="/lab"
              className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#264673] hover:bg-[#1C3559] text-white text-xs font-bold transition"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Mở Phòng Lab
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
