import { apiClient } from '@/lib/api/client';
import type { CallAlertPage, FamilySummary } from '../types';

export const callProtectionApi = {
  async listFamilies(signal?: AbortSignal): Promise<FamilySummary[]> {
    const { data } = await apiClient.get<FamilySummary[]>('/families', {
      signal,
    });
    return data;
  },

  async createFamily(name: string): Promise<FamilySummary> {
    const { data } = await apiClient.post<FamilySummary>('/families', { name });
    return data;
  },

  async listCallAlerts(
    familyId: string,
    cursor?: string | null,
    signal?: AbortSignal,
  ): Promise<CallAlertPage> {
    const { data } = await apiClient.get<CallAlertPage>(
      `/families/${familyId}/call-alerts`,
      {
        params: {
          ...(cursor ? { cursor } : {}),
          limit: 20,
        },
        signal,
      },
    );
    return data;
  },
};
