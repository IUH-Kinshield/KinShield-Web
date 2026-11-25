const ACCESS_TOKEN_KEY = 'kinshield_access_token';
const ACCESS_TOKEN_EXPIRY_KEY = 'kinshield_access_token_expires_at';

function getBrowserStorage(): Storage | null {
  return typeof window === 'undefined' ? null : window.localStorage;
}

export function saveAccessToken(token: string, expiresIn: number): void {
  if (!token.trim() || !Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new TypeError('A valid access token and positive expiry are required.');
  }

  const storage = getBrowserStorage();
  if (!storage) {
    throw new Error('Access tokens can only be stored in a browser.');
  }

  storage.setItem(ACCESS_TOKEN_KEY, token);
  storage.setItem(ACCESS_TOKEN_EXPIRY_KEY, String(Date.now() + expiresIn * 1_000));
}

export function getAccessToken(): string | null {
  const storage = getBrowserStorage();
  if (!storage) {
    return null;
  }

  const token = storage.getItem(ACCESS_TOKEN_KEY);
  const expiresAt = Number(storage.getItem(ACCESS_TOKEN_EXPIRY_KEY));
  if (!token || !Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    clearAccessToken();
    return null;
  }

  return token;
}

export function clearAccessToken(): void {
  const storage = getBrowserStorage();
  if (!storage) {
    return;
  }

  storage.removeItem(ACCESS_TOKEN_KEY);
  storage.removeItem(ACCESS_TOKEN_EXPIRY_KEY);
}
