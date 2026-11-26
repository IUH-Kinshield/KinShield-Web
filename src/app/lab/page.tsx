'use client';

import { Suspense, useCallback, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FlaskConical,
  PhoneCall,
  ScanSearch,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LabModeBannerIllustration } from '@/components/illustrations/KinShieldIllustrations';
import { CallLabPanel } from '@/components/lab/CallLabPanel';
import { XRayLabPanel } from '@/components/lab/XRayLabPanel';

type LabMode = 'call' | 'xray';

function LabContent() {
  const searchParams = useSearchParams();
  const initialMode: LabMode = searchParams.get('mode') === 'xray' ? 'xray' : 'call';
  const [mode, setMode] = useState<LabMode>(initialMode);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [connected, setConnected] = useState(false);

  const handleConnectionChange = useCallback((state: boolean) => {
    setConnected(state);
  }, []);

  return (
    <div className="min-h-screen viet-craft-bg text-foreground pb-16">
      <Navbar
        rightSlot={
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold border ${
                connected
                  ? 'bg-success text-success-foreground border-success-foreground/25'
                  : 'bg-destructive/10 text-destructive border-destructive/25'
              }`}
            >
              {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {connected ? 'Live :4000' : 'Offline'}
            </span>
            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold cursor-pointer transition ${
                voiceEnabled
                  ? 'border-primary/30 bg-accent text-primary'
                  : 'border-border bg-card text-muted-foreground'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {voiceEnabled ? 'Loa Bật' : 'Loa Tắt'}
            </button>
          </div>
        }
      />

      <main className="max-w-6xl mx-auto px-5 pt-8 space-y-6">
        {/* Lab Hero + Mode Switcher + Animated Mode Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary">
                <FlaskConical className="w-3.5 h-3.5" />
                KinShield Lab • Kiểm Thử 3 Lớp Bảo Vệ
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                Phòng Lab Thử Nghiệm Trực Tiếp
              </h1>
            </div>

            <div className="inline-flex rounded-2xl border border-border bg-card/90 p-1 gap-1 text-xs font-bold shadow-2xs">
              <button
                onClick={() => setMode('call')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
                  mode === 'call'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Cuộc gọi &amp; Đồng duyệt
              </button>
              <button
                onClick={() => setMode('xray')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
                  mode === 'xray'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <ScanSearch className="w-3.5 h-3.5" />
                Soi Tin nhắn / QR / Link
              </button>
            </div>
          </div>

          <div className="lg:col-span-4">
            <LabModeBannerIllustration mode={mode} />
          </div>
        </div>

        {/* Keep CallLabPanel mounted so socket status & room stay live when switching tabs */}
        <div className={mode === 'call' ? 'block' : 'hidden'}>
          <CallLabPanel
            voiceEnabled={voiceEnabled}
            onConnectionChange={handleConnectionChange}
          />
        </div>
        {mode === 'xray' && <XRayLabPanel onOpenCallTab={() => setMode('call')} />}
      </main>
    </div>
  );
}

export default function LabPage() {
  return (
    <Suspense fallback={<div className="min-h-screen viet-craft-bg" />}>
      <LabContent />
    </Suspense>
  );
}
