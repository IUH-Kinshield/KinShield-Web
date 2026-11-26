// Điều phối phiên Web để cookie HttpOnly được xoay và xóa theo đúng thứ tự.
import {
    CanceledError,
    create,
    isAxiosError,
    isCancel,
    type AxiosError,
    type InternalAxiosRequestConfig,
} from 'axios';
import type { AccessToken } from '@/services/auth-service';
import {
    clearAccessToken,
    getAccessToken,
    saveAccessToken,
} from './token-storage';

type RetryableRequestConfig = InternalAxiosRequestConfig & {
    _authRevision?: number;
    _authRetry?: boolean;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const defaults = {
    baseURL: apiUrl,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
};
const apiClient = create(defaults);
const sessionClient = create({ ...defaults, timeout: 15_000 });

// Chỉ đính Bearer vào các API dùng tài khoản hiện tại.
function requiresAuthentication(config: InternalAxiosRequestConfig): boolean {
    const method = config.method?.toLowerCase();
    const path = config.url?.split('?')[0].replace(/^\/+/, '');

    return (
        (method === 'get' && path === 'auth/me') ||
        (method === 'post' && path === 'auth/password/change')
    );
}

let sessionRevision = 0;
let refreshInFlight: Promise<AccessToken> | null = null;
let logoutInFlight: Promise<void> | null = null;

// Các request hết hạn chia sẻ một lần xoay cookie.
// Logout có thể chờ lần đang chạy, còn lần refresh mới phải dừng.
// Chỉ phiên cùng revision được ghi lại access token.
export function refreshAccessToken(): Promise<AccessToken> {
    if (refreshInFlight) return refreshInFlight;
    if (logoutInFlight) return Promise.reject(new CanceledError());

    const revision = sessionRevision;
    refreshInFlight = sessionClient
        .post<AccessToken>('/auth/refresh')
        .then(({ data }) => {
            // Kết quả cũ có thể đến sau khi người dùng đã tạo phiên khác.
            if (revision !== sessionRevision) throw new CanceledError();
            saveAccessToken(data.accessToken, data.expiresIn);
            return data;
        })
        .catch((error: unknown) => {
            // Chỉ xóa access token khi Core xác nhận cookie thiếu hoặc phiên không còn dùng được.
            const status = isAxiosError(error)
                ? error.response?.status
                : undefined;
            if (
                revision === sessionRevision &&
                (status === 400 || status === 401)
            ) {
                clearAccessToken();
            }
            throw error;
        })
        .finally(() => {
            refreshInFlight = null;
        });

    return refreshInFlight;
}

// Đánh dấu phiên thay thế sau login, đăng ký hoặc đổi mật khẩu.
export function storeAuthSession(session: AccessToken): void {
    sessionRevision += 1;
    saveAccessToken(session.accessToken, session.expiresIn);
}

// Chặn lần refresh mới và chờ lần đang chạy xử lý xong cookie trong trình duyệt.
// Core sau đó nhận cookie mới nhất và gửi Set-Cookie xóa phiên cuối cùng.
// Nếu logout lỗi mạng, cặp token vừa xoay vẫn dùng được để thử lại.
export function endAuthSession(): Promise<void> {
    if (logoutInFlight) return logoutInFlight;

    logoutInFlight = (async () => {
        await refreshInFlight?.catch(() => undefined);
        await sessionClient.post<void>('/auth/logout');
        sessionRevision += 1;
        clearAccessToken();
    })().finally(() => {
        logoutInFlight = null;
    });

    return logoutInFlight;
}

// Hai HTTP client đều kiểm tra URL trước khi gửi credential.
function checkApiConfiguration(
    config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
    if (!apiUrl?.trim()) {
        throw new Error(
            'NEXT_PUBLIC_API_URL is required to make API requests.',
        );
    }
    return config;
}

sessionClient.interceptors.request.use(checkApiConfiguration);

// Gắn revision khi gửi và dừng request nếu nó thuộc phiên đã được thay thế.
apiClient.interceptors.request.use((config: RetryableRequestConfig) => {
    checkApiConfiguration(config);
    if (requiresAuthentication(config)) {
        config._authRevision ??= sessionRevision;
        if (config._authRevision !== sessionRevision || logoutInFlight) {
            throw new CanceledError();
        }
        const token = getAccessToken();
        if (token) config.headers.set('Authorization', `Bearer ${token}`);
        else config.headers.delete('Authorization');
    }

    return config;
});

apiClient.interceptors.response.use(
    (response) => response,
    // Sau 401, chỉ retry một lần và chờ nếu logout bắt đầu khi refresh còn đang chạy.
    async (error: AxiosError) => {
        const config: RetryableRequestConfig | undefined = error.config;
        if (
            error.response?.status !== 401 ||
            !config ||
            config._authRetry ||
            config._authRevision !== sessionRevision ||
            !requiresAuthentication(config)
        ) {
            throw error;
        }

        config._authRetry = true;
        try {
            await refreshAccessToken();
        } catch (refreshError) {
            if (isCancel(refreshError)) throw error;
            throw refreshError;
        }

        // Lần refresh đã kết thúc nên chờ logout ở đây không tạo vòng chờ.
        const pendingLogout = logoutInFlight;
        if (pendingLogout) await pendingLogout.catch(() => undefined);
        if (config._authRevision !== sessionRevision) throw error;
        return apiClient(config);
    },
);

export { apiClient };
