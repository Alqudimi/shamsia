import { randomBytes } from 'node:crypto';
import { ApiClient } from '../../domain/entities/api-client';
import type { ApiClientRepository } from '../../domain/repositories/api-client-repository';
import type { Clock, IdGenerator, KeyHasher } from '../ports';

export interface IssueApiKeyResult {
  readonly id: string;
  readonly label: string;
  /** المفتاح الصريح يُعرض مرة واحدة فقط عند الإصدار — المخزن يحتفظ بالتجزئة. */
  readonly apiKey: string;
}

/** إصدار مفتاح شريك موثوق: مفتاح عشوائي 32 بايت يُخزن مُجزَّأ SHA-256 فقط. */
export class IssueApiKeyUseCase {
  constructor(
    private readonly deps: {
      clients: ApiClientRepository;
      clock: Clock;
      ids: IdGenerator;
      hasher: KeyHasher;
    },
  ) {}

  async execute(input: { label: string }): Promise<IssueApiKeyResult> {
    const apiKey = `skm_${randomBytes(24).toString('hex')}`;
    const client = ApiClient.create({
      id: this.deps.ids.next(),
      label: input.label,
      keyHash: this.deps.hasher.hash(apiKey),
      createdAt: this.deps.clock.now(),
    });
    await this.deps.clients.save(client);
    return { id: client.id, label: client.label, apiKey };
  }
}
