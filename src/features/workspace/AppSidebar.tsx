'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { WORKSPACE_SIDEBAR_GROUPS } from '@/features/workspace/sidebar-config';

interface AppSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({ mobileOpen, onCloseMobile }: AppSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const sidebarContent = (isCompact: boolean, closeDrawer?: () => void) => (
    <div className="flex h-full flex-col workspace-sidebar text-slate-900 dark:text-slate-100">
      {/* Brand + Collapse Toggle */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 px-4 ${
          isCompact ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        <Link
          href="/app/general"
          onClick={closeDrawer}
          className="flex items-center gap-2.5 min-w-0 group"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 shadow-xs">
            <Image
              src="/logo.png"
              alt="KinShield"
              width={24}
              height={24}
              className="size-6 object-contain"
              priority
            />
          </div>
          {!isCompact && (
            <div className="min-w-0 leading-tight">
              <span className="block truncate font-sans text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                KinShield
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Khiên Gia Đình
              </span>
            </div>
          )}
        </Link>

        {closeDrawer ? (
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Đóng thanh điều hướng"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        ) : (
          !isCompact && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Thu gọn thanh bên"
              title="Thu gọn thanh bên"
              className="hidden lg:inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer"
            >
              <PanelLeftClose className="size-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed on desktop */}
      {isCompact && !closeDrawer && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Mở rộng thanh bên"
            title="Mở rộng thanh bên"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Điều hướng không gian gia đình"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {WORKSPACE_SIDEBAR_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            {!isCompact && (
              <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== '/app/general' && pathname.startsWith(`${item.href}/`));

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeDrawer}
                      title={isCompact ? `${item.label} — ${item.description}` : undefined}
                      className={`group flex items-center rounded-xl transition ${
                        isCompact
                          ? 'justify-center px-2 py-2.5'
                          : 'justify-between gap-2 px-3 py-2'
                      } ${
                        active
                          ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-950 dark:hover:text-white font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`size-[18px] shrink-0 ${
                            active
                              ? 'text-primary-foreground'
                              : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition'
                          }`}
                        />
                        {!isCompact && (
                          <span className="truncate text-[13.5px]">{item.label}</span>
                        )}
                      </span>
                      {!isCompact && item.badge && (
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block sticky top-0 h-svh shrink-0 border-r border-slate-200 dark:border-slate-800 transition-[width] duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[256px]'
        }`}
      >
        {sidebarContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="relative z-10 h-full w-[264px] max-w-[85vw] border-r border-slate-200 dark:border-slate-800 shadow-2xl">
            {sidebarContent(false, onCloseMobile)}
          </div>
          <button
            type="button"
            aria-label="Đóng nền thanh điều hướng"
            onClick={onCloseMobile}
            className="flex-1 bg-slate-950/45 backdrop-blur-[1px]"
          />
        </div>
      )}
    </>
  );
}
