'use client';

import { useRouter } from 'next/navigation';
import { ScanSearch } from 'lucide-react';
import { XRayLabPanel } from '@/components/lab/XRayLabPanel';

export default function AppXRayPage() {
  const router = useRouter();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <ScanSearch className="size-3.5" />
          Lớp 1 • Soi 1 chạm X-Ray
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          Soi Tin nhắn, Đường link, Ảnh &amp; VietQR
        </h1>
        <p className="text-sm text-muted-foreground">
          Dán tin nhắn nghi ngờ hoặc tải ảnh chụp màn hình để KinShield kiểm tra dấu hiệu lừa đảo
          trước khi chuyển tiền.
        </p>
      </div>

      <XRayLabPanel onOpenCallTab={() => router.push('/app/calls')} />
    </div>
  );
}
