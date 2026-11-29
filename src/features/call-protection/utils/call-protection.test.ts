import { describe, expect, it } from 'vitest';
import {
  isValidCallAudio,
  mapCallErrorMessage,
  parseCallAnalysis,
  redactTranscript,
  resolveWsOrigin,
} from './call-protection';

describe('web call-protection utilities', () => {
  it('redacts OTP, PIN, STK, CCCD, phone numbers, and 16-digit card numbers', () => {
    const raw =
      'Đọc OTP: 123456, PIN 9876, STK 19038812345678, CCCD 079123456789, gọi 0912345678 hoặc +84987654321, thẻ 4111-2222-3333-4444';
    const redacted = redactTranscript(raw);
    expect(redacted).not.toContain('123456');
    expect(redacted).not.toContain('9876');
    expect(redacted).not.toContain('19038812345678');
    expect(redacted).not.toContain('079123456789');
    expect(redacted).not.toContain('0912345678');
    expect(redacted).not.toContain('+84987654321');
    expect(redacted).not.toContain('4111-2222-3333-4444');
    expect(redacted).toContain('[REDACTED]');
  });

  it('validates non-empty binary audio buffers only', () => {
    expect(isValidCallAudio(new Uint8Array([1, 2]))).toBe(true);
    expect(isValidCallAudio(new ArrayBuffer(4))).toBe(true);
    expect(isValidCallAudio(new Uint8Array())).toBe(false);
    expect(isValidCallAudio(new ArrayBuffer(0))).toBe(false);
    expect(isValidCallAudio('not-binary')).toBe(false);
    expect(isValidCallAudio(null)).toBe(false);
  });

  it('parses valid CallAnalysisEvent payloads and rejects malformed payloads', () => {
    const valid = parseCallAnalysis({
      sessionId: 'sess-1',
      riskScore: 92,
      level: 'LOCKDOWN',
      stage: 4,
      counterQuestion: 'Bạn có chắc là công an không?',
      voiceWarning: 'Dừng lại ngay!',
      audio: new Uint8Array([1, 2, 3]),
      audioStatus: 'available',
      alertStatus: 'confirmed',
    });
    expect(valid).not.toBeNull();
    expect(valid?.riskScore).toBe(92);
    expect(valid?.alertStatus).toBe('confirmed');

    expect(parseCallAnalysis({ sessionId: 'sess-1', riskScore: 'high' })).toBeNull();
    expect(parseCallAnalysis(null)).toBeNull();
  });

  it('resolves WS origin by stripping trailing /api from API URL', () => {
    expect(resolveWsOrigin('', 'http://localhost:4000/api')).toBe(
      'http://localhost:4000',
    );
    expect(resolveWsOrigin('https://ws.kinshield.click/', 'http://ignored')).toBe(
      'https://ws.kinshield.click',
    );
    expect(resolveWsOrigin('', '')).toBe('');
  });

  it('maps server error codes to Vietnamese user messages', () => {
    expect(mapCallErrorMessage('AI_UNAVAILABLE')).toContain('AI');
    expect(mapCallErrorMessage('UNAUTHORIZED')).toContain('đăng nhập');
    expect(mapCallErrorMessage('UNKNOWN_CODE')).toContain('gián đoạn');
  });
});
