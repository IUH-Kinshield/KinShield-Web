'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import {
  Camera,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';
import { WORKSPACE_SIDEBAR_GROUPS } from '@/features/workspace/sidebar-config';

export function AppSidebar() {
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

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = extras.nickname || user.displayName;
  const syncLabel =
    syncStatus === 'synced'
      ? 'Đã đồng bộ'
      : syncStatus === 'syncing'
        ? 'Đang đồng bộ'
        : 'Lưu cục bộ';

  const sidebarContent = (isCompact: boolean, closeDrawer?: () => void) => (
    <div className="flex h-full flex-col bg-card/95 text-foreground">
      {/* Brand + Collapse Toggle */}
      <div
        className={`flex items-center border-b border-border/80 px-4 py-4 ${
          isCompact ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        <Link
          href="/app/general"
          onClick={closeDrawer}
          className="flex items-center gap-2.5 min-w-0 group"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/25 transition group-hover:scale-105">
            <ShieldCheck className="size-5" />
          </div>
          {!isCompact && (
            <div className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-base font-extrabold tracking-tight text-foreground">
                KinShield
              </span>
              <span className="block truncate text-[11px] font-semibold text-muted-foreground">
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
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:text-foreground transition cursor-pointer"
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
              className="hidden lg:inline-flex size-8 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground hover:text-foreground hover:border-primary/40 transition cursor-pointer"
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
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground hover:text-primary hover:border-primary/40 transition cursor-pointer"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        </div>
      )}

      {/* User Mini Profile Card */}
      <div className={`px-3 pt-4 pb-2 ${isCompact ? 'flex justify-center' : ''}`}>
        {isCompact ? (
          <button
            type="button"
            onClick={openAvatarPicker}
            title={`${displayName} • Điểm an toàn ${safety.score}/100`}
            aria-label="Đổi ảnh đại diện"
            className="relative cursor-pointer"
          >
            <UserAvatarDisplay
              name={displayName}
              customDataUrl={extras.avatarCustomDataUrl}
              presetId={extras.avatarPresetId}
              frame={extras.avatarFrame}
              size="md"
            />
          </button>
        ) : (
          <div className="rounded-2xl border border-border bg-story-blush/65 p-3 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <UserAvatarDisplay
                  name={displayName}
                  customDataUrl={extras.avatarCustomDataUrl}
                  presetId={extras.avatarPresetId}
                  frame={extras.avatarFrame}
                  size="md"
                />
                <button
                  type="button"
                  onClick={openAvatarPicker}
                  aria-label="Đổi ảnh đại diện nhanh"
                  title="Đổi ảnh đại diện"
                  className="absolute -bottom-1 -right-1 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-card hover:bg-primary/90 transition cursor-pointer"
                >
                  <Camera className="size-2.5" />
                </button>
              </div>
              <Link
                href="/app/profile"
                onClick={closeDrawer}
                className="min-w-0 flex-1 group"
              >
                <p className="truncate text-sm font-extrabold text-foreground group-hover:text-primary transition">
                  {displayName}
                </p>
                <p className="truncate text-[11px] font-semibold text-muted-foreground">
                  {extras.familyRole} • {syncLabel}
                </p>
              </Link>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-muted-foreground">Điểm an toàn</span>
                <span className="font-mono text-primary">{safety.score}/100</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${safety.score}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Điều hướng không gian gia đình"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-5"
      >
        {WORKSPACE_SIDEBAR_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1.5">
            {!isCompact && (
              <p className="px-2.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>
            )}
            <ul className="space-y-1">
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
                      className={`group flex items-center rounded-2xl transition ${
                        isCompact
                          ? 'justify-center px-2 py-2.5'
                          : 'justify-between gap-2.5 px-3 py-2.5'
                      } ${
                        active
                          ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25 font-extrabold'
                          : 'text-foreground/85 hover:bg-secondary/80 hover:text-foreground font-semibold'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`size-[18px] shrink-0 ${
                            active
                              ? 'text-primary-foreground'
                              : 'text-primary group-hover:scale-105 transition'
                          }`}
                        />
                        {!isCompact && (
                          <span className="truncate text-[13px]">{item.label}</span>
                        )}
                      </span>
                      {!isCompact && item.badge && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            active
                              ? 'bg-primary-foreground/20 text-primary-foreground'
                              : 'bg-secondary text-primary'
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

      {/* Footer Actions: Theme & Logout */}
      <div
        className={`border-t border-border/80 p-3 space-y-1.5 ${
          isCompact ? 'flex flex-col items-center' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          title={isDark ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối dịu'}
          className={`flex items-center rounded-2xl border border-border bg-background/80 text-xs font-bold text-foreground hover:border-primary/40 transition cursor-pointer ${
            isCompact ? 'size-10 justify-center' : 'w-full gap-2.5 px-3 py-2.5'
          }`}
        >
          {isDark ? (
            <Sun className="size-4 text-amber-500 shrink-0" />
          ) : (
            <Moon className="size-4 text-primary shrink-0" />
          )}
          {!isCompact && (
            <span>{isDark ? 'Giao diện Sáng ấm' : 'Giao diện Tối dịu'}</span>
          )}
        </button>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={onLogout}
          title="Đăng xuất"
          className={`flex items-center rounded-2xl border border-destructive/25 bg-destructive/5 text-xs font-bold text-destructive hover:bg-destructive/10 transition cursor-pointer disabled:opacity-60 ${
            isCompact ? 'size-10 justify-center' : 'w-full gap-2.5 px-3 py-2.5'
          }`}
        >
          <LogOut className="size-4 shrink-0" />
          {!isCompact && (
            <span>{isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar (Zero top header) */}
      <aside
        className={`hidden lg:block sticky top-0 h-svh shrink-0 border-r border-border/85 transition-[width] duration-200 ${
          collapsed ? 'w-[78px]' : 'w-[274px]'
        }`}
      >
        {sidebarContent(collapsed)}
      </aside>

      {/* Mobile Floating Drawer Trigger (no top header bar) */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Mở thanh điều hướng"
        className="lg:hidden fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-xs font-extrabold text-primary-foreground shadow-xl shadow-primary/30 cursor-pointer"
      >
        <Menu className="size-4" />
        <span>Danh mục</span>
      </button>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="relative z-10 h-full w-[280px] max-w-[85vw] border-r border-border shadow-2xl">
            {sidebarContent(false, () => setMobileOpen(false))}
          </div>
          <button
            type="button"
            aria-label="Đóng nền thanh điều hướng"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/45 backdrop-blur-[1px]"
          />
        </div>
      )}
    </>
  );
}
