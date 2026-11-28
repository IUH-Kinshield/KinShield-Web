import { describe, expect, it } from 'vitest';
import {
  appendActivityLog,
  computeSafetyScore,
  createDefaultUserProfileExtras,
  getUserInitials,
  sanitizePhoneNumber,
  validateEmergencyContact,
  validateTrustedAccount,
} from '@/features/profile/profile-extras-logic';

describe('profile-extras-logic', () => {
  it('computes initials cleanly for Vietnamese names', () => {
    expect(getUserInitials('Nguyễn Thị Lan')).toBe('NL');
    expect(getUserInitials('Minh')).toBe('MI');
    expect(getUserInitials('   ')).toBe('KS');
  });

  it('sanitizes phone numbers and validates emergency contacts', () => {
    expect(sanitizePhoneNumber('0901 234-567')).toBe('0901234567');
    expect(
      validateEmergencyContact({ name: 'A', relation: 'Con', phone: '0901234567' }),
    ).not.toBeNull();
    expect(
      validateEmergencyContact({ name: 'Con Minh', relation: 'Con trai', phone: '123' }),
    ).not.toBeNull();
    expect(
      validateEmergencyContact({ name: 'Con Minh', relation: 'Con trai', phone: '0901 234 567' }),
    ).toBeNull();
  });

  it('validates trusted bank accounts', () => {
    expect(
      validateTrustedAccount({ ownerName: 'Minh', bankName: 'VCB', accountNumber: '123' }),
    ).not.toBeNull();
    expect(
      validateTrustedAccount({ ownerName: 'Con Minh', bankName: 'Vietcombank', accountNumber: '0123 456 789' }),
    ).toBeNull();
  });

  it('calculates safety score up to 100 as checks are completed', () => {
    const base = createDefaultUserProfileExtras('Cô Lan');
    const initial = computeSafetyScore(base, false);
    expect(initial.score).toBe(40); // avatar+nickname (15) + threshold (15) + voice (10)

    const full = {
      ...base,
      emergencyContacts: [
        { id: '1', name: 'Con Minh', relation: 'Con trai', phone: '0901234567' },
      ],
      trustedAccounts: [
        { id: '2', ownerName: 'Con Minh', bankName: 'Vietcombank', accountNumber: '0123456789', note: '' },
      ],
    };
    const maxResult = computeSafetyScore(full, true);
    expect(maxResult.score).toBe(100);
    expect(maxResult.completedCount).toBe(maxResult.totalCount);
  });

  it('caps safety activity log at 12 newest entries', () => {
    let log = createDefaultUserProfileExtras('Lan').activityLog;
    for (let i = 1; i <= 15; i += 1) {
      log = appendActivityLog(log, `Hành động ${i}`, `2026-11-28T04:00:${String(i).padStart(2, '0')}Z`);
    }
    expect(log).toHaveLength(12);
    expect(log[0].message).toBe('Hành động 15');
  });
});
