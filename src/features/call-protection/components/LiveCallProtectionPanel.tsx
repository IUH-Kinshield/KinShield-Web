'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Play,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  Volume2,
} from 'lucide-react';
import { toast } from 'sonner';
import { LiveWaveform } from '@/components/LiveWaveform';
import { RiskRadialGauge } from '@/components/RiskRadialGauge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DEMO_SCENARIOS, type DemoScenario } from '@/lib/demo-scripts';
import {
  useCallAlertRealtime,
  useCallAlerts,
  useCreateFamily,
  useFamilies,
} from '../hooks/use-call-protection';
import {
  createWebCallMonitorClient,
  playCallWarningAudio,
  stopBinaryWarningAudio,
} from '../services/call-monitor-client';
import type { CallAnalysisEvent, CallMonitorStatus } from '../types';
import {
  isValidCallAudio,
  KILL_CHAIN_STAGE_LABELS,
  mapCallErrorMessage,
} from '../utils/call-protection';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface TranscriptEntry {
  id: string;
  text: string;
  sentAt: string;
}

interface LiveCallProtectionPanelProps {
  voiceEnabled: boolean;
  onConnectionChange: (connected: boolean) => void;
}

const PHASE_LABELS: Record<CallMonitorStatus, string> = {
  idle: 'Sẵn sàng — nhấn Bắt đầu bảo vệ để mở phiên /call-monitor',
  connecting: 'Đang kết nối máy chủ Core /call-monitor...',
  'server-session': 'Đang khởi tạo phiên phân tích cuộc gọi...',
  listening: 'Đang bảo vệ trực tiếp — sẵn sàng nhận thoại',
  analyzing: 'AI đang phân tích lời thoại & 6 vector tâm lý...',
  degraded: 'Phiên bảo vệ đã dừng do lỗi kết nối hoặc AI không khả dụng',
  stopped: 'Đã dừng phiên và xóa dữ liệu thoại tạm thời',
};

export function LiveCallProtectionPanel({
  voiceEnabled,
  onConnectionChange,
}: LiveCallProtectionPanelProps) {
  const familiesQuery = useFamilies();
  const createFamilyMutation = useCreateFamily();
  const families = useMemo(
    () => familiesQuery.data ?? [],
    [familiesQuery.data],
  );

  const [selectedFamilyId, setSelectedFamilyId] = useState<string | null>(null);
  const [newFamilyName, setNewFamilyName] = useState('Gia đình của tôi');

  const activeFamily = useMemo(() => {
    if (families.length === 0) return null;
    return families.find((f) => f.id === selectedFamilyId) ?? families[0];
  }, [families, selectedFamilyId]);

  const isParent = activeFamily?.viewerRole === 'PARENT';
  const isGuardian = activeFamily?.viewerRole === 'GUARDIAN';

  // Guardian alerts
  const alertsQuery = useCallAlerts(activeFamily?.id ?? null, isGuardian);
  const guardianConnected = useCallAlertRealtime(
    activeFamily?.id ?? null,
    isGuardian,
  );
  const alerts = useMemo(
    () => alertsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [alertsQuery.data],
  );

  // Parent live call monitor state
  const [status, setStatus] = useState<CallMonitorStatus>('idle');
  const [analysis, setAnalysis] = useState<CallAnalysisEvent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [manualText, setManualText] = useState('');
  const [isMicOn, setIsMicOn] = useState(false);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>(
    DEMO_SCENARIOS[0],
  );

  const clientRef = useRef<ReturnType<typeof createWebCallMonitorClient> | null>(
    null,
  );
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const demoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const voiceEnabledRef = useRef(voiceEnabled);
  const lastSpokenKeyRef = useRef<string | null>(null);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled) {
      stopBinaryWarningAudio();
    }
  }, [voiceEnabled]);

  const isSessionActive =
    status === 'connecting' ||
    status === 'server-session' ||
    status === 'listening' ||
    status === 'analyzing';

  const isConnected = isParent
    ? status === 'listening' || status === 'analyzing'
    : isGuardian
      ? guardianConnected
      : false;

  useEffect(() => {
    onConnectionChange(isConnected);
  }, [isConnected, onConnectionChange]);

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach(clearTimeout);
    demoTimersRef.current = [];
    setIsPlayingDemo(false);
  }, []);

  const stopMic = useCallback(() => {
    if (speechRef.current) {
      speechRef.current.onend = null;
      speechRef.current.stop();
      speechRef.current = null;
    }
    setIsMicOn(false);
  }, []);

  const stopSession = useCallback(() => {
    clearDemoTimers();
    stopMic();
    clientRef.current?.stop();
    clientRef.current = null;
    stopBinaryWarningAudio();
    setTranscripts([]);
    setAnalysis(null);
    lastSpokenKeyRef.current = null;
  }, [clearDemoTimers, stopMic]);

  // Clean up on unmount or when switching family
  useEffect(() => {
    return () => {
      clearDemoTimers();
      stopMic();
      clientRef.current?.stop();
      clientRef.current = null;
      stopBinaryWarningAudio();
    };
  }, [activeFamily?.id, clearDemoTimers, stopMic]);

  const startSession = useCallback(async (): Promise<boolean> => {
    if (!activeFamily || activeFamily.viewerRole !== 'PARENT') return false;

    clearDemoTimers();
    stopMic();
    clientRef.current?.stop();
    stopBinaryWarningAudio();
    setErrorMessage(null);
    setAnalysis(null);
    setTranscripts([]);
    lastSpokenKeyRef.current = null;

    const client = createWebCallMonitorClient({
      familyId: activeFamily.id,
      onStatus: (nextStatus) => {
        setStatus(nextStatus);
      },
      onAnalysis: (nextAnalysis) => {
        setAnalysis(nextAnalysis);
        setErrorMessage(null);

        if (
          voiceEnabledRef.current &&
          (nextAnalysis.level === 'BLOCK' || nextAnalysis.level === 'LOCKDOWN')
        ) {
          const speakKey = `${nextAnalysis.sessionId}:${nextAnalysis.level}:${nextAnalysis.voiceWarning ?? ''}`;
          if (lastSpokenKeyRef.current !== speakKey) {
            lastSpokenKeyRef.current = speakKey;
            void playCallWarningAudio(
              nextAnalysis.audioStatus === 'available'
                ? nextAnalysis.audio
                : null,
              nextAnalysis.voiceWarning,
            );
          }
        }
      },
      onError: (code) => {
        setErrorMessage(mapCallErrorMessage(code));
        clearDemoTimers();
        stopMic();
      },
    });

    clientRef.current = client;
    try {
      await client.start();
      return true;
    } catch {
      return false;
    }
  }, [activeFamily, clearDemoTimers, stopMic]);

  const sendTranscriptText = useCallback((raw: string) => {
    const sent = clientRef.current?.sendChunk(raw);
    if (!sent) return;
    setTranscripts((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: sent,
        sentAt: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      },
    ]);
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualText.trim();
    if (!trimmed) return;
    if (!clientRef.current || !isSessionActive) {
      toast.info('Hãy bấm "Bắt đầu bảo vệ" trước khi gửi lời thoại.');
      return;
    }
    sendTranscriptText(trimmed);
    setManualText('');
  };

  const toggleMic = async () => {
    if (isMicOn) {
      stopMic();
      return;
    }
    if (typeof window === 'undefined') return;

    const SpeechCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechCtor) {
      toast.error(
        'Trình duyệt không hỗ trợ Web Speech API. Hãy dùng Chrome/Edge hoặc nhập lời thoại thủ công.',
      );
      return;
    }

    if (!isSessionActive) {
      const ok = await startSession();
      if (!ok) return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = 'vi-VN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) {
          const text = result[0]?.transcript?.trim();
          if (text) sendTranscriptText(text);
        }
      }
    };

    recognition.onerror = () => {
      setIsMicOn(false);
    };

    recognition.onend = () => {
      setIsMicOn(false);
    };

    speechRef.current = recognition;
    recognition.start();
    setIsMicOn(true);
  };

  const runLiveScenario = async () => {
    if (isPlayingDemo) {
      clearDemoTimers();
      return;
    }

    const ready = isSessionActive ? true : await startSession();
    if (!ready) return;

    setIsPlayingDemo(true);
    let cumulative = 400;
    selectedScenario.steps.forEach((step, idx) => {
      const timer = setTimeout(() => {
        sendTranscriptText(step.text);
        if (idx === selectedScenario.steps.length - 1) {
          setIsPlayingDemo(false);
        }
      }, cumulative);
      demoTimersRef.current.push(timer);
      cumulative += 2_600;
    });
  };

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFamilyName.trim();
    if (!trimmed) return;
    try {
      const created = await createFamilyMutation.mutateAsync(trimmed);
      setSelectedFamilyId(created.id);
      toast.success(`Đã tạo vòng tròn gia đình "${created.name}".`);
    } catch {
      toast.error('Không thể tạo gia đình. Vui lòng thử lại.');
    }
  };

  const handleReplayAudio = async () => {
    if (!analysis) return;
    const res = await playCallWarningAudio(
      analysis.audioStatus === 'available' ? analysis.audio : null,
      analysis.voiceWarning,
    );
    if (res === 'unavailable') {
      toast.info('Âm thanh cảnh báo không khả dụng trên trình duyệt này.');
    }
  };

  if (familiesQuery.isPending) {
    return (
      <Card className="workspace-card rounded-2xl">
        <CardContent className="flex items-center gap-3 py-10 justify-center text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          Đang tải danh sách gia đình từ KinShield Core...
        </CardContent>
      </Card>
    );
  }

  if (familiesQuery.isError) {
    return (
      <Card className="workspace-card rounded-2xl border-destructive/30">
        <CardContent className="py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-destructive">
              Không thể tải thông tin gia đình từ Core API
            </p>
            <p className="text-xs text-muted-foreground">
              Hãy kiểm tra kinshield-core đang chạy và phiên đăng nhập còn hiệu lực.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void familiesQuery.refetch()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold hover:border-primary/50 cursor-pointer"
          >
            <RefreshCw className="size-3.5" />
            Thử lại
          </button>
        </CardContent>
      </Card>
    );
  }

  if (!activeFamily) {
    return (
      <Card className="workspace-card rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Users className="size-5 text-primary" />
            Tạo Vòng tròn Gia đình để kích hoạt Lớp 2
          </CardTitle>
          <CardDescription>
            Phiên giám sát cuộc gọi realtime (/call-monitor) và cảnh báo SOS gắn với một gia đình.
            Người tạo sẽ mặc định mang vai trò Cha Mẹ (PARENT).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => void handleCreateFamily(e)}
            className="flex flex-col sm:flex-row gap-3 max-w-lg"
          >
            <input
              type="text"
              value={newFamilyName}
              onChange={(e) => setNewFamilyName(e.target.value)}
              placeholder="Ví dụ: Gia đình ông bà Lan"
              className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={createFamilyMutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {createFamilyMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Tạo gia đình
            </button>
          </form>
        </CardContent>
      </Card>
    );
  }

  const riskScore = analysis?.riskScore ?? 0;
  const level = analysis?.level ?? 'SAFE';
  const stage = analysis?.stage ?? 0;

  return (
    <div className="space-y-5">
      {/* Family selector bar */}
      <Card className="workspace-card rounded-2xl">
        <CardContent className="py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="size-4 text-primary" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Gia đình:
            </span>
            <select
              aria-label="Chọn gia đình"
              value={activeFamily.id}
              onChange={(e) => setSelectedFamilyId(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-bold text-foreground outline-none focus:border-primary"
            >
              {families.map((family) => (
                <option key={family.id} value={family.id}>
                  {family.name} ({family.viewerRole === 'PARENT' ? 'Cha Mẹ' : 'Người bảo vệ'})
                </option>
              ))}
            </select>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
              isParent
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300'
            }`}
          >
            {isParent ? (
              <>
                <PhoneCall className="size-3.5" />
                Vai trò Cha Mẹ · Giám sát cuộc gọi
              </>
            ) : (
              <>
                <BellRing className="size-3.5" />
                Vai trò Người bảo vệ · Hộp thư SOS
              </>
            )}
          </span>
        </CardContent>
      </Card>

      {/* GUARDIAN VIEW */}
      {isGuardian && (
        <Card className="workspace-card rounded-2xl">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <ShieldAlert className="size-5 text-destructive" />
                Hộp thư Cảnh báo Cuộc gọi SOS (Realtime)
              </CardTitle>
              <CardDescription>
                Tự động nhận thông báo từ <code>/call-monitor</code> khi người thân gặp cuộc gọi nguy cơ cao (≥ 90 điểm).
              </CardDescription>
            </div>
            <button
              type="button"
              onClick={() => void alertsQuery.refetch()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold hover:border-primary/45 cursor-pointer"
            >
              <RefreshCw
                className={`size-3.5 ${alertsQuery.isFetching ? 'animate-spin' : ''}`}
              />
              Làm mới
            </button>
          </CardHeader>
          <CardContent className="space-y-3">
            {alertsQuery.isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-6">
                <Loader2 className="size-4 animate-spin text-primary" />
                Đang tải lịch sử cảnh báo SOS...
              </div>
            )}

            {alertsQuery.isError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                Không thể đọc cảnh báo SOS của gia đình này.
              </div>
            )}

            {!alertsQuery.isPending && !alertsQuery.isError && alerts.length === 0 && (
              <div className="rounded-xl border border-border bg-background/60 p-6 text-center space-y-1">
                <ShieldCheck className="size-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-foreground">
                  Chưa có cảnh báo SOS nào
                </p>
                <p className="text-xs text-muted-foreground">
                  Khi cuộc gọi của cha mẹ vượt ngưỡng nguy hiểm, cảnh báo sẽ xuất hiện ngay tại đây.
                </p>
              </div>
            )}

            {alerts.map((alert) => (
              <div
                key={alert.alertId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-destructive px-2.5 py-0.5 text-xs font-extrabold text-destructive-foreground">
                      SOS · {alert.riskScore}/100
                    </span>
                    <span className="text-sm font-bold text-foreground">
                      {KILL_CHAIN_STAGE_LABELS[alert.stage] ?? `Giai đoạn ${alert.stage}`}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Mã cảnh báo: <code>{alert.alertId}</code>
                  </p>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  {new Date(alert.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
            ))}

            {alertsQuery.hasNextPage && (
              <button
                type="button"
                disabled={alertsQuery.isFetchingNextPage}
                onClick={() => void alertsQuery.fetchNextPage()}
                className="w-full rounded-xl border border-border bg-card py-2.5 text-xs font-bold hover:border-primary/45 cursor-pointer disabled:opacity-60"
              >
                {alertsQuery.isFetchingNextPage ? 'Đang tải thêm...' : 'Xem cảnh báo cũ hơn'}
              </button>
            )}
          </CardContent>
        </Card>
      )}

      {/* PARENT VIEW */}
      {isParent && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left column: Controls + Transcript */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="workspace-card rounded-2xl">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="font-serif text-lg flex items-center gap-2">
                      <PhoneCall className="size-4 text-primary" />
                      Phiên bảo vệ cuộc gọi trực tiếp
                    </CardTitle>
                    <CardDescription className="mt-0.5">
                      {errorMessage ?? PHASE_LABELS[status]}
                    </CardDescription>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isSessionActive ? (
                      <button
                        type="button"
                        onClick={() => void startSession()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-primary-foreground shadow-sm hover:opacity-95 cursor-pointer"
                      >
                        <PhoneCall className="size-3.5" />
                        Bắt đầu bảo vệ
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopSession}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-extrabold text-destructive hover:bg-destructive/15 cursor-pointer"
                      >
                        <PhoneOff className="size-3.5" />
                        Dừng &amp; xóa thoại
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void toggleMic()}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        isMicOn
                          ? 'border-destructive bg-destructive text-destructive-foreground'
                          : 'border-border bg-card text-foreground hover:border-primary/50'
                      }`}
                    >
                      {isMicOn ? (
                        <>
                          <MicOff className="size-3.5" />
                          Tắt Micro
                        </>
                      ) : (
                        <>
                          <Mic className="size-3.5" />
                          Nghe Micro
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-background/70 p-3">
                  <LiveWaveform active={isSessionActive} riskScore={riskScore} />
                </div>

                {errorMessage && (
                  <div className="rounded-xl border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive flex items-center gap-2">
                    <AlertTriangle className="size-4 shrink-0" />
                    {errorMessage}
                  </div>
                )}

                {/* Live scenario runner through REAL Core -> AI pipeline */}
                <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                      Thử nghiệm nhanh qua Core → AI thật
                    </span>
                    <button
                      type="button"
                      onClick={() => void runLiveScenario()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary/80 cursor-pointer"
                    >
                      <Play className="size-3.5 text-primary" />
                      {isPlayingDemo ? 'Dừng kịch bản' : 'Chạy kịch bản mẫu'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DEMO_SCENARIOS.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setSelectedScenario(sc)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                          selectedScenario.id === sc.id
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {sc.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manual transcript sender */}
                <form onSubmit={handleManualSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder="Nhập câu nói từ cuộc gọi để AI phân tích (tự che OTP/CCCD/SĐT)..."
                    className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={!isSessionActive || !manualText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-primary-foreground disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="size-3.5" />
                    Gửi
                  </button>
                </form>

                {/* Redacted transcript feed */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-muted-foreground">
                    Bản chép lời tạm thời đã che dữ liệu nhạy cảm ({transcripts.length})
                  </p>
                  <div className="max-h-56 overflow-y-auto space-y-2 rounded-xl border border-border bg-background/50 p-3">
                    {transcripts.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-6">
                        Chưa có lời thoại nào. Dữ liệu chỉ lưu tạm trong bộ nhớ phiên và sẽ xóa khi dừng.
                      </p>
                    ) : (
                      transcripts.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-lg border border-border/70 bg-card px-3 py-2 text-xs"
                        >
                          <span className="font-mono text-[10px] text-muted-foreground mr-2">
                            [{entry.sentAt}]
                          </span>
                          <span className="text-foreground">{entry.text}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: Live Risk Score + Kill Chain + Intervention */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="workspace-card rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-lg">
                  Đánh giá Rủi ro Thời gian thực
                </CardTitle>
                <CardDescription>
                  {KILL_CHAIN_STAGE_LABELS[stage] ?? `Giai đoạn ${stage}`}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <RiskRadialGauge score={riskScore} level={level} />

                {/* 4-step Kill Chain bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
                    <span>Kill Chain thao túng</span>
                    <span>Bước {stage}/4</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-2 rounded-full transition-colors ${
                          stage >= step
                            ? step >= 4
                              ? 'bg-destructive'
                              : step >= 3
                                ? 'bg-amber-500'
                                : 'bg-primary'
                            : 'bg-secondary'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Intervention card */}
                {!analysis ? (
                  <div className="rounded-xl border border-border bg-background/60 p-4 text-xs text-muted-foreground">
                    {status === 'analyzing'
                      ? 'Đang phân tích — chưa có kết luận an toàn.'
                      : 'Chưa có kết quả phân tích. Hãy bật phiên và gửi lời thoại.'}
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border p-4 space-y-2.5 ${
                      level === 'LOCKDOWN' || level === 'BLOCK'
                        ? 'border-destructive/40 bg-destructive/10'
                        : level === 'WARN'
                          ? 'border-amber-500/40 bg-amber-500/10'
                          : 'border-emerald-500/35 bg-emerald-500/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider">
                        {level === 'LOCKDOWN'
                          ? 'Khẩn cấp · Nguy cơ lừa đảo rất cao'
                          : level === 'BLOCK'
                            ? 'Cảnh báo mạnh · Dừng nghe theo'
                            : level === 'WARN'
                              ? 'Nghi vấn · Hãy hỏi vặn lại'
                              : 'Chưa phát hiện dấu hiệu rủi ro cao'}
                      </span>
                      {level === 'SAFE' ? (
                        <CheckCircle2 className="size-4 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="size-4 text-destructive" />
                      )}
                    </div>

                    {analysis.counterQuestion && (
                      <div className="rounded-lg bg-background/80 p-3 text-xs space-y-1">
                        <p className="font-bold text-foreground">
                          Câu hỏi vặn gợi ý cho cha mẹ:
                        </p>
                        <p className="text-foreground/90">
                          “{analysis.counterQuestion}”
                        </p>
                      </div>
                    )}

                    {analysis.voiceWarning && (
                      <div className="rounded-lg bg-background/80 p-3 text-xs space-y-2">
                        <p className="font-bold text-destructive">
                          Lời cảnh báo giọng nói:
                        </p>
                        <p className="text-foreground">{analysis.voiceWarning}</p>
                        {(analysis.audioStatus === 'available' &&
                          isValidCallAudio(analysis.audio)) ||
                        analysis.voiceWarning ? (
                          <button
                            type="button"
                            onClick={() => void handleReplayAudio()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/15 cursor-pointer"
                          >
                            <Volume2 className="size-3.5" />
                            Phát lại giọng cảnh báo
                          </button>
                        ) : null}
                      </div>
                    )}

                    {analysis.alertStatus !== 'not_requested' && (
                      <div className="rounded-lg border border-destructive/30 bg-background/90 px-3 py-2 text-xs font-semibold">
                        {analysis.alertStatus === 'confirmed'
                          ? 'Đã gửi và xác nhận lưu cảnh báo SOS cho Người bảo vệ trong gia đình.'
                          : 'Chưa xác nhận lưu cảnh báo SOS — hãy gọi ngay cho người thân để kiểm chứng.'}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
