import type { CitiesListResponse, CityProfile, ListReportsResponse, SystemDesign } from '@shamsia/shared';

/** عنوان الـ API — يُقرأ من متغير البناء أو الافتراضي النسبي عبر الـ proxy. */
const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '/v1';

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`فشل الطلب (${response.status})`);
  }
  return (await response.json()) as T;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message ?? `فشل الطلب (${response.status})`);
  }
  return (await response.json()) as T;
}

/** عميل API — كل النداءات GET تمر عبر التخزين المؤقت المحلي أولًا. */
export const api = {
  cities: (): Promise<CitiesListResponse> => getJson<CitiesListResponse>('/cities'),
  city: (id: string): Promise<CityProfile> => getJson<CityProfile>(`/cities/${encodeURIComponent(id)}`),
  size: (input: unknown): Promise<SystemDesign> => postJson<SystemDesign>('/size', input),
  reports: (query?: { city?: string; limit?: number }): Promise<ListReportsResponse> => {
    const params = new URLSearchParams();
    if (query?.city) {
      params.set('city', query.city);
    }
    if (query?.limit) {
      params.set('limit', String(query.limit));
    }
    const suffix = params.toString() ? `?${params.toString()}` : '';
    return getJson<ListReportsResponse>(`/reports${suffix}`);
  },
  submitReport: (dto: unknown): Promise<{ id: string }> =>
    postJson<{ id: string }>('/reports', dto),
};
