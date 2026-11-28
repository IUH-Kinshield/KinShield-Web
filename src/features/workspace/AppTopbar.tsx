'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  SlidersHorizontal,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';
import { WORKSPACE_SIDEBAR_GROUPS } from '@/features/workspace/sidebar-config';

interface AppTopbarProps {
  onOpenMobileSidebar: () => void;
}

function getCurrentPageMeta(pathname: string) {
  for (const group of WORKSPACE_SIDEBAR_GROUPS) {
    for (const item of group.items) {
      if (
        pathname === item.href ||
        (item.href !== '/app/general' && pathname.startsWith(`${item.href}/`))
      ) {
        return { groupTitle: group.title, label: item.label };
      }
    }
  }
  return { groupTitle: 'Khiên bảo vệ', label: 'Tổng quan' };
}

export function AppTopbar({ onOpenMobileSidebar }: AppTopbarProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const {
    user,
    extras,
    safety,
    syncStatus,
    isLoggingOut,
    onLogout,
    openAvatarPicker,
  } = useAppWorkspace();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const displayName = extras.nickname || user.displayName;
  const pageMeta = getCurrentPageMeta(pathname);
  const syncLabel =
    syncStatus === 'synced'
      ? 'Đã đồng bộ'
      : syncStatus === 'syncing'
        ? 'Đang đồng bộ'
        : 'Lưu cục bộ';

  return (
    <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#13161e]/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Mobile drawer trigger + current workspace breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Mở thanh điều hướng"
            className="lg:hidden inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <Menu className="size-4" />
          </button>

          <div className="flex items-center gap-2 min-w-0 text-sm">
            <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-medium">
              {pageMeta.groupTitle}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
            <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
              {pageMeta.label}
            </span>
          </div>
        </div>

        {/* Right: UserMenu Dropdown (Profile + Theme Switch + Logout) */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <UserAvatarDisplay
              name={displayName}
              customDataUrl={extras.avatarCustomDataUrl}
              presetId={extras.avatarPresetId}
              frame={extras.avatarFrame}
              size="sm"
            />
            <div className="hidden sm:block text-left leading-tight max-w-[150px]">
              <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {extras.familyRole} · {safety.score}/100
              </p>
            </div>
            <ChevronDown
              className={`size-4 text-slate-500 transition-transform ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="workspace-card absolute right-0 mt-2 w-72 rounded-xl shadow-xl overflow-hidden z-50"
            >
              {/* User Summary */}
              <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3.5 space-y-2.5">
                <div className="flex items-center gap-3">
                  <UserAvatarDisplay
                    name={displayName}
                    customDataUrl={extras.avatarCustomDataUrl}
                    presetId={extras.avatarPresetId}
                    frame={extras.avatarFrame}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      {extras.familyRole} · {syncLabel}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">Điểm an toàn</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {safety.score}/100
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300"
                      style={{ width: `${safety.score}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Account Links */}
              <div className="p-1.5 space-y-0.5">
                <Link
                  href="/app/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <UserCircle2 className="size-4 text-slate-500" />
                  <span>Hồ sơ gia đình</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    openAvatarPicker();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <Camera className="size-4 text-slate-500" />
                  <span>Đổi ảnh đại diện</span>
                </button>
                <Link
                  href="/app/settings"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <SlidersHorizontal className="size-4 text-slate-500" />
                  <span>Cài đặt &amp; Bảo mật</span>
                </Link>
              </div>

              {/* Theme Mode Switcher */}
              <div className="border-t border-slate-200 dark:border-slate-800 px-3 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Chế độ giao diện
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                      !isDark
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun className="size-3.5 text-amber-500" />
                    Sáng
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isDark
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon className="size-3.5 text-primary" />
                    Tối
                  </button>
                </div>
              </div>

              {/* Logout */}
              <div className="border-t border-slate-200 dark:border-slate-800 p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  disabled={isLoggingOut}
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="size-4" />
                  <span>{isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
