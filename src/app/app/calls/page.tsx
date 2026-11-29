'use client';

import { useCallback, useState } from 'react';
import { PhoneCall, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import { LiveCallProtectionPanel } from '@/features/call-protection/components/LiveCallProtectionPanel';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppCallsPage() {
  const { extras, updatePreferences } = useAppWorkspace();
  const [connected, setConnected] = useState(false);

  const handleConnectionChange = useCallback((state: boolean) => {
    setConnected(state);
  }, []);

  const voiceEnabled = extras.preferences.voiceAlertsEnabled;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
            <PhoneCall className="size-3.5" />
            Lớp 2 &amp; 3 • Bảo vệ cuộc gọi &amp; Đồng duyệt
          </p>
          <h1 className="font-serif text-3xl font-extrabold text-foreground">
            Cảnh báo Cuộc gọi Lừa đảo Trực tiếp
          </h1>
          <p className="text-sm text-muted-foreground">
            Theo dõi rủi ro theo thời gian thực, phát giọng nói cảnh báo tiếng Việt và mô phỏng hỏi
            ý người thân trước khi chuyển tiền.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-bold ${
              connected
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-border bg-card text-muted-foreground'
            }`}
          >
            {connected ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
            {connected ? 'Đang kết nối /call-monitor' : 'Chưa kết nối realtime'}
          </span>

          <button
            type="button"
            onClick={() => updatePreferences({ voiceAlertsEnabled: !voiceEnabled })}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-bold transition cursor-pointer ${
              voiceEnabled
                ? 'border-primary/35 bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground'
            }`}
          >
            {voiceEnabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            {voiceEnabled ? 'Loa cảnh báo: Bật' : 'Loa cảnh báo: Tắt'}
          </button>
        </div>
      </div>

      <LiveCallProtectionPanel
        voiceEnabled={voiceEnabled}
        onConnectionChange={handleConnectionChange}
      />
    </div>
  );
}
