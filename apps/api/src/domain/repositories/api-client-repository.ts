import type { ApiClient } from '../entities/api-client';

/** منفذ مستودع عملاء الـ API (الشركاء الموثوقون). */
export interface ApiClientRepository {
  findById(id: string): Promise<ApiClient | null>;
  findByKeyHash(keyHash: string): Promise<ApiClient | null>;
  save(client: ApiClient): Promise<void>;
}
