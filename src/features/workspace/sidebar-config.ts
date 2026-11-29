import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  PhoneCall,
  ScanSearch,
  SlidersHorizontal,
  UserCircle2,
  Users,
} from 'lucide-react';

interface SidebarNavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}

interface SidebarNavGroup {
  id: string;
  title: string;
  items: readonly SidebarNavItem[];
}

export const WORKSPACE_SIDEBAR_GROUPS: readonly SidebarNavGroup[] = [
  {
    id: 'shield',
    title: 'Khiên bảo vệ',
    items: [
      {
        href: '/app/general',
        label: 'Tổng quan',
        description: 'Trạng thái an toàn & thao tác nhanh',
        icon: LayoutDashboard,
      },
      {
        href: '/app/xray',
        label: 'Soi 1 chạm X-Ray',
        description: 'Kiểm tra tin nhắn, link, ảnh & VietQR',
        icon: ScanSearch,
        badge: 'Lớp 1',
      },
      {
        href: '/app/calls',
        label: 'Bảo vệ cuộc gọi',
        description: 'Can thiệp giọng nói Voice AI & SOS',
        icon: PhoneCall,
        badge: 'Lớp 2',
      },
      {
        href: '/app/family',
        label: 'Vòng tròn Gia đình',
        description: 'Ngưỡng hỏi ý con & đồng duyệt giao dịch',
        icon: Users,
        badge: 'Lớp 3',
      },
    ],
  },
  {
    id: 'account',
    title: 'Tài khoản',
    items: [
      {
        href: '/app/profile',
        label: 'Hồ sơ & Ảnh đại diện',
        description: 'Đổi ảnh đại diện, vai trò & lời nhắn',
        icon: UserCircle2,
      },
      {
        href: '/app/settings',
        label: 'Cài đặt & Bảo mật',
        description: 'Chữ lớn ông bà, giọng đọc & mật khẩu',
        icon: SlidersHorizontal,
      },
    ],
  },
] as const;
