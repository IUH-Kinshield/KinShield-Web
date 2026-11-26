'use client';

// Kết nối thao tác auth Web với React Query và đồng bộ cache hồ sơ sau logout.
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/api/api-error';
import { storeAuthSession } from '@/lib/api/client';
import { shouldRetryProfileQuery } from '@/lib/profile-state';
import {
    authService,
    type AuthSession,
    type ChangePasswordRequest,
    type ForgotPasswordRequest,
    type LoginRequest,
    type RegisterRequest,
    type ResetPasswordRequest,
} from '@/services/auth-service';

// Chỉ lưu phiên mới sau khi Core xác nhận thao tác auth đã thành công.
function useSessionMutation<TVariables>(
    mutationFn: (variables: TVariables) => Promise<AuthSession>,
) {
    return useMutation({
        mutationFn,
        onSuccess: storeAuthSession,
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });
}

function useAuthMutation<TData, TVariables>(
    mutationFn: (variables: TVariables) => Promise<TData>,
) {
    return useMutation({
        mutationFn,
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });
}

export function useLogin() {
    return useSessionMutation<LoginRequest>(authService.login);
}

export function useRegister() {
    return useSessionMutation<RegisterRequest>(authService.register);
}

export function useVerifyEmail() {
    return useAuthMutation(authService.verifyEmail);
}

export function useForgotPassword() {
    return useAuthMutation<{ message: string }, ForgotPasswordRequest>(
        authService.forgotPassword,
    );
}

export function useResetPassword() {
    return useAuthMutation<void, ResetPasswordRequest>(
        authService.resetPassword,
    );
}

export function useChangePassword() {
    return useSessionMutation<ChangePasswordRequest>(
        authService.changePassword,
    );
}

// Hủy truy vấn cũ và bỏ cache hồ sơ sau khi Core đã xóa phiên.
export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authService.logout,
        onSuccess: async () => {
            await queryClient.cancelQueries({ queryKey: ['auth', 'me'] });
            queryClient.removeQueries({ queryKey: ['auth', 'me'] });
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });
}

export function useCurrentUser() {
    const query = useQuery({
        queryKey: ['auth', 'me'],
        queryFn: authService.getCurrentUser,
        retry: shouldRetryProfileQuery,
    });

    useEffect(() => {
        if (query.error) {
            toast.error(getApiErrorMessage(query.error));
        }
    }, [query.error]);

    return query;
}
