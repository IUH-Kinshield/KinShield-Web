'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import { ArrowRight, FlaskConical, Moon, ShieldCheck, Sun } from 'lucide-react';

interface NavbarProps {
  rightSlot?: ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Trang chính' },
  { href: '/lab', label: 'Phòng Lab' },
] as const;

export function Navbar({ rightSlot }: NavbarProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-foreground">
            KinShield
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="inline-flex items-center gap-1 rounded-2xl border border-border bg-card/85 p-1 text-xs font-bold"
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
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối dịu'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {rightSlot ?? (
            <Link
              href="/lab"
              className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition"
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
