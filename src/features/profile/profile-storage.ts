import { createDefaultUserProfileExtras } from '@/features/profile/profile-extras-logic';
import type { UserProfileExtras } from '@/features/profile/types';

function storageKey(userId: string): string {
  return `kinshield:profile-extras:v1:${userId}`;
}

export function loadUserProfileExtras(
  userId: string,
  displayName: string,
): UserProfileExtras {
  const defaults = createDefaultUserProfileExtras(displayName);
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserProfileExtras>;
    return {
      ...defaults,
      ...parsed,
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences ?? {}),
      },
      emergencyContacts: Array.isArray(parsed.emergencyContacts)
        ? parsed.emergencyContacts
        : defaults.emergencyContacts,
      trustedAccounts: Array.isArray(parsed.trustedAccounts)
        ? parsed.trustedAccounts
        : defaults.trustedAccounts,
      acknowledgedRuleIds: Array.isArray(parsed.acknowledgedRuleIds)
        ? parsed.acknowledgedRuleIds
        : defaults.acknowledgedRuleIds,
      activityLog: Array.isArray(parsed.activityLog)
        ? parsed.activityLog
        : defaults.activityLog,
    };
  } catch {
    return defaults;
  }
}

export function saveUserProfileExtras(
  userId: string,
  extras: UserProfileExtras,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(extras));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt đầy
  }
}

export function resizeImageToAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn tệp hình ảnh (JPG, PNG hoặc WebP).'));
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      reject(new Error('Ảnh quá lớn (tối đa 6MB). Vui lòng chọn ảnh nhỏ hơn.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Không thể xử lý ảnh này.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadProfileBackupJson(
  email: string,
  extras: UserProfileExtras,
): void {
  if (typeof window === 'undefined') return;
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'KinShield Web',
    accountEmail: email,
    profileExtras: extras,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `kinshield-profile-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
