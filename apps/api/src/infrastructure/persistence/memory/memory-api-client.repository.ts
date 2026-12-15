import type { ApiClient } from '../../../domain/entities/api-client';
import type { ApiClientRepository } from '../../../domain/repositories/api-client-repository';

/** مستودع ذاكرتي لعملاء الـ API — للاختبارات ووضع الذاكرة. */
export class InMemoryApiClientRepository implements ApiClientRepository {
  private readonly clients = new Map<string, ApiClient>();
  private readonly byKeyHash = new Map<string, ApiClient>();

  async findById(id: string): Promise<ApiClient | null> {
    return this.clients.get(id) ?? null;
  }

  async findByKeyHash(keyHash: string): Promise<ApiClient | null> {
    return this.byKeyHash.get(keyHash) ?? null;
  }

  async save(client: ApiClient): Promise<void> {
    this.clients.set(client.id, client);
    this.byKeyHash.set(client.keyHash, client);
  }
}
