import { ApiClient } from '../../../domain/entities/api-client';
import type { ApiClientRepository } from '../../../domain/repositories/api-client-repository';
import type { SqliteConnection } from './sqlite-connection';

interface ClientRow {
  id: string;
  label: string;
  key_hash: string;
  created_at: string;
  last_used_at: string | null;
}

export class SqliteApiClientRepository implements ApiClientRepository {
  private readonly insert;
  private readonly selectById;
  private readonly selectByKeyHash;

  constructor(connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO api_clients (id, label, key_hash, created_at, last_used_at)
       VALUES (@id, @label, @key_hash, @created_at, @last_used_at)`,
    );
    this.selectById = connection.prepare('SELECT * FROM api_clients WHERE id = ?');
    this.selectByKeyHash = connection.prepare('SELECT * FROM api_clients WHERE key_hash = ?');
  }

  async findById(id: string): Promise<ApiClient | null> {
    const row = this.selectById.get(id) as ClientRow | undefined;
    return row ? toClient(row) : null;
  }

  async findByKeyHash(keyHash: string): Promise<ApiClient | null> {
    const row = this.selectByKeyHash.get(keyHash) as ClientRow | undefined;
    return row ? toClient(row) : null;
  }

  async save(client: ApiClient): Promise<void> {
    this.insert.run({
      id: client.id,
      label: client.label,
      key_hash: client.keyHash,
      created_at: client.createdAt.toISOString(),
      last_used_at: client.lastUsedAt ? client.lastUsedAt.toISOString() : null,
    });
  }
}

function toClient(row: ClientRow): ApiClient {
  return ApiClient.create({
    id: row.id,
    label: row.label,
    keyHash: row.key_hash,
    createdAt: new Date(row.created_at),
    lastUsedAt: row.last_used_at ? new Date(row.last_used_at) : undefined,
  });
}
