// Kiểm tra thứ tự request của phiên Web với Axios thật và phản hồi HTTP có điều khiển.
import {
    AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, endAuthSession, storeAuthSession } from '@/lib/api/client';
import { getAccessToken } from '@/lib/api/token-storage';

const { adapter } = vi.hoisted(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://localhost:4000/api');
    return {
        adapter:
            vi.fn<
                (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>
            >(),
    };
});

vi.mock('axios', async (importOriginal) => {
    const axios = await importOriginal<typeof import('axios')>();
    return {
        ...axios,
        create: (config: Parameters<typeof axios.create>[0]) =>
            axios.create({ ...config, adapter }),
    };
});

const firstToken = {
    accessToken: 'access-before-refresh',
    tokenType: 'Bearer' as const,
    expiresIn: 900,
};
const rotatedToken = { ...firstToken, accessToken: 'access-after-refresh' };

// Khi dùng adapter test, tự chuyển HTTP lỗi thành AxiosError có đủ response và config.
function respond(
    config: InternalAxiosRequestConfig,
    status: number,
    data?: unknown,
): AxiosResponse {
    const response = {
        config,
        status,
        data,
        statusText: String(status),
        headers: {},
    };
    if (status >= 400) {
        throw new AxiosError(
            'HTTP request failed',
            undefined,
            config,
            undefined,
            response,
        );
    }
    return response;
}

describe('Web session ordering', () => {
    beforeEach(() => {
        adapter.mockReset();
        const storage = new Map<string, string>();
        vi.stubGlobal('window', {
            localStorage: {
                getItem: (key: string) => storage.get(key) ?? null,
                setItem: (key: string, value: string) =>
                    storage.set(key, value),
                removeItem: (key: string) => storage.delete(key),
            },
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    // Giữ refresh đang chờ để kiểm tra logout xóa cookie sau lần xoay cuối cùng.
    it('waits for a pending refresh, then clears the session and stops stale requests', async () => {
        storeAuthSession(firstToken);
        const rotation = Promise.withResolvers<void>();
        adapter.mockImplementation(async (config) => {
            expect(config.withCredentials).toBe(true);
            if (config.url === '/auth/refresh') {
                await rotation.promise;
                return respond(config, 200, rotatedToken);
            }
            if (config.url === '/auth/logout') {
                expect(getAccessToken()).toBe(rotatedToken.accessToken);
                return respond(config, 204);
            }
            return respond(config, 401);
        });

        const profile = apiClient.get('/auth/me');
        void profile.catch(() => undefined);
        let logout: Promise<void> | undefined;
        try {
            await vi.waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));
            logout = endAuthSession();
            expect(endAuthSession()).toBe(logout);
            await Promise.resolve();
            expect(adapter).toHaveBeenCalledTimes(2);

            rotation.resolve();
            await expect(logout).resolves.toBeUndefined();
            await expect(profile).rejects.toMatchObject({
                response: { status: 401 },
            });
            expect(getAccessToken()).toBeNull();
            expect(adapter.mock.calls.map(([config]) => config.url)).toEqual([
                '/auth/me',
                '/auth/refresh',
                '/auth/logout',
            ]);
        } finally {
            rotation.resolve();
            await Promise.allSettled([profile, logout]);
        }
    });

    // Nếu Core chưa xác nhận logout, giữ phiên đã xoay để tiếp tục truy cập hoặc thử lại.
    it('keeps the rotated token when logout fails before revoking the session', async () => {
        storeAuthSession(firstToken);
        const rotation = Promise.withResolvers<void>();
        adapter.mockImplementation(async (config) => {
            if (config.url === '/auth/refresh') {
                await rotation.promise;
                return respond(config, 200, rotatedToken);
            }
            if (config.url === '/auth/logout') return respond(config, 503);
            return config.headers.get('Authorization') ===
                'Bearer access-after-refresh'
                ? respond(config, 200, { id: 'user-a' })
                : respond(config, 401);
        });

        const profile = apiClient.get('/auth/me');
        void profile.catch(() => undefined);
        let logout: Promise<void> | undefined;
        try {
            await vi.waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));
            logout = endAuthSession();
            rotation.resolve();

            await expect(logout).rejects.toMatchObject({
                response: { status: 503 },
            });
            await expect(profile).resolves.toMatchObject({
                data: { id: 'user-a' },
            });
            expect(getAccessToken()).toBe(rotatedToken.accessToken);
        } finally {
            rotation.resolve();
            await Promise.allSettled([profile, logout]);
        }
    });
});
