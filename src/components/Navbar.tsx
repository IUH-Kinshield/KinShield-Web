'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import { LogIn, Moon, ShieldCheck, Sun, UserPlus } from 'lucide-react';

interface NavbarProps {
  rightSlot?: ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Trang chính' },
  { href: '/#story', label: 'Cách hoạt động' },
  { href: '/#scenarios', label: 'Tình huống' },
] as const;

export function Navbar({ rightSlot }: NavbarProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-border/75 bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-md shadow-primary/20 transition group-hover:scale-105">
            <ShieldCheck className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <span className="block font-extrabold text-base tracking-tight text-foreground font-serif">
              KinShield
            </span>
            <span className="hidden sm:block text-[10px] font-semibold text-muted-foreground">
              Khiên Gia Đình
            </span>
          </div>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card/90 p-1 text-xs font-bold shadow-xs"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.href === '/' && pathname === '/';
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full transition ${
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
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {rightSlot ?? (
            <div className="flex items-center gap-2">
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-border bg-card hover:border-primary/45 text-foreground text-xs font-bold transition"
              >
                <LogIn className="w-3.5 h-3.5 text-primary" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                href="/auth/register"
                className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-extrabold shadow-sm shadow-primary/20 transition hover:-translate-y-0.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Đăng ký</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
