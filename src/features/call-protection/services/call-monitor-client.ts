import { io, type Socket } from 'socket.io-client';
import { refreshAccessToken } from '@/lib/api/client';
import { getAccessToken } from '@/lib/api/token-storage';
import type { CallAnalysisEvent, CallMonitorStatus } from '../types';
import {
  isValidCallAudio,
  parseCallAnalysis,
  redactTranscript,
  resolveWsOrigin,
} from '../utils/call-protection';

const MAX_CHUNK_LENGTH = 2_000;
const CHUNK_TIMEOUT_MS = 22_000;

interface CallMonitorClientOptions {
  familyId: string;
  onStatus: (status: CallMonitorStatus) => void;
  onAnalysis: (analysis: CallAnalysisEvent) => void;
  onError: (code: string) => void;
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;

export function stopBinaryWarningAudio(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playCallWarningAudio(
  audio: Uint8Array | ArrayBuffer | null,
  fallbackText?: string | null,
): Promise<'playing' | 'unavailable'> {
  if (typeof window === 'undefined') return 'unavailable';
  stopBinaryWarningAudio();

  if (isValidCallAudio(audio)) {
    try {
      const bytes =
        audio instanceof Uint8Array
          ? new Uint8Array(audio.buffer, audio.byteOffset, audio.byteLength)
          : new Uint8Array(audio);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      const el = new Audio(url);
      activeAudioEl = el;
      activeAudioUrl = url;
      el.onended = () => {
        if (activeAudioUrl === url) {
          URL.revokeObjectURL(url);
          activeAudioUrl = null;
          activeAudioEl = null;
        }
      };
      await el.play();
      return 'playing';
    } catch {
      stopBinaryWarningAudio();
    }
  }

  if (fallbackText?.trim() && 'speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(fallbackText.trim());
    utter.lang = 'vi-VN';
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
    return 'playing';
  }

  return 'unavailable';
}

function isCallStarted(
  value: unknown,
): value is { sessionId: string; nextSequence: number } {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const v = value as Record<string, unknown>;
  return (
    typeof v.sessionId === 'string' &&
    v.sessionId.length > 0 &&
    typeof v.nextSequence === 'number' &&
    Number.isSafeInteger(v.nextSequence) &&
    v.nextSequence >= 0
  );
}

export function createWebCallMonitorClient({
  familyId,
  onStatus,
  onAnalysis,
  onError,
}: CallMonitorClientOptions) {
  let socket: Socket | null = null;
  let sessionId: string | null = null;
  let nextSequence = 0;
  let inFlight = false;
  let disposed = false;
  let triedRefresh = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const queue: string[] = [];

  const clearChunkTimeout = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const cleanupSocket = () => {
    clearChunkTimeout();
    inFlight = false;
    queue.length = 0;
    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      socket = null;
    }
    sessionId = null;
  };

  const failSession = (code: string) => {
    if (disposed) return;
    cleanupSocket();
    onStatus('degraded');
    onError(code);
  };

  const flushNext = () => {
    if (disposed || !socket || !sessionId || inFlight || queue.length === 0) {
      return;
    }
    const text = queue.shift();
    if (!text) return;

    inFlight = true;
    const sequence = nextSequence;
    nextSequence += 1;
    onStatus('analyzing');

    clearChunkTimeout();
    timeoutId = setTimeout(() => {
      failSession('AI_UNAVAILABLE');
    }, CHUNK_TIMEOUT_MS);

    socket.emit('call.chunk', {
      sessionId,
      sequence,
      transcriptChunk: text,
    });
  };

  return {
    async start(): Promise<void> {
      const origin = resolveWsOrigin();
      if (!origin) {
        onStatus('degraded');
        onError('REALTIME_UNAVAILABLE');
        return;
      }

      disposed = false;
      triedRefresh = false;
      onStatus('connecting');

      let token = getAccessToken();
      if (!token) {
        try {
          token = (await refreshAccessToken()).accessToken;
        } catch {
          onStatus('degraded');
          onError('UNAUTHORIZED');
          return;
        }
      }

      return new Promise<void>((resolve, reject) => {
        let settled = false;
        const resolveOnce = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        const rejectOnce = (code: string) => {
          if (!settled) {
            settled = true;
            reject(new Error(code));
          }
        };

        const activeSocket = io(`${origin}/call-monitor`, {
          autoConnect: false,
          forceNew: true,
          transports: ['polling', 'websocket'],
          auth: { familyId, token },
        });
        socket = activeSocket;

        activeSocket.on('connect', () => {
          if (disposed) {
            activeSocket.disconnect();
            return;
          }
          onStatus('server-session');
          activeSocket.emit('call.start', {});
        });

        activeSocket.on('connect_error', (err) => {
          if (disposed) return;
          const code =
            (err as { data?: { code?: string } }).data?.code ||
            'REALTIME_UNAVAILABLE';
          if (code === 'UNAUTHORIZED' && !triedRefresh) {
            triedRefresh = true;
            void refreshAccessToken()
              .then((refreshed) => {
                if (disposed) return;
                activeSocket.auth = {
                  familyId,
                  token: refreshed.accessToken,
                };
                activeSocket.connect();
              })
              .catch(() => {
                failSession('UNAUTHORIZED');
                rejectOnce('UNAUTHORIZED');
              });
            return;
          }
          failSession(code);
          rejectOnce(code);
        });

        activeSocket.on('call.started', (payload: unknown) => {
          if (disposed) return;
          if (!isCallStarted(payload)) {
            failSession('INTERNAL_ERROR');
            rejectOnce('INTERNAL_ERROR');
            return;
          }
          sessionId = payload.sessionId;
          nextSequence = payload.nextSequence;
          onStatus('listening');
          resolveOnce();
        });

        activeSocket.on('call.analysis', (payload: unknown) => {
          if (disposed) return;
          clearChunkTimeout();
          inFlight = false;
          const parsed = parseCallAnalysis(payload);
          if (!parsed || parsed.sessionId !== sessionId) {
            failSession('INTERNAL_ERROR');
            return;
          }
          onAnalysis(parsed);
          if (queue.length > 0) {
            flushNext();
          } else {
            onStatus('listening');
          }
        });

        activeSocket.on('call.unavailable', () => {
          failSession('AI_UNAVAILABLE');
        });

        activeSocket.on('call.error', (payload: unknown) => {
          const code =
            typeof payload === 'object' &&
            payload !== null &&
            typeof (payload as { code?: unknown }).code === 'string'
              ? (payload as { code: string }).code
              : 'INTERNAL_ERROR';
          failSession(code);
          rejectOnce(code);
        });

        activeSocket.on('call.stopped', () => {
          if (disposed) return;
          cleanupSocket();
          onStatus('stopped');
        });

        activeSocket.on('disconnect', () => {
          if (disposed || !sessionId) return;
          failSession('REALTIME_UNAVAILABLE');
        });

        activeSocket.connect();
      });
    },

    sendChunk(rawText: string): string | null {
      const redacted = redactTranscript(rawText).trim();
      if (!redacted || disposed || !socket || !sessionId) return null;

      for (let i = 0; i < redacted.length; i += MAX_CHUNK_LENGTH) {
        queue.push(redacted.slice(i, i + MAX_CHUNK_LENGTH));
      }
      flushNext();
      return redacted;
    },

    stop(): void {
      disposed = true;
      stopBinaryWarningAudio();
      if (socket && sessionId) {
        socket.emit('call.stop', { sessionId });
      }
      cleanupSocket();
      onStatus('stopped');
    },
  };
}
