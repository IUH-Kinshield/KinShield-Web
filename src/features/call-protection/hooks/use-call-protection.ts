'use client';

import { useEffect, useState } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { toast } from 'sonner';
import { refreshAccessToken } from '@/lib/api/client';
import { getAccessToken } from '@/lib/api/token-storage';
import { callProtectionApi } from '../api/call-protection-api';
import { resolveWsOrigin } from '../utils/call-protection';

const FAMILIES_KEY = ['families'] as const;
const callAlertsKey = (familyId: string) =>
  ['families', familyId, 'call-alerts'] as const;

export function useFamilies() {
  return useQuery({
    queryKey: FAMILIES_KEY,
    queryFn: ({ signal }) => callProtectionApi.listFamilies(signal),
    staleTime: 30_000,
  });
}

export function useCreateFamily() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => callProtectionApi.createFamily(name),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: FAMILIES_KEY });
    },
  });
}

export function useCallAlerts(familyId: string | null, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: callAlertsKey(familyId ?? 'none'),
    enabled: Boolean(familyId) && enabled,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) =>
      callProtectionApi.listCallAlerts(familyId!, pageParam, signal),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useCallAlertRealtime(
  familyId: string | null,
  enabled: boolean,
): boolean {
  const queryClient = useQueryClient();
  const [socketConnected, setSocketConnected] = useState(false);
  const origin = resolveWsOrigin();
  const active = Boolean(origin && familyId && enabled);

  useEffect(() => {
    if (!active || !familyId || !origin) {
      return;
    }

    let disposed = false;
    let triedRefresh = false;
    const socket = io(`${origin}/call-monitor`, {
      autoConnect: false,
      forceNew: true,
      transports: ['polling', 'websocket'],
    });

    const connectWithToken = async (forceRefresh = false) => {
      let token = forceRefresh ? null : getAccessToken();
      if (!token) {
        try {
          token = (await refreshAccessToken()).accessToken;
        } catch {
          return;
        }
      }
      if (disposed || !token) return;
      socket.auth = { familyId, token };
      socket.connect();
    };

    socket.on('connect', () => {
      if (!disposed) setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      if (!disposed) setSocketConnected(false);
    });

    socket.on('connect_error', (err) => {
      if (disposed) return;
      setSocketConnected(false);
      const code = (err as { data?: { code?: string } }).data?.code;
      if (code === 'UNAUTHORIZED' && !triedRefresh) {
        triedRefresh = true;
        void connectWithToken(true);
      }
    });

    socket.on('call_alert.created', () => {
      if (disposed) return;
      void queryClient.invalidateQueries({
        queryKey: callAlertsKey(familyId),
      });
      toast.error('Cảnh báo SOS: Phát hiện cuộc gọi nghi lừa đảo nguy cơ cao!');
    });

    void connectWithToken(false);

    return () => {
      disposed = true;
      setSocketConnected(false);
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [active, familyId, origin, queryClient]);

  return active && socketConnected;
}
