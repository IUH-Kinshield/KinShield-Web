import type { LucideIcon } from 'lucide-react';
import {
  BookHeart,
  LayoutDashboard,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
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
        description: 'Cảnh báo giọng nói & thử đồng duyệt',
        icon: PhoneCall,
        badge: 'Lớp 2',
      },
      {
        href: '/app/family',
        label: 'Vòng tròn Gia đình',
        description: 'Ngưỡng hỏi ý con & bảo vệ người thân',
        icon: Users,
        badge: 'Lớp 3',
      },
    ],
  },
  {
    id: 'vault',
    title: 'Kho an toàn',
    items: [
      {
        href: '/app/contacts',
        label: 'Danh bạ & STK tin cậy',
        description: 'Số khẩn cấp, đường dây nóng & STK nhà',
        icon: BookHeart,
      },
      {
        href: '/app/academy',
        label: 'Cẩm nang chống lừa đảo',
        description: '5 nguyên tắc vàng & chiêu trò mới',
        icon: ShieldAlert,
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
