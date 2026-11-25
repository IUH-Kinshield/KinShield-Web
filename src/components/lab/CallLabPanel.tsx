'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Lock,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  User,
  Users,
  Volume2,
  Wallet,
} from 'lucide-react';
import { LiveWaveform } from '@/components/LiveWaveform';
import { RiskRadialGauge } from '@/components/RiskRadialGauge';
import { DEMO_SCENARIOS, type DemoScenario } from '@/lib/demo-scripts';
import type { FamilyRoomState } from '@/lib/kinshield-types';
import { playVoiceWarning, stopVoiceWarning } from '@/lib/tts-player';

const WS_BASE = (
  process.env.NEXT_PUBLIC_WS_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') ||
  ''
).replace(/\/$/, '');

const ROOM_ID = 'FAM-2026';

const PSYCH_META = [
  { key: 'authority', label: 'Giả danh uy quyền' },
  { key: 'urgency', label: 'Ép thời gian khẩn cấp' },
  { key: 'fear', label: 'Đe dọa / Gây hoảng loạn' },
  { key: 'isolation', label: 'Cô lập bí mật' },
  { key: 'greed', label: 'Mồi nhử / Hoàn tiền' },
  { key: 'financial', label: 'Đòi OTP / Chuyển tiền' },
] as const;

const INITIAL_STATE: FamilyRoomState = {
  roomId: ROOM_ID,
  status: 'MONITORING',
  thresholdVnd: 5_000_000,
  riskScore: 0,
  level: 'SAFE',
  killChainStage: 0,
  killChainLabel: 'Hội thoại bình thường',
  psychVectors: {
    authority: 0,
    urgency: 0,
    fear: 0,
    isolation: 0,
    greed: 0,
    financial: 0,
  },
  detectedTactics: [],
  counterQuestion: null,
  voiceWarningScript: null,
  engine: 'standby',
  transcript: [],
  pendingTransfer: null,
  members: [],
  resolutionMessage: null,
  updatedAt: '',
};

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

interface CallLabPanelProps {
  voiceEnabled: boolean;
  onConnectionChange: (connected: boolean) => void;
}

export function CallLabPanel({
  voiceEnabled,
  onConnectionChange,
}: CallLabPanelProps) {
  const [roomState, setRoomState] = useState<FamilyRoomState>(INITIAL_STATE);
  const [connected, setConnected] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>(
    DEMO_SCENARIOS[0],
  );
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [manualText, setManualText] = useState('');
  const [manualSpeaker, setManualSpeaker] = useState<'caller' | 'parent'>('caller');
  const [isMicOn, setIsMicOn] = useState(false);
  const [guardianShaking, setGuardianShaking] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);

  const parentSocketRef = useRef<Socket | null>(null);
  const guardianSocketRef = useRef<Socket | null>(null);
  const demoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const lastSpokenRef = useRef<string | null>(null);
  const voiceEnabledRef = useRef(voiceEnabled);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled) stopVoiceWarning();
  }, [voiceEnabled]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomState.transcript.length]);

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach(clearTimeout);
    demoTimersRef.current = [];
    setIsPlayingDemo(false);
  }, []);

  useEffect(() => {
    const parentSocket = io(`${WS_BASE}/family`, {
      transports: ['websocket', 'polling'],
    });
    parentSocketRef.current = parentSocket;

    parentSocket.on('connect', () => {
      setConnected(true);
      onConnectionChange(true);
      parentSocket.emit('join_room', {
        roomId: ROOM_ID,
        role: 'parent',
        memberName: 'Mẹ (Nguyễn Thị Lan)',
      });
    });

    parentSocket.on('disconnect', () => {
      setConnected(false);
      onConnectionChange(false);
    });

    parentSocket.on('room_state', (next: FamilyRoomState) => {
      setRoomState(next);
    });

    parentSocket.on(
      'guardian_emergency',
      (payload: { voiceWarningScript?: string | null }) => {
        setGuardianShaking(true);
        setTimeout(() => setGuardianShaking(false), 1600);
        if (
          voiceEnabledRef.current &&
          payload.voiceWarningScript &&
          lastSpokenRef.current !== payload.voiceWarningScript
        ) {
          lastSpokenRef.current = payload.voiceWarningScript;
          void playVoiceWarning(payload.voiceWarningScript);
        }
      },
    );

    parentSocket.on('protection_resolved', () => {
      stopVoiceWarning();
    });

    const guardianSocket = io(`${WS_BASE}/family`, {
      transports: ['websocket', 'polling'],
    });
    guardianSocketRef.current = guardianSocket;
    guardianSocket.on('connect', () => {
      guardianSocket.emit('join_room', {
        roomId: ROOM_ID,
        role: 'guardian',
        memberName: 'Con (Người bảo hộ)',
      });
    });

    return () => {
      clearDemoTimers();
      stopVoiceWarning();
      speechRef.current?.stop();
      parentSocket.disconnect();
      guardianSocket.disconnect();
    };
  }, [clearDemoTimers, onConnectionChange]);

  useEffect(() => {
    if (roomState.status !== 'LOCKDOWN' || !roomState.pendingTransfer) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [roomState.status, roomState.pendingTransfer]);

  const coolOffText = (() => {
    if (roomState.status !== 'LOCKDOWN' || !roomState.pendingTransfer) {
      return '03:00';
    }
    const endMs = new Date(roomState.pendingTransfer.coolOffEndsAt).getTime();
    const refNow =
      nowMs > 0 ? nowMs : new Date(roomState.pendingTransfer.frozenAt).getTime();
    const diffSec = Math.max(0, Math.floor((endMs - refNow) / 1000));
    const mm = String(Math.floor(diffSec / 60)).padStart(2, '0');
    const ss = String(diffSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  })();

  const emitReset = useCallback(() => {
    clearDemoTimers();
    stopVoiceWarning();
    lastSpokenRef.current = null;
    parentSocketRef.current?.emit('reset_room', { roomId: ROOM_ID });
  }, [clearDemoTimers]);

  const startDemoScenario = () => {
    clearDemoTimers();
    stopVoiceWarning();
    lastSpokenRef.current = null;
    parentSocketRef.current?.emit('reset_room', { roomId: ROOM_ID });
    setIsPlayingDemo(true);

    selectedScenario.steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        parentSocketRef.current?.emit('send_call_chunk', {
          roomId: ROOM_ID,
          speaker: step.speaker,
          text: step.text,
          amountVnd: selectedScenario.amountVnd,
          targetAccount: selectedScenario.targetAccount,
          recipientName: selectedScenario.recipientName,
        });
        if (idx === selectedScenario.steps.length - 1) {
          setIsPlayingDemo(false);
        }
      }, step.delayMs);
      demoTimersRef.current.push(t);
    });
  };

  const handleSendManual = () => {
    const text = manualText.trim();
    if (!text) return;
    parentSocketRef.current?.emit('send_call_chunk', {
      roomId: ROOM_ID,
      speaker: manualSpeaker,
      text,
      amountVnd: selectedScenario.amountVnd,
      targetAccount: selectedScenario.targetAccount,
      recipientName: selectedScenario.recipientName,
    });
    setManualText('');
  };

  const handleSimulateTransfer = () => {
    parentSocketRef.current?.emit('simulate_transfer', {
      roomId: ROOM_ID,
      amountVnd: selectedScenario.amountVnd,
      targetAccount: selectedScenario.targetAccount,
      recipientName: selectedScenario.recipientName,
      isNewRecipient: true,
    });
  };

  const handleGuardianDecision = (decision: 'block' | 'approve') => {
    const sock = guardianSocketRef.current ?? parentSocketRef.current;
    sock?.emit('guardian_decision', { roomId: ROOM_ID, decision });
  };

  const handleThresholdChange = (value: number) => {
    const sock = guardianSocketRef.current ?? parentSocketRef.current;
    sock?.emit('update_threshold', { roomId: ROOM_ID, thresholdVnd: value });
  };

  const handleParentSafeExit = () => {
    parentSocketRef.current?.emit('parent_safe_exit', { roomId: ROOM_ID });
  };

  const toggleLiveMic = () => {
    if (isMicOn) {
      speechRef.current?.stop();
      setIsMicOn(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SpeechCtor) {
      alert(
        'Trình duyệt chưa hỗ trợ Web Speech API. Hãy dùng Chrome/Edge hoặc chạy kịch bản mẫu.',
      );
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = 'vi-VN';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const spoken = event.results[i][0].transcript.trim();
          if (spoken) {
            parentSocketRef.current?.emit('send_call_chunk', {
              roomId: ROOM_ID,
              speaker: 'caller',
              text: spoken,
              amountVnd: selectedScenario.amountVnd,
              targetAccount: selectedScenario.targetAccount,
              recipientName: selectedScenario.recipientName,
            });
          }
        }
      }
    };
    recognition.onerror = () => setIsMicOn(false);
    recognition.onend = () => setIsMicOn(false);
    recognition.start();
    speechRef.current = recognition;
    setIsMicOn(true);
  };

  const callIsActive = isPlayingDemo || isMicOn || roomState.transcript.length > 0;

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <section className="craft-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary">
            <Radio className="w-4 h-4 text-primary" />
            Kịch bản mô phỏng ({ROOM_ID})
            <span className="font-mono font-normal text-muted-foreground normal-case">
              • Engine: {roomState.engine}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={startDemoScenario}
              disabled={!connected || isPlayingDemo}
              className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground font-bold text-xs shadow-sm cursor-pointer transition"
            >
              <Play className="w-3.5 h-3.5" />
              {isPlayingDemo ? 'Đang chạy...' : 'Chạy kịch bản'}
            </button>
            <button
              onClick={toggleLiveMic}
              disabled={!connected}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-bold text-xs cursor-pointer transition ${
                isMicOn
                  ? 'border-destructive bg-destructive text-destructive-foreground animate-pulse'
                  : 'border-success-foreground/30 bg-success hover:bg-success-foreground/15 text-success-foreground'
              }`}
            >
              {isMicOn ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {isMicOn ? 'Tắt Mic' : 'Mic Live'}
            </button>
            <button
              onClick={handleSimulateTransfer}
              disabled={!connected}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-primary/35 bg-accent hover:bg-accent/80 text-primary font-bold text-xs cursor-pointer transition"
            >
              <Wallet className="w-3.5 h-3.5" />
              Chuyển {selectedScenario.amountVnd.toLocaleString('vi-VN')}₫
            </button>
            <button
              onClick={emitReset}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {DEMO_SCENARIOS.map((sc) => {
            const active = selectedScenario.id === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => setSelectedScenario(sc)}
                className={`text-left px-4 py-3 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-primary bg-secondary/80'
                    : 'border-border bg-background/70 hover:border-border'
                }`}
              >
                <span className="font-extrabold text-sm text-foreground truncate">
                  {sc.title}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-accent text-primary font-mono text-xs font-bold shrink-0">
                  {sc.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3-Column Lab Stage: Parent Phone | AI Telemetry | Guardian Phone */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT: PARENT PHONE */}
        <div className="lg:col-span-4 phone-bezel relative rounded-[2.6rem] p-4 flex flex-col justify-between min-h-[610px] overflow-hidden">
          <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-mono font-bold text-muted-foreground">
            <span>21:25</span>
            <div className="w-20 h-4 rounded-full bg-foreground" />
            <span>5G • 98%</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2 font-extrabold text-xs text-foreground">
              <div className="w-7 h-7 rounded-lg bg-accent text-primary flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div>MÁY CỦA MẸ</div>
                <div className="text-[11px] font-medium text-muted-foreground">Chế độ Chữ Lớn</div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                roomState.level === 'LOCKDOWN' || roomState.level === 'BLOCK'
                  ? 'bg-destructive text-destructive-foreground'
                  : roomState.level === 'WARN'
                    ? 'bg-warning text-warning-foreground'
                    : 'bg-success text-success-foreground'
              }`}
            >
              {roomState.level}
            </span>
          </div>

          <div className="mt-3 rounded-2xl border border-border bg-background p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-foreground font-bold truncate">
                <PhoneCall className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate">{selectedScenario.callerLabel}</span>
              </span>
              {isMicOn && (
                <span className="text-destructive font-mono text-[11px] font-extrabold animate-pulse shrink-0">
                  ● MIC
                </span>
              )}
            </div>
            <LiveWaveform active={callIsActive} riskScore={roomState.riskScore} />
          </div>

          <div className="mt-3 flex-1 max-h-[260px] overflow-y-auto thin-scroll space-y-2.5 pr-1">
            {roomState.transcript.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-14 px-4 space-y-2">
                <div className="w-10 h-10 rounded-full bg-background border border-border mx-auto flex items-center justify-center text-primary">
                  <Mic className="w-4 h-4" />
                </div>
                <p>
                  Bấm <strong>Chạy kịch bản</strong> hoặc <strong>Mic Live</strong> để kiểm
                  thử AI bắt bài từng câu nói.
                </p>
              </div>
            ) : (
              roomState.transcript.map((item) => (
                <div
                  key={item.id}
                  className={`anim-fade-up p-3 rounded-2xl text-xs leading-relaxed border ${
                    item.speaker === 'caller'
                      ? 'bg-background border-border mr-3'
                      : 'bg-secondary border-primary/20 ml-5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`inline-flex items-center gap-1 font-extrabold ${
                        item.speaker === 'caller' ? 'text-primary' : 'text-primary'
                      }`}
                    >
                      <User className="w-3 h-3" />
                      {item.speaker === 'caller' ? 'Đầu dây bên kia' : 'Mẹ'}
                    </span>
                    {item.speaker === 'caller' && item.riskScore >= 55 && (
                      <span className="px-1.5 py-0.5 rounded bg-destructive/10 text-destructive font-mono text-[11px] font-bold">
                        {item.riskScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-foreground font-medium">{item.text}</p>
                </div>
              ))
            )}
            <div ref={transcriptEndRef} />
          </div>

          {roomState.counterQuestion && roomState.status === 'MONITORING' && (
            <div className="mt-2.5 rounded-2xl border border-warning-foreground/50 bg-warning p-3 text-xs space-y-1 anim-fade-up">
              <div className="font-extrabold text-warning-foreground flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Gợi ý câu hỏi kiểm chứng:
              </div>
              <p className="text-foreground leading-relaxed font-medium">
                {roomState.counterQuestion}
              </p>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-border">
            <div className="flex gap-1.5 text-xs">
              <select
                value={manualSpeaker}
                onChange={(e) => setManualSpeaker(e.target.value as 'caller' | 'parent')}
                className="px-2 py-2 rounded-xl bg-background border border-border text-xs font-bold text-foreground"
              >
                <option value="caller">Kẻ gọi</option>
                <option value="parent">Mẹ</option>
              </select>
              <input
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendManual()}
                placeholder="Gõ câu nói test AI..."
                className="flex-1 px-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary focus:bg-card"
              />
              <button
                onClick={handleSendManual}
                className="px-3 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                title="Gửi phân tích"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {roomState.status === 'LOCKDOWN' && (
            <div className="absolute inset-0 z-20 bg-destructive text-destructive-foreground p-5 flex flex-col justify-between rounded-[2.2rem] anim-fade-up">
              <div className="text-center space-y-2 pt-3">
                <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-card text-destructive mx-auto shadow-lg">
                  <ShieldAlert className="w-7 h-7" />
                  <span className="absolute inset-0 rounded-full border-4 border-primary-foreground/70 anim-pulse-ring" />
                </div>
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-destructive-foreground">
                  Lớp 2 • Can Thiệp Khẩn Cấp
                </div>
                <h3 className="text-lg font-extrabold leading-snug">
                  DỪNG LẠI NGAY! PHÁT HIỆN LỪA ĐẢO
                </h3>
              </div>

              <div className="rounded-2xl bg-background text-foreground p-4 shadow-lg space-y-2.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-destructive">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4" /> Trợ lý AI đọc tiếng Việt
                  </span>
                  <div className="flex items-end gap-0.5 h-4">
                    {[0, 120, 240, 360, 180].map((d) => (
                      <span
                        key={d}
                        className="w-1 bg-destructive rounded-full anim-voice-bar"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm font-semibold leading-relaxed text-foreground">
                  &ldquo;
                  {roomState.voiceWarningScript ??
                    'Cô chú dừng lại ngay! Tuyệt đối không chuyển tiền và không đọc mã OTP!'}
                  &rdquo;
                </p>
                <button
                  onClick={() =>
                    roomState.voiceWarningScript &&
                    void playVoiceWarning(roomState.voiceWarningScript)
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary underline cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Nghe lại cảnh báo
                </button>
              </div>

              <div className="rounded-2xl bg-foreground/20 border border-primary-foreground/20 p-3.5 text-center space-y-1">
                <div className="text-[11px] text-destructive-foreground font-bold uppercase tracking-wider">
                  Lớp 3 • Hạ Nhiệt &amp; Chờ Con Đồng Duyệt
                </div>
                <div className="text-3xl font-mono font-extrabold text-primary-foreground tabular-nums">
                  {coolOffText}
                </div>
                <div className="text-xs font-semibold text-primary-foreground inline-flex items-center justify-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5" /> Đã báo động sang Máy Con
                </div>
              </div>

              <button
                onClick={handleParentSafeExit}
                className="w-full py-3.5 rounded-xl bg-card text-destructive hover:bg-destructive/10 font-extrabold text-xs shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" />
                Cúp Máy Ngay &amp; Hủy Giao Dịch
              </button>
            </div>
          )}

          {roomState.status === 'BLOCKED_SAFE' && (
            <div className="absolute inset-0 z-30 bg-background/96 backdrop-blur-md p-6 flex flex-col items-center justify-center text-center space-y-4 border-4 border-success-foreground rounded-[2.2rem] anim-fade-up">
              <div className="relative w-16 h-16 rounded-full bg-success text-success-foreground flex items-center justify-center">
                <ShieldCheck className="w-9 h-9" />
                <span className="absolute inset-0 rounded-full border-2 border-success-foreground anim-pulse-ring" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-success-foreground">
                Bảo Vệ Thành Công
              </div>
              <h3 className="text-xl font-extrabold text-foreground">
                {roomState.pendingTransfer
                  ? `${roomState.pendingTransfer.amountVnd.toLocaleString('vi-VN')}₫ ĐÃ ĐƯỢC CỨU!`
                  : 'GIAO DỊCH ĐÃ HỦY AN TOÀN!'}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                {roomState.resolutionMessage}
              </p>
              <button
                onClick={emitReset}
                className="px-5 py-2.5 rounded-xl bg-success-foreground hover:bg-success-foreground/90 text-primary-foreground text-xs font-bold shadow-sm cursor-pointer"
              >
                Thử kịch bản khác
              </button>
            </div>
          )}
        </div>

        {/* CENTER: AI TELEMETRY */}
        <div className="lg:col-span-4 craft-card rounded-3xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-1 border-b border-border pb-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-primary">
              Lõi AI Threat Engine
            </div>
            <div className="text-xs text-muted-foreground font-medium">
              {roomState.killChainLabel}
            </div>
          </div>

          <RiskRadialGauge score={roomState.riskScore} level={roomState.level} />

          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Chuỗi Kịch Bản (Kill-Chain)
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
              {[
                { n: 1, t: 'Giả danh' },
                { n: 2, t: 'Gây sợ' },
                { n: 3, t: 'Cô lập' },
                { n: 4, t: 'Chiếm tiền' },
              ].map((s) => {
                const active = roomState.killChainStage >= s.n;
                return (
                  <div
                    key={s.n}
                    className={`p-2 rounded-xl border transition font-semibold ${
                      active
                        ? s.n === 4
                          ? 'border-destructive/30 bg-destructive/10 text-destructive'
                          : 'border-warning-foreground/50 bg-warning text-warning-foreground'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    <div className="font-mono font-extrabold">B{s.n}</div>
                    <div className="mt-0.5 text-[11px]">{s.t}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 flex-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              6 Vector Tâm Lý (Cialdini)
            </div>
            <div className="space-y-2.5 text-xs">
              {PSYCH_META.map((m) => {
                const val = roomState.psychVectors[m.key];
                const barColor =
                  val >= 75 ? 'bg-chart-3' : val >= 45 ? 'bg-chart-4' : 'bg-chart-1';
                return (
                  <div key={m.key}>
                    <div className="flex justify-between mb-1">
                      <span className="text-foreground font-medium">{m.label}</span>
                      <span className="font-mono font-extrabold text-foreground tabular-nums">
                        {val}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {roomState.detectedTactics.length > 0 && (
            <div className="rounded-2xl border border-primary/30 bg-accent p-3.5 space-y-1.5 text-xs">
              <div className="font-extrabold text-primary">Thủ đoạn AI vừa bắt được:</div>
              <ul className="space-y-1 text-foreground list-disc pl-4 font-medium">
                {roomState.detectedTactics.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT: GUARDIAN PHONE */}
        <div
          className={`lg:col-span-4 phone-bezel rounded-[2.6rem] p-4 flex flex-col justify-between min-h-[610px] transition ${
            roomState.status === 'LOCKDOWN' ? 'ring-4 ring-destructive/35' : ''
          } ${guardianShaking ? 'anim-phone-shake' : ''}`}
        >
          <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-mono font-bold text-muted-foreground">
            <span>21:25</span>
            <div className="w-20 h-4 rounded-full bg-foreground" />
            <span>Wi-Fi • 94%</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2 font-extrabold text-xs text-foreground">
              <div className="w-7 h-7 rounded-lg bg-secondary text-primary flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div>MÁY CỦA CON</div>
                <div className="text-[11px] font-medium text-muted-foreground">Người Bảo Hộ</div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                roomState.status === 'LOCKDOWN'
                  ? 'bg-destructive text-destructive-foreground animate-pulse'
                  : roomState.status === 'BLOCKED_SAFE'
                    ? 'bg-success text-success-foreground'
                    : 'bg-secondary text-primary'
              }`}
            >
              {roomState.status === 'LOCKDOWN'
                ? 'KHẨN CẤP'
                : roomState.status === 'BLOCKED_SAFE'
                  ? 'ĐÃ CHẶN'
                  : 'TRỰC TUYẾN'}
            </span>
          </div>

          {roomState.status === 'LOCKDOWN' && roomState.pendingTransfer ? (
            <div className="flex-1 flex flex-col justify-between py-4 space-y-4 anim-fade-up">
              <div className="rounded-2xl border-2 border-destructive/30 bg-destructive/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-destructive">
                    <BellRing className="w-3.5 h-3.5" /> Yêu Cầu Đồng Duyệt
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground font-mono text-xs font-bold">
                    {roomState.riskScore}/100
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-foreground">
                  Mẹ có nguy cơ bị lừa chuyển tiền!
                </h3>
                <div className="space-y-2 text-xs bg-card rounded-xl p-3 border border-destructive/20 shadow-2xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Số tiền tạm giữ:</span>
                    <strong className="text-destructive font-mono text-sm">
                      {roomState.pendingTransfer.amountVnd.toLocaleString('vi-VN')}₫
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">STK đích:</span>
                    <strong className="text-right text-foreground">
                      {roomState.pendingTransfer.targetAccount}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Lý do AI chặn:</span>
                    <strong className="text-right text-warning-foreground">
                      {roomState.pendingTransfer.reason}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Hạ nhiệt còn:</span>
                    <strong className="font-mono text-destructive">{coolOffText}</strong>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => handleGuardianDecision('block')}
                  className="btn-shimmer w-full py-3.5 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground font-extrabold text-xs shadow-lg shadow-destructive/25 cursor-pointer transition inline-flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4" />
                  CHẶN GIAO DỊCH &amp; GỌI MẸ
                </button>
                <button
                  onClick={() => handleGuardianDecision('approve')}
                  className="w-full py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-bold text-xs cursor-pointer transition"
                >
                  Đã gọi xác minh — Giao dịch an toàn
                </button>
              </div>
            </div>
          ) : roomState.status === 'BLOCKED_SAFE' || roomState.status === 'APPROVED' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-5 space-y-3 anim-fade-up">
              <div className="w-16 h-16 rounded-full bg-success text-success-foreground flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="font-extrabold text-base text-success-foreground">
                {roomState.status === 'BLOCKED_SAFE'
                  ? 'Đã Chặn Thành Công!'
                  : 'Đã Xác Minh & Mở Khóa'}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                {roomState.resolutionMessage}
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between py-4 space-y-4">
              <div className="flex flex-col items-center text-center space-y-3 pt-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary to-accent border border-border flex items-center justify-center text-primary">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div className="font-extrabold text-sm text-foreground">
                  Khiên Gia Đình Đang Trực Chiến
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed px-2">
                  Tự động yêu cầu đồng duyệt khi chuyển vượt ngưỡng tới STK lạ hoặc cuộc gọi có
                  rủi ro &ge; 75/100.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-background p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-primary inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5" /> Ngưỡng đồng duyệt
                  </span>
                  <span className="font-mono font-extrabold text-primary">
                    {roomState.thresholdVnd.toLocaleString('vi-VN')}₫
                  </span>
                </div>
                <input
                  type="range"
                  min={1_000_000}
                  max={30_000_000}
                  step={1_000_000}
                  value={Math.min(30_000_000, roomState.thresholdVnd)}
                  onChange={(e) => handleThresholdChange(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-muted-foreground">
                  <span>1 triệu</span>
                  <span>15 triệu</span>
                  <span>30 triệu</span>
                </div>
              </div>

              <div className="rounded-2xl border border-success-foreground/25 bg-success p-3.5 text-left text-xs space-y-1">
                <div className="font-extrabold text-success-foreground inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Privacy-by-Design
                </div>
                <p className="text-success-foreground leading-relaxed">
                  Không nghe lén hội thoại riêng tư — chỉ gửi thẻ báo động khi AI phát hiện nguy
                  cơ mất tiền.
                </p>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <span>Phòng: {ROOM_ID}</span>
            <span className="font-mono font-bold text-success-foreground">● Realtime</span>
          </div>
        </div>
      </section>
    </div>
  );
}
