import { describe, expect, it } from 'vitest';
import {
  appendActivityLog,
  computeSafetyScore,
  createDefaultUserProfileExtras,
  getUserInitials,
  sanitizePhoneNumber,
} from '@/features/profile/profile-extras-logic';

describe('profile-extras-logic', () => {
  it('computes initials cleanly for Vietnamese names', () => {
    expect(getUserInitials('Nguyễn Thị Lan')).toBe('NL');
    expect(getUserInitials('Minh')).toBe('MI');
    expect(getUserInitials('   ')).toBe('KS');
  });

  it('sanitizes phone numbers cleanly', () => {
    expect(sanitizePhoneNumber('0901 234-567')).toBe('0901234567');
  });

  it('calculates safety score up to 100 across the 4 core protection checks', () => {
    const base = createDefaultUserProfileExtras('Cô Lan');
    const initial = computeSafetyScore(base, false);
    expect(initial.score).toBe(75); // profile (25) + coSign (25) + voice (25)

    const maxResult = computeSafetyScore(base, true);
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
