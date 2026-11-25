import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAccessToken, getAccessToken, saveAccessToken } from './token-storage';

const storage = new Map<string, string>();
const localStorage = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
};

describe('access token storage', () => {
  beforeEach(() => {
    storage.clear();
    vi.spyOn(Date, 'now').mockReturnValue(1_000);
    vi.stubGlobal('window', { localStorage });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('stores the access token with its absolute expiry', () => {
    saveAccessToken('access-token', 900);

    expect(getAccessToken()).toBe('access-token');
    expect([...storage.entries()]).toEqual([
      ['kinshield_access_token', 'access-token'],
      ['kinshield_access_token_expires_at', '901000'],
    ]);
  });

  it('clears and rejects an expired access token', () => {
    storage.set('kinshield_access_token', 'expired-token');
    storage.set('kinshield_access_token_expires_at', '1000');
    vi.spyOn(Date, 'now').mockReturnValue(1_001);

    expect(getAccessToken()).toBeNull();
    expect(storage.size).toBe(0);
  });

  it('clears both token values', () => {
    saveAccessToken('access-token', 900);

    clearAccessToken();

    expect(storage.size).toBe(0);
  });
});
