'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Home,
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
  VolumeX,
  Wallet,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { LiveWaveform } from '@/components/LiveWaveform';
import { RiskRadialGauge } from '@/components/RiskRadialGauge';
import { DEMO_SCENARIOS, type DemoScenario } from '@/lib/demo-scripts';
import type { FamilyRoomState } from '@/lib/kinshield-types';
import { playVoiceWarning, stopVoiceWarning } from '@/lib/tts-player';

const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL?.replace(/\/$/, '') ?? 'http://localhost:4000';

type ViewMode = 'split' | 'parent' | 'guardian';

const PSYCH_META = [
  { key: 'authority', label: 'Giả danh uy quyền' },
  { key: 'urgency', label: 'Ép thời gian khẩn cấp' },
  { key: 'fear', label: 'Đe dọa / Gây hoảng loạn' },
  { key: 'isolation', label: 'Cô lập bí mật' },
  { key: 'greed', label: 'Mồi nhử / Hoàn tiền' },
  { key: 'financial', label: 'Đòi OTP / Chuyển tiền' },
] as const;

const INITIAL_STATE: FamilyRoomState = {
  roomId: 'FAM-2026',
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

export default function FamilyCoSignPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [roomInput, setRoomInput] = useState('FAM-2026');
  const [activeRoom, setActiveRoom] = useState('FAM-2026');
  const [roomState, setRoomState] = useState<FamilyRoomState>(INITIAL_STATE);
  const [connected, setConnected] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>(
    DEMO_SCENARIOS[0],
  );
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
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
    const cleanRoom = activeRoom.trim().toUpperCase() || 'FAM-2026';

    const parentSocket = io(`${WS_BASE}/family`, {
      transports: ['websocket', 'polling'],
    });
    parentSocketRef.current = parentSocket;

    parentSocket.on('connect', () => {
      setConnected(true);
      parentSocket.emit('join_room', {
        roomId: cleanRoom,
        role: viewMode === 'guardian' ? 'guardian' : 'parent',
        memberName:
          viewMode === 'guardian' ? 'Con (Thiết bị bảo hộ)' : 'Mẹ (Nguyễn Thị Lan)',
      });
    });

    parentSocket.on('disconnect', () => {
      setConnected(false);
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

    let guardianSocket: Socket | null = null;
    if (viewMode === 'split') {
      guardianSocket = io(`${WS_BASE}/family`, {
        transports: ['websocket', 'polling'],
      });
      guardianSocketRef.current = guardianSocket;
      guardianSocket.on('connect', () => {
        guardianSocket?.emit('join_room', {
          roomId: cleanRoom,
          role: 'guardian',
          memberName: 'Con (Người bảo hộ)',
        });
      });
    } else {
      guardianSocketRef.current = null;
    }

    return () => {
      clearDemoTimers();
      stopVoiceWarning();
      parentSocket.disconnect();
      guardianSocket?.disconnect();
    };
  }, [activeRoom, viewMode, clearDemoTimers]);

  useEffect(() => {
    if (roomState.status !== 'LOCKDOWN' || !roomState.pendingTransfer) {
      return;
    }
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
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
    parentSocketRef.current?.emit('reset_room', { roomId: activeRoom });
  }, [activeRoom, clearDemoTimers]);

  const startDemoScenario = () => {
    clearDemoTimers();
    stopVoiceWarning();
    lastSpokenRef.current = null;
    parentSocketRef.current?.emit('reset_room', { roomId: activeRoom });
    setIsPlayingDemo(true);

    selectedScenario.steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        parentSocketRef.current?.emit('send_call_chunk', {
          roomId: activeRoom,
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
      roomId: activeRoom,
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
      roomId: activeRoom,
      amountVnd: selectedScenario.amountVnd,
      targetAccount: selectedScenario.targetAccount,
      recipientName: selectedScenario.recipientName,
      isNewRecipient: true,
    });
  };

  const handleGuardianDecision = (decision: 'block' | 'approve') => {
    const sock = guardianSocketRef.current ?? parentSocketRef.current;
    sock?.emit('guardian_decision', {
      roomId: activeRoom,
      decision,
    });
  };

  const handleThresholdChange = (value: number) => {
    const sock = guardianSocketRef.current ?? parentSocketRef.current;
    sock?.emit('update_threshold', {
      roomId: activeRoom,
      thresholdVnd: value,
    });
  };

  const handleParentSafeExit = () => {
    parentSocketRef.current?.emit('parent_safe_exit', { roomId: activeRoom });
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
        'Trình duyệt của bạn chưa hỗ trợ Web Speech API. Hãy dùng Chrome/Edge hoặc nhập văn bản / chạy Demo Script!',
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
              roomId: activeRoom,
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

  const showParent = viewMode === 'split' || viewMode === 'parent';
  const showGuardian = viewMode === 'split' || viewMode === 'guardian';
  const callIsActive = isPlayingDemo || isMicOn || roomState.transcript.length > 0;

  return (
    <div className="min-h-screen viet-craft-bg text-[#1E2229] pb-16">
      {/* Polished Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#F9F6F0]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2.5 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] hover:text-[#264673] transition shadow-2xs"
              title="Về trang giới thiệu"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="font-extrabold text-sm flex items-center gap-2 text-[#1E2229]">
                <Home className="w-4 h-4 text-[#264673]" />
                <span>Phòng Khiên Gia Đình</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    connected
                      ? 'bg-[#EBF5F2] text-[#2E6F5E] border border-[#2E6F5E]/25'
                      : 'bg-red-50 text-[#B91C1C] border border-red-200'
                  }`}
                >
                  {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {connected ? `Live • ${activeRoom}` : 'Offline :4000'}
                </span>
              </div>
              <div className="text-xs text-[#5A616D] flex items-center gap-2">
                <span>
                  Engine:{' '}
                  <strong className="font-mono text-[#264673]">{roomState.engine}</strong>
                </span>
                <span>•</span>
                <span>
                  Online: <strong className="text-[#1E2229]">{roomState.members.length}</strong>{' '}
                  thiết bị
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#EFE9DE] p-1">
              {(
                [
                  { id: 'split', label: 'Split-View (2 Máy)' },
                  { id: 'parent', label: 'Máy Mẹ' },
                  { id: 'guardian', label: 'Máy Con' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    viewMode === tab.id
                      ? 'bg-white text-[#264673] shadow-xs'
                      : 'text-[#5A616D] hover:text-[#1E2229]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setActiveRoom(roomInput.trim().toUpperCase() || 'FAM-2026');
              }}
              className="flex items-center gap-1"
            >
              <input
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-xl border border-[#E5DDD0] bg-white font-mono text-xs uppercase focus:outline-none focus:border-[#264673]"
                placeholder="Mã phòng"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl border border-[#E5DDD0] bg-white hover:border-[#264673] text-[#1E2229] font-bold cursor-pointer"
              >
                Vào
              </button>
            </form>

            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold cursor-pointer transition ${
                voiceEnabled
                  ? 'border-[#C85A32]/30 bg-[#FDF1EC] text-[#C85A32]'
                  : 'border-[#E5DDD0] bg-white text-[#5A616D]'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {voiceEnabled ? 'Loa Bật' : 'Loa Tắt'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        {/* Command Deck */}
        <section className="craft-card rounded-3xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#264673]">
              <Radio className="w-4 h-4 text-[#C85A32]" />
              Kịch bản thử nghiệm
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={startDemoScenario}
                disabled={!connected || isPlayingDemo}
                className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#264673] hover:bg-[#1C3559] disabled:opacity-50 text-white font-bold text-xs shadow-sm cursor-pointer transition"
              >
                <Play className="w-3.5 h-3.5" />
                {isPlayingDemo ? 'Đang chạy...' : 'Chạy Demo'}
              </button>
              <button
                onClick={toggleLiveMic}
                disabled={!connected}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-bold text-xs cursor-pointer transition ${
                  isMicOn
                    ? 'border-[#B91C1C] bg-[#B91C1C] text-white animate-pulse'
                    : 'border-[#2E6F5E]/30 bg-[#EBF5F2] hover:bg-[#2E6F5E]/15 text-[#2E6F5E]'
                }`}
              >
                {isMicOn ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {isMicOn ? 'Tắt Mic' : 'Mic Live'}
              </button>
              <button
                onClick={handleSimulateTransfer}
                disabled={!connected}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C85A32]/35 bg-[#FDF1EC] hover:bg-[#F9DFD4] text-[#9E4220] font-bold text-xs cursor-pointer transition"
              >
                <Wallet className="w-3.5 h-3.5" />
                Chuyển {selectedScenario.amountVnd.toLocaleString('vi-VN')}₫
              </button>
              <button
                onClick={emitReset}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E5DDD0] bg-[#F9F6F0] hover:bg-[#EFE9DE] text-[#5A616D] text-xs font-bold cursor-pointer"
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
                      ? 'border-[#264673] bg-[#EDF2F9]/80'
                      : 'border-[#E5DDD0] bg-[#F9F6F0]/70 hover:border-[#CFC4B2]'
                  }`}
                >
                  <span className="font-extrabold text-sm text-[#1E2229] truncate">{sc.title}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FDF1EC] text-[#C85A32] font-mono text-xs font-bold shrink-0">
                    {sc.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main 3-Column Live Stage */}
        <section
          className={`grid grid-cols-1 gap-6 items-stretch ${
            viewMode === 'split' ? 'lg:grid-cols-12' : 'lg:grid-cols-8'
          }`}
        >
          {/* LEFT: REALISTIC PARENT PHONE */}
          {showParent && (
            <div className="lg:col-span-4 phone-bezel relative rounded-[2.6rem] p-4 flex flex-col justify-between min-h-[630px] overflow-hidden">
              {/* Hardware Status Bar */}
              <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-mono font-bold text-[#5A616D]">
                <span>21:25</span>
                <div className="w-20 h-4 rounded-full bg-[#20242B]" />
                <span>5G • 98%</span>
              </div>

              {/* App Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DE]">
                <div className="flex items-center gap-2 font-extrabold text-xs text-[#1E2229]">
                  <div className="w-7 h-7 rounded-lg bg-[#FDF1EC] text-[#C85A32] flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <div>MÁY CỦA MẸ</div>
                    <div className="text-[11px] font-medium text-[#5A616D]">Chế độ Chữ Lớn</div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                    roomState.level === 'LOCKDOWN' || roomState.level === 'BLOCK'
                      ? 'bg-[#B91C1C] text-white'
                      : roomState.level === 'WARN'
                        ? 'bg-[#FCF6E8] text-[#8F6217]'
                        : 'bg-[#EBF5F2] text-[#2E6F5E]'
                  }`}
                >
                  {roomState.level}
                </span>
              </div>

              {/* Live Call + Waveform Strip */}
              <div className="mt-3 rounded-2xl border border-[#E5DDD0] bg-[#F9F6F0] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#323740] font-bold truncate">
                    <PhoneCall className="w-3.5 h-3.5 text-[#264673] shrink-0" />
                    <span className="truncate">{selectedScenario.callerLabel}</span>
                  </span>
                  {isMicOn && (
                    <span className="text-[#B91C1C] font-mono text-[11px] font-extrabold animate-pulse shrink-0">
                      ● MIC
                    </span>
                  )}
                </div>
                <LiveWaveform active={callIsActive} riskScore={roomState.riskScore} />
              </div>

              {/* Transcript Feed */}
              <div className="mt-3 flex-1 max-h-[275px] overflow-y-auto thin-scroll space-y-2.5 pr-1">
                {roomState.transcript.length === 0 ? (
                  <div className="text-center text-xs text-[#737882] py-16 px-4 space-y-2">
                    <div className="w-10 h-10 rounded-full bg-[#F9F6F0] border border-[#E5DDD0] mx-auto flex items-center justify-center text-[#264673]">
                      <Mic className="w-4 h-4" />
                    </div>
                    <p>
                      Bấm <strong>&ldquo;Chạy Kịch Bản Đã Chọn&rdquo;</strong> hoặc{' '}
                      <strong>Bật Mic Nói Thật</strong> để xem AI bắt bài từng câu nói.
                    </p>
                  </div>
                ) : (
                  roomState.transcript.map((item) => (
                    <div
                      key={item.id}
                      className={`anim-fade-up p-3 rounded-2xl text-xs leading-relaxed border ${
                        item.speaker === 'caller'
                          ? 'bg-[#F9F6F0] border-[#E5DDD0] mr-3'
                          : 'bg-[#EDF2F9] border-[#264673]/20 ml-5'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            item.speaker === 'caller' ? 'text-[#C85A32]' : 'text-[#264673]'
                          }`}
                        >
                          <User className="w-3 h-3" />
                          {item.speaker === 'caller' ? 'Đầu dây bên kia' : 'Mẹ (Người dùng)'}
                        </span>
                        {item.speaker === 'caller' && item.riskScore >= 55 && (
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-[#B91C1C] font-mono text-[11px] font-bold">
                            {item.riskScore}%
                          </span>
                        )}
                      </div>
                      <p className="text-[#1E2229] font-medium">{item.text}</p>
                    </div>
                  ))
                )}
                <div ref={transcriptEndRef} />
              </div>

              {/* Reverse-Verification Tip */}
              {roomState.counterQuestion && roomState.status === 'MONITORING' && (
                <div className="mt-2.5 rounded-2xl border border-[#D49A3A]/50 bg-[#FCF6E8] p-3 text-xs space-y-1 anim-fade-up">
                  <div className="font-extrabold text-[#8F6217] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Gợi ý câu hỏi kiểm chứng:
                  </div>
                  <p className="text-[#1E2229] leading-relaxed font-medium">
                    {roomState.counterQuestion}
                  </p>
                </div>
              )}

              {/* Quick Manual Test Bar */}
              <div className="mt-3 pt-3 border-t border-[#EFE9DE]">
                <div className="flex gap-1.5 text-xs">
                  <select
                    value={manualSpeaker}
                    onChange={(e) => setManualSpeaker(e.target.value as 'caller' | 'parent')}
                    className="px-2 py-2 rounded-xl bg-[#F9F6F0] border border-[#E5DDD0] text-xs font-bold text-[#434852]"
                  >
                    <option value="caller">Kẻ gọi</option>
                    <option value="parent">Mẹ</option>
                  </select>
                  <input
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendManual()}
                    placeholder="Gõ câu nói test AI..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#E5DDD0] text-xs focus:outline-none focus:border-[#264673] focus:bg-white"
                  />
                  <button
                    onClick={handleSendManual}
                    className="px-3 py-2 rounded-xl bg-[#264673] hover:bg-[#1C3559] text-white cursor-pointer"
                    title="Gửi phân tích"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* ACTIVE INTERVENTION OVERLAY */}
              {roomState.status === 'LOCKDOWN' && (
                <div className="absolute inset-0 z-20 bg-[#B91C1C] text-white p-5 flex flex-col justify-between rounded-[2.2rem] anim-fade-up">
                  <div className="text-center space-y-2 pt-3">
                    <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-white text-[#B91C1C] mx-auto shadow-lg">
                      <ShieldAlert className="w-7 h-7" />
                      <span className="absolute inset-0 rounded-full border-4 border-white/70 anim-pulse-ring" />
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-red-100">
                      Lớp 2 • Can Thiệp Khẩn Cấp
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug">
                      DỪNG LẠI NGAY! PHÁT HIỆN LỪA ĐẢO
                    </h3>
                  </div>

                  <div className="rounded-2xl bg-[#F9F6F0] text-[#1E2229] p-4 shadow-lg space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#B91C1C]">
                      <span className="inline-flex items-center gap-1.5">
                        <Volume2 className="w-4 h-4" /> Trợ lý AI đang đọc tiếng Việt
                      </span>
                      <div className="flex items-end gap-0.5 h-4">
                        {[0, 120, 240, 360, 180].map((d) => (
                          <span
                            key={d}
                            className="w-1 bg-[#B91C1C] rounded-full anim-voice-bar"
                            style={{ animationDelay: `${d}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm font-semibold leading-relaxed text-[#1E2229]">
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
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#264673] underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe lại cảnh báo
                    </button>
                  </div>

                  <div className="rounded-2xl bg-black/20 border border-white/20 p-3.5 text-center space-y-1">
                    <div className="text-[11px] text-red-100 font-bold uppercase tracking-wider">
                      Lớp 3 • Hạ Nhiệt &amp; Chờ Con Đồng Duyệt
                    </div>
                    <div className="text-3xl font-mono font-extrabold text-[#F2D194] tabular-nums">
                      {coolOffText}
                    </div>
                    <div className="text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5">
                      <BellRing className="w-3.5 h-3.5" /> Đã báo động sang Máy Con ({activeRoom})
                    </div>
                  </div>

                  <button
                    onClick={handleParentSafeExit}
                    className="w-full py-3.5 rounded-xl bg-white text-[#B91C1C] hover:bg-red-50 font-extrabold text-xs shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <PhoneOff className="w-4 h-4" />
                    Cúp Máy Ngay &amp; Hủy Giao Dịch
                  </button>
                </div>
              )}

              {/* PROTECTED SUCCESS OVERLAY */}
              {roomState.status === 'BLOCKED_SAFE' && (
                <div className="absolute inset-0 z-30 bg-[#F9F6F0]/96 backdrop-blur-md p-6 flex flex-col items-center justify-center text-center space-y-4 border-4 border-[#2E6F5E] rounded-[2.2rem] anim-fade-up">
                  <div className="relative w-16 h-16 rounded-full bg-[#EBF5F2] text-[#2E6F5E] flex items-center justify-center">
                    <ShieldCheck className="w-9 h-9" />
                    <span className="absolute inset-0 rounded-full border-2 border-[#2E6F5E] anim-pulse-ring" />
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-widest text-[#2E6F5E]">
                    Bảo Vệ Tổ Ấm Thành Công
                  </div>
                  <h3 className="text-xl font-extrabold text-[#1E2229]">
                    {roomState.pendingTransfer
                      ? `${roomState.pendingTransfer.amountVnd.toLocaleString('vi-VN')}₫ ĐÃ ĐƯỢC CỨU!`
                      : 'GIAO DỊCH ĐÃ HỦY AN TOÀN!'}
                  </h3>
                  <p className="text-xs text-[#5A616D] leading-relaxed font-medium">
                    {roomState.resolutionMessage}
                  </p>
                  <button
                    onClick={emitReset}
                    className="px-5 py-2.5 rounded-xl bg-[#2E6F5E] hover:bg-[#235648] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Chạy thử kịch bản khác
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CENTER: AI TELEMETRY WITH RADIAL GAUGE */}
          <div className="lg:col-span-4 craft-card rounded-3xl p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-1 border-b border-[#EFE9DE] pb-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#264673]">
                Lõi AI Threat Engine
              </div>
              <div className="text-xs text-[#5A616D] font-medium">{roomState.killChainLabel}</div>
            </div>

            {/* Radial Gauge */}
            <RiskRadialGauge score={roomState.riskScore} level={roomState.level} />

            {/* 4-Stage Scam Kill-Chain */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#5A616D]">
                Chuỗi Kịch Bản (Scam Kill-Chain)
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
                            ? 'border-red-300 bg-red-50 text-[#B91C1C]'
                            : 'border-[#D49A3A]/50 bg-[#FCF6E8] text-[#8F6217]'
                          : 'border-[#E5DDD0] bg-[#F9F6F0] text-[#9499A3]'
                      }`}
                    >
                      <div className="font-mono font-extrabold">B{s.n}</div>
                      <div className="mt-0.5 text-[11px]">{s.t}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6 Cialdini Psychological Vectors */}
            <div className="space-y-2.5 flex-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#5A616D]">
                6 Vector Thao Túng Tâm Lý (Cialdini)
              </div>
              <div className="space-y-2.5 text-xs">
                {PSYCH_META.map((m) => {
                  const val = roomState.psychVectors[m.key];
                  const barColor =
                    val >= 75 ? 'bg-[#B91C1C]' : val >= 45 ? 'bg-[#C85A32]' : 'bg-[#264673]';
                  return (
                    <div key={m.key}>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#434852] font-medium">{m.label}</span>
                        <span className="font-mono font-extrabold text-[#1E2229] tabular-nums">
                          {val}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EFE9DE] overflow-hidden">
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
              <div className="rounded-2xl border border-[#C85A32]/30 bg-[#FDF1EC] p-3.5 space-y-1.5 text-xs">
                <div className="font-extrabold text-[#C85A32]">Thủ đoạn AI vừa bắt được:</div>
                <ul className="space-y-1 text-[#434852] list-disc pl-4 font-medium">
                  {roomState.detectedTactics.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* RIGHT: REALISTIC GUARDIAN PHONE */}
          {showGuardian && (
            <div
              className={`lg:col-span-4 phone-bezel rounded-[2.6rem] p-4 flex flex-col justify-between min-h-[630px] transition ${
                roomState.status === 'LOCKDOWN' ? 'ring-4 ring-[#B91C1C]/35' : ''
              } ${guardianShaking ? 'anim-phone-shake' : ''}`}
            >
              {/* Hardware Status Bar */}
              <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-mono font-bold text-[#5A616D]">
                <span>21:25</span>
                <div className="w-20 h-4 rounded-full bg-[#20242B]" />
                <span>Wi-Fi • 94%</span>
              </div>

              {/* App Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DE]">
                <div className="flex items-center gap-2 font-extrabold text-xs text-[#1E2229]">
                  <div className="w-7 h-7 rounded-lg bg-[#EDF2F9] text-[#264673] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div>MÁY CỦA CON</div>
                    <div className="text-[11px] font-medium text-[#5A616D]">Người Bảo Hộ</div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                    roomState.status === 'LOCKDOWN'
                      ? 'bg-[#B91C1C] text-white animate-pulse'
                      : roomState.status === 'BLOCKED_SAFE'
                        ? 'bg-[#EBF5F2] text-[#2E6F5E]'
                        : 'bg-[#EDF2F9] text-[#264673]'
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
                  <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-[#B91C1C]">
                        <BellRing className="w-3.5 h-3.5" /> Yêu Cầu Đồng Duyệt Khẩn
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#B91C1C] text-white font-mono text-xs font-bold">
                        {roomState.riskScore}/100
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-[#1E2229]">
                      Mẹ có nguy cơ bị lừa chuyển tiền!
                    </h3>
                    <div className="space-y-2 text-xs bg-white rounded-xl p-3 border border-red-200/80 shadow-2xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5A616D]">Số tiền tạm giữ:</span>
                        <strong className="text-[#B91C1C] font-mono text-sm">
                          {roomState.pendingTransfer.amountVnd.toLocaleString('vi-VN')}₫
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5A616D]">STK đích:</span>
                        <strong className="text-right text-[#1E2229]">
                          {roomState.pendingTransfer.targetAccount}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5A616D]">Lý do AI chặn:</span>
                        <strong className="text-right text-[#8F6217]">
                          {roomState.pendingTransfer.reason}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5A616D]">Thời gian hạ nhiệt:</span>
                        <strong className="font-mono text-[#B91C1C]">{coolOffText}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      onClick={() => handleGuardianDecision('block')}
                      className="btn-shimmer w-full py-3.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-extrabold text-xs shadow-lg shadow-red-600/25 cursor-pointer transition inline-flex items-center justify-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      CHẶN GIAO DỊCH &amp; GỌI NGAY CHO MẸ
                    </button>
                    <button
                      onClick={() => handleGuardianDecision('approve')}
                      className="w-full py-2.5 rounded-xl border border-[#E5DDD0] bg-[#F9F6F0] hover:bg-[#EFE9DE] text-[#434852] font-bold text-xs cursor-pointer transition"
                    >
                      Tôi đã gọi xác minh — Giao dịch này an toàn
                    </button>
                  </div>
                </div>
              ) : roomState.status === 'BLOCKED_SAFE' || roomState.status === 'APPROVED' ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-5 space-y-3 anim-fade-up">
                  <div className="w-16 h-16 rounded-full bg-[#EBF5F2] text-[#2E6F5E] flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div className="font-extrabold text-base text-[#2E6F5E]">
                    {roomState.status === 'BLOCKED_SAFE'
                      ? 'Đã Chặn Thành Công!'
                      : 'Đã Xác Minh & Mở Khóa'}
                  </div>
                  <p className="text-xs text-[#5A616D] leading-relaxed font-medium">
                    {roomState.resolutionMessage}
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between py-4 space-y-4">
                  <div className="flex flex-col items-center text-center space-y-3 pt-4">
                    <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#EDF2F9] to-[#FDF1EC] border border-[#E5DDD0] flex items-center justify-center text-[#264673]">
                      <ShieldCheck className="w-8 h-8" />
                    </div>
                    <div className="font-extrabold text-sm text-[#1E2229]">
                      Khiên Gia Đình Đang Trực Chiến
                    </div>
                    <p className="text-xs text-[#5A616D] leading-relaxed px-2">
                      Tự động yêu cầu đồng duyệt khi cha mẹ chuyển tiền vượt ngưỡng tới STK lạ hoặc
                      cuộc gọi có rủi ro &ge; 75/100.
                    </p>
                  </div>

                  {/* Interactive Family Limit Slider (Live Socket.IO Sync!) */}
                  <div className="rounded-2xl border border-[#E5DDD0] bg-[#F9F6F0] p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#264673] inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5" /> Ngưỡng đồng duyệt
                      </span>
                      <span className="font-mono font-extrabold text-[#C85A32]">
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
                      className="w-full accent-[#264673] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-[#737882]">
                      <span>1 triệu</span>
                      <span>15 triệu</span>
                      <span>30 triệu</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#2E6F5E]/25 bg-[#EBF5F2] p-3.5 text-left text-xs space-y-1">
                    <div className="font-extrabold text-[#2E6F5E] inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" /> Privacy-by-Design đang hoạt động
                    </div>
                    <p className="text-[#345B51] leading-relaxed">
                      Con KHÔNG nghe lén hội thoại riêng tư — chỉ nhận thẻ báo động tóm tắt khi AI
                      phát hiện nguy cơ mất tiền.
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#EFE9DE] flex items-center justify-between text-xs text-[#5A616D]">
                <span>Phòng: {activeRoom}</span>
                <span className="font-mono font-bold text-[#2E6F5E]">● Socket.IO Realtime</span>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
