import { describe, expect, it } from 'vitest';
import { IssueApiKeyUseCase } from './issue-api-key.use-case';
import { AuthenticateApiKeyUseCase } from './authenticate-api-key.use-case';
import { Sha256KeyHasher } from '../../infrastructure/security/sha256-key-hasher';
import { InMemoryApiClientRepository } from '../../infrastructure/persistence/memory/memory-api-client.repository';
import { fixedClock, sequenceIdGenerator } from '../../testing/stubs';
import { AuthenticationError } from '../../domain/errors';
import { createHash } from 'node:crypto';

const clients = new InMemoryApiClientRepository();
const clock = fixedClock('2026-12-15T11:00:00.000Z');
const hasher = new Sha256KeyHasher();
const { generator } = sequenceIdGenerator('client');

describe('مفاتيح الشركاء', () => {
  it('يصدر مفتاحًا صريحًا مرة واحدة ويخزن تجزئته فقط', async () => {
    const issued = await new IssueApiKeyUseCase({ clients, clock, ids: generator, hasher }).execute({
      label: 'مؤسسة الشمس اليمنية',
    });
    expect(issued.apiKey.startsWith('skm_')).toBe(true);
    expect(issued.apiKey.length).toBe(4 + 48);

    const stored = await clients.findById(issued.id);
    expect(stored?.keyHash).toBe(createHash('sha256').update(issued.apiKey, 'utf8').digest('hex'));
  });

  it('يوثق المفتاح الصحيح ويحدّث آخر استخدام', async () => {
    const issued = await new IssueApiKeyUseCase({ clients, clock, ids: generator, hasher }).execute({
      label: 'شريك عدن',
    });
    const later = fixedClock('2026-12-15T12:00:00.000Z');
    const client = await new AuthenticateApiKeyUseCase({ clients, clock: later, hasher }).execute(issued.apiKey);
    expect(client.label).toBe('شريك عدن');
    expect(client.lastUsedAt?.toISOString()).toBe('2026-12-15T12:00:00.000Z');
  });

  it('يرفض مفتاحًا خاطئًا أو فارغًا برمز توثيق', async () => {
    const auth = new AuthenticateApiKeyUseCase({ clients, clock, hasher });
    await expect(auth.execute('skm_wrong')).rejects.toThrow(AuthenticationError);
    await expect(auth.execute('')).rejects.toThrow(AuthenticationError);
  });
});
