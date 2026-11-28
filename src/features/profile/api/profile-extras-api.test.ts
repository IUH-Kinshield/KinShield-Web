import { describe, expect, it } from 'vitest';
import {
  fromProfileExtrasResponse,
  toUpdateProfileExtrasPayload,
  type ProfileExtrasApiResponse,
} from '@/features/profile/api/profile-extras-api';
import { createDefaultUserProfileExtras } from '@/features/profile/profile-extras-logic';

describe('profile-extras-api mapping', () => {
  it('maps Web UserProfileExtras to strictly whitelisted Core DTO payload', () => {
    const extras = {
      ...createDefaultUserProfileExtras('Bà Lan'),
      avatarCustomDataUrl: 'data:image/jpeg;base64,AAAA1234',
      preferences: {
        largeTextMode: true,
        voiceAlertsEnabled: true,
        blockOtpInCalls: true,
        coSignAlertEnabled: true,
        coSignThresholdVnd: 100, // below min 500_000
      },
    };

    const payload = toUpdateProfileExtrasPayload(extras);

    expect(Object.keys(payload).sort()).toEqual([
      'acknowledgedRuleIds',
      'activityLog',
      'avatarDataUrl',
      'avatarFrame',
      'avatarPresetId',
      'emergencyContacts',
      'familyRole',
      'nickname',
      'phone',
      'preferences',
      'safetyNote',
      'trustedAccounts',
    ]);
    expect(payload.avatarDataUrl).toBe('data:image/jpeg;base64,AAAA1234');
    expect(payload.preferences.coSignThresholdVnd).toBe(500_000);
    expect('userId' in payload).toBe(false);
    expect('updatedAt' in payload).toBe(false);
  });

  it('strips invalid avatar schemes before sending to Core', () => {
    const extras = {
      ...createDefaultUserProfileExtras('Ông Minh'),
      avatarCustomDataUrl: 'javascript:alert(1)',
    };

    const payload = toUpdateProfileExtrasPayload(extras);
    expect(payload.avatarDataUrl).toBeNull();
  });

  it('maps Core response DTO back into Web UserProfileExtras with fallbacks', () => {
    const dto: ProfileExtrasApiResponse = {
      userId: 'u-1',
      nickname: 'Mẹ Hoa',
      familyRole: 'Mẹ',
      phone: '0901234567',
      safetyNote: 'Luôn hỏi con trước khi chuyển tiền',
      avatarDataUrl: 'https://s3.kinshield.click/avatars/hoa.jpg',
      avatarPresetId: 'mother',
      avatarFrame: 'sage',
      preferences: {
        largeTextMode: true,
        voiceAlertsEnabled: false,
        blockOtpInCalls: true,
        coSignAlertEnabled: true,
        coSignThresholdVnd: 2_000_000,
      },
      emergencyContacts: [],
      trustedAccounts: [],
      acknowledgedRuleIds: ['otp-never'],
      activityLog: [],
      updatedAt: '2026-11-28T00:00:00.000Z',
    };

    const mapped = fromProfileExtrasResponse(dto, 'Hoa');
    expect(mapped.nickname).toBe('Mẹ Hoa');
    expect(mapped.avatarCustomDataUrl).toBe('https://s3.kinshield.click/avatars/hoa.jpg');
    expect(mapped.avatarPresetId).toBe('mother');
    expect(mapped.avatarFrame).toBe('sage');
    expect(mapped.preferences.largeTextMode).toBe(true);
  });
});
