import type { CallAnalysisEvent } from '../types';

const REDACTED = '[REDACTED]';

export const KILL_CHAIN_STAGE_LABELS: Record<number, string> = {
  0: 'Hội thoại bình thường',
  1: 'Bước 1: Giả danh tạo lòng tin',
  2: 'Bước 2: Dọa nạt và hối thúc',
  3: 'Bước 3: Dặn giữ bí mật, cô lập gia đình',
  4: 'Bước 4: Đòi chuyển tiền, đọc OTP hoặc cài app lạ',
};

export function redactTranscript(text: string): string {
  return text
    .replace(/\b(OTP|PIN)(\s*[:#-]?\s*)(\d{4,8})\b/gi, `$1$2${REDACTED}`)
    .replace(/\b(STK)(\s*[:#-]?\s*)(\d{8,20})\b/gi, `$1$2${REDACTED}`)
    .replace(/\b(CCCD)(\s*[:#-]?\s*)(\d{12})\b/gi, `$1$2${REDACTED}`)
    .replace(
      /(^|[^\d])(\+84(?:[\s.-]?\d){9}|0(?:[\s.-]?\d){9})(?!\d)/g,
      `$1${REDACTED}`,
    )
    .replace(/(^|[^\d])((?:\d[ -]?){15}\d)(?!\d)/g, `$1${REDACTED}`);
}

export function isValidCallAudio(
  value: unknown,
): value is Uint8Array | ArrayBuffer {
  if (value instanceof Uint8Array) {
    return value.byteLength > 0;
  }
  if (value instanceof ArrayBuffer) {
    return value.byteLength > 0;
  }
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseCallAnalysis(value: unknown): CallAnalysisEvent | null {
  if (
    !isRecord(value) ||
    typeof value.sessionId !== 'string' ||
    typeof value.riskScore !== 'number' ||
    !Number.isFinite(value.riskScore) ||
    !['SAFE', 'WARN', 'BLOCK', 'LOCKDOWN'].includes(value.level as string) ||
    ![0, 1, 2, 3, 4].includes(value.stage as number) ||
    (value.counterQuestion !== null &&
      typeof value.counterQuestion !== 'string') ||
    (value.voiceWarning !== null && typeof value.voiceWarning !== 'string') ||
    !['not_requested', 'available', 'unavailable'].includes(
      value.audioStatus as string,
    ) ||
    !['not_requested', 'confirmed', 'unconfirmed'].includes(
      value.alertStatus as string,
    )
  ) {
    return null;
  }

  return {
    sessionId: value.sessionId,
    riskScore: value.riskScore,
    level: value.level as CallAnalysisEvent['level'],
    stage: value.stage as CallAnalysisEvent['stage'],
    counterQuestion: value.counterQuestion,
    voiceWarning: value.voiceWarning,
    audio:
      value.audio === null || isValidCallAudio(value.audio)
        ? value.audio
        : null,
    audioStatus: value.audioStatus as CallAnalysisEvent['audioStatus'],
    alertStatus: value.alertStatus as CallAnalysisEvent['alertStatus'],
  };
}

export function resolveWsOrigin(
  wsUrl = process.env.NEXT_PUBLIC_WS_URL,
  apiUrl = process.env.NEXT_PUBLIC_API_URL,
): string {
  const raw = wsUrl?.trim() || apiUrl?.trim() || '';
  if (!raw) return '';
  return raw.replace(/\/api\/?$/, '').replace(/\/+$/, '');
}

export function mapCallErrorMessage(code: string): string {
  switch (code) {
    case 'UNAUTHORIZED':
      return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
    case 'FAMILY_FORBIDDEN':
    case 'FORBIDDEN':
      return 'Tài khoản không có quyền thực hiện thao tác này trong gia đình đã chọn.';
    case 'AI_UNAVAILABLE':
      return 'Dịch vụ phân tích AI hiện chưa khả dụng. Không thể kết luận cuộc gọi là an toàn.';
    case 'RATE_LIMITED':
      return 'Gửi câu thoại quá nhanh (vượt giới hạn). Vui lòng chờ một lát rồi thử lại.';
    case 'INVALID_SEQUENCE':
    case 'SESSION_UNAVAILABLE':
      return 'Phiên giám sát đã hết hạn hoặc mất đồng bộ. Hãy bắt đầu lại phiên mới.';
    case 'REALTIME_UNAVAILABLE':
      return 'Không thể kết nối máy chủ realtime /call-monitor. Kiểm tra kinshield-core đang chạy.';
    default:
      return 'Kết nối giám sát cuộc gọi bị gián đoạn. Vui lòng thử lại.';
  }
}
