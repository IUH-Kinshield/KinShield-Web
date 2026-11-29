'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BellRing,
  Loader2,
  PhoneCall,
  Plus,
  Users,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  useCreateFamily,
  useFamilies,
} from '@/features/call-protection/hooks/use-call-protection';
import {
  formatVnd,
  THRESHOLD_OPTIONS_VND,
} from '@/features/profile/profile-extras-logic';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppFamilyPage() {
  const { extras, updatePreferences } = useAppWorkspace();
  const prefs = extras.preferences;
  const familiesQuery = useFamilies();
  const createFamilyMutation = useCreateFamily();
  const families = familiesQuery.data ?? [];
  const [familyName, setFamilyName] = useState('');

  const handleThreshold = (value: number) => {
    updatePreferences({ coSignThresholdVnd: value });
    toast.success(`Đã đặt ngưỡng hỏi ý người thân: ${formatVnd(value)}`);
  };

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = familyName.trim();
    if (!trimmed) return;
    try {
      const created = await createFamilyMutation.mutateAsync(trimmed);
      setFamilyName('');
      toast.success(`Đã tạo vòng tròn gia đình "${created.name}".`);
    } catch {
      toast.error('Không thể tạo gia đình. Vui lòng thử lại.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <Users className="size-3.5" />
          Lớp 3 • Vòng tròn Gia đình &amp; Đồng duyệt
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          Thiết lập Bảo vệ Chung cho Cả Nhà
        </h1>
        <p className="text-sm text-muted-foreground">
          Ghép đôi cha mẹ với người bảo vệ, đặt ngưỡng giao dịch cần đồng duyệt và kết nối cảnh báo
          SOS giữa các thành viên.
        </p>
      </div>

      {/* Co-sign Threshold & Toggle */}
      <Card className="workspace-card rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Wallet className="size-5 text-primary" />
            Ngưỡng giao dịch cần người thân đồng duyệt
          </CardTitle>
          <CardDescription>
            Mức hiện tại:{' '}
            <strong className="text-primary">{formatVnd(prefs.coSignThresholdVnd)}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            {THRESHOLD_OPTIONS_VND.map((amount) => {
              const selected = prefs.coSignThresholdVnd === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleThreshold(amount)}
                  className={`rounded-full border px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                    selected
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-card text-foreground hover:border-primary/45'
                  }`}
                >
                  {formatVnd(amount)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              updatePreferences({ coSignAlertEnabled: !prefs.coSignAlertEnabled })
            }
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4 text-left hover:border-primary/45 transition cursor-pointer"
          >
            <div>
              <p className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
                <BellRing className="size-4 text-primary" />
                Nhắc hỏi ý người thân khi chuyển tiền lớn
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tự động bật cảnh báo đồng duyệt từ {formatVnd(prefs.coSignThresholdVnd)} trở lên.
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
                prefs.coSignAlertEnabled
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-secondary text-muted-foreground'
              }`}
            >
              {prefs.coSignAlertEnabled ? 'Đang bật' : 'Đã tắt'}
            </span>
          </button>
        </CardContent>
      </Card>

      {/* Real Core Families */}
      <Card className="workspace-card rounded-2xl">
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Users className="size-5 text-primary" />
              Vòng tròn Gia đình đã kết nối ({families.length})
            </CardTitle>
            <CardDescription>
              Đồng bộ trực tiếp với KinShield Core và ứng dụng Mobile.
            </CardDescription>
          </div>
          <Link
            href="/app/calls"
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition"
          >
            <PhoneCall className="size-3.5" />
            Mở Lớp 2 Cuộc gọi
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          {familiesQuery.isPending ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
              <Loader2 className="size-4 animate-spin text-primary" />
              Đang tải danh sách gia đình...
            </div>
          ) : families.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center space-y-2">
              <p className="text-sm font-bold text-foreground">
                Chưa có vòng tròn gia đình nào
              </p>
              <p className="text-xs text-muted-foreground">
                Tạo gia đình mới ngay bên dưới để kích hoạt bảo vệ cuộc gọi (Lớp 2) và đồng duyệt
                giao dịch (Lớp 3).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {families.map((family) => (
                <div
                  key={family.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-foreground">
                      {family.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {family.viewerRole === 'PARENT'
                        ? 'Vai trò: Cha Mẹ (PARENT)'
                        : 'Vai trò: Người bảo vệ (GUARDIAN)'}
                    </p>
                  </div>
                  <Link
                    href="/app/calls"
                    className="shrink-0 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-extrabold text-primary hover:bg-primary hover:text-primary-foreground transition"
                  >
                    {family.viewerRole === 'PARENT' ? 'Bảo vệ gọi' : 'Hộp thư SOS'}
                  </Link>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => void handleCreateFamily(e)}
            className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-border"
          >
            <input
              type="text"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              placeholder="Tên gia đình mới (vd: Gia đình ông bà Lan)..."
              className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={createFamilyMutation.isPending || !familyName.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-primary-foreground hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {createFamilyMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Plus className="size-3.5" />
              )}
              Tạo gia đình
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
