import { AuthenticationError } from '../../domain/errors';
import type { ApiClient } from '../../domain/entities/api-client';
import type { ApiClientRepository } from '../../domain/repositories/api-client-repository';
import type { Clock, KeyHasher } from '../ports';

/** توثيق مفتاح شريك: مقارنة التجزئة ثم تحديث آخر استخدام. */
export class AuthenticateApiKeyUseCase {
  constructor(
    private readonly deps: { clients: ApiClientRepository; clock: Clock; hasher: KeyHasher },
  ) {}

  async execute(apiKey: string): Promise<ApiClient> {
    if (!apiKey.trim()) {
      throw new AuthenticationError('مفتاح API مفقود');
    }
    const stored = await this.deps.clients.findByKeyHash(this.deps.hasher.hash(apiKey));
    if (!stored) {
      throw new AuthenticationError('مفتاح API غير صالح');
    }
    const touched = stored.touch(this.deps.clock.now());
    await this.deps.clients.save(touched);
    return touched;
  }
}
