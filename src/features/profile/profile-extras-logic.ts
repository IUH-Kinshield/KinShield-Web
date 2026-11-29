import type {
  AvatarFrameTone,
  AvatarPresetId,
  FamilyRole,
  SafetyActivityItem,
  SafetyScoreSummary,
  UserProfileExtras,
} from '@/features/profile/types';

export const FAMILY_ROLES: readonly FamilyRole[] = [
  'Ba',
  'Mẹ',
  'Ông',
  'Bà',
  'Con cái',
  'Người thân',
] as const;

export const AVATAR_FRAME_TONES: ReadonlyArray<{
  id: AvatarFrameTone;
  label: string;
  ringClass: string;
  dotClass: string;
}> = [
  {
    id: 'rose',
    label: 'Hồng MoMo',
    ringClass: 'ring-primary/70',
    dotClass: 'bg-primary',
  },
  {
    id: 'butter',
    label: 'Nắng ấm',
    ringClass: 'ring-amber-400/80',
    dotClass: 'bg-amber-400',
  },
  {
    id: 'sage',
    label: 'Lá trà xanh',
    ringClass: 'ring-emerald-500/75',
    dotClass: 'bg-emerald-500',
  },
  {
    id: 'sky',
    label: 'Trời dịu',
    ringClass: 'ring-sky-500/75',
    dotClass: 'bg-sky-500',
  },
] as const;

export const AVATAR_PRESETS: ReadonlyArray<{
  id: AvatarPresetId;
  label: string;
  emoji: string;
  bgClass: string;
}> = [
  { id: 'mother', label: 'Mẹ yêu', emoji: '👩🏻', bgClass: 'bg-story-blush' },
  { id: 'father', label: 'Ba hiền', emoji: '👨🏻', bgClass: 'bg-story-sky' },
  { id: 'grandma', label: 'Bà nội/ngoại', emoji: '👵🏻', bgClass: 'bg-story-butter' },
  { id: 'grandpa', label: 'Ông nội/ngoại', emoji: '👴🏻', bgClass: 'bg-story-sage' },
  { id: 'daughter', label: 'Con gái', emoji: '👧🏻', bgClass: 'bg-story-blush' },
  { id: 'son', label: 'Con trai', emoji: '👦🏻', bgClass: 'bg-story-sky' },
  { id: 'grandchild', label: 'Cháu nhỏ', emoji: '🧒🏻', bgClass: 'bg-story-butter' },
  { id: 'shield', label: 'Khiên gia đình', emoji: '🛡️', bgClass: 'bg-story-sage' },
] as const;

export const THRESHOLD_OPTIONS_VND = [
  2_000_000,
  5_000_000,
  10_000_000,
  20_000_000,
] as const;

export function createDefaultUserProfileExtras(displayName: string): UserProfileExtras {
  return {
    nickname: displayName.trim(),
    familyRole: 'Con cái',
    phone: '',
    safetyNote: 'Luôn gọi xác minh với người thân trước khi chuyển khoản lớn.',
    avatarCustomDataUrl: null,
    avatarPresetId: 'shield',
    avatarFrame: 'rose',
    preferences: {
      largeTextMode: false,
      voiceAlertsEnabled: true,
      blockOtpInCalls: true,
      coSignAlertEnabled: true,
      coSignThresholdVnd: 5_000_000,
    },
    emergencyContacts: [],
    trustedAccounts: [],
    acknowledgedRuleIds: [],
    activityLog: [],
  };
}

export function getUserInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'KS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase();
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)}₫`;
}

export function sanitizePhoneNumber(raw: string): string {
  return raw.replace(/[^\d+]/g, '').slice(0, 15);
}

export function appendActivityLog(
  current: SafetyActivityItem[],
  message: string,
  nowIso = new Date().toISOString(),
): SafetyActivityItem[] {
  const next: SafetyActivityItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    message,
    timestamp: nowIso,
  };
  return [next, ...current].slice(0, 12);
}

export function computeSafetyScore(
  extras: UserProfileExtras,
  emailVerified: boolean,
): SafetyScoreSummary {
  const checks: Array<{ done: boolean; points: number; hint: string }> = [
    {
      done: emailVerified,
      points: 25,
      hint: 'Xác minh địa chỉ email để bảo vệ khôi phục tài khoản.',
    },
    {
      done:
        Boolean(extras.avatarCustomDataUrl || extras.avatarPresetId) &&
        extras.nickname.trim().length >= 2,
      points: 25,
      hint: 'Đặt ảnh đại diện và tên gọi thân mật trong gia đình.',
    },
    {
      done:
        extras.preferences.coSignAlertEnabled &&
        extras.preferences.coSignThresholdVnd > 0,
      points: 25,
      hint: 'Bật ngưỡng hỏi ý người thân khi chuyển khoản lớn (Lớp 3).',
    },
    {
      done: extras.preferences.voiceAlertsEnabled,
      points: 25,
      hint: 'Bật loa cảnh báo giọng nói tiếng Việt khi nghe cuộc gọi (Lớp 2).',
    },
  ];

  const score = checks.reduce((sum, item) => sum + (item.done ? item.points : 0), 0);
  const completedCount = checks.filter((item) => item.done).length;
  const firstPending = checks.find((item) => !item.done);

  const levelLabel =
    score >= 90
      ? 'Khiên Gia Đình vững chắc'
      : score >= 70
        ? 'Lá chắn an toàn tốt'
        : score >= 45
          ? 'Đang hoàn thiện bảo vệ'
          : 'Mới bắt đầu thiết lập';

  return {
    score,
    levelLabel,
    completedCount,
    totalCount: checks.length,
    nextHint: firstPending?.hint ?? 'Tuyệt vời! Hồ sơ gia đình của bạn đã được bảo vệ tối đa.',
  };
}
