import type { SqliteConnection } from './sqlite-connection';

/**
 * مخطط قاعدة البيانات — idempotent بحيث يُنشئ الجداول مرة واحدة فقط.
 * المدن بيانات مرجعية ثابتة في الكود (تُبنى من الثوابت)، فالجداول هنا
 * للبيانات التعاملية فقط: تقارير التركيب وعملاء الـ API.
 */
const DDL = `
CREATE TABLE IF NOT EXISTS install_reports (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  status TEXT NOT NULL,
  source TEXT NOT NULL,
  submitter_json TEXT,
  submitted_at TEXT NOT NULL,
  reviewed_at TEXT,
  review_note TEXT
);
CREATE INDEX IF NOT EXISTS idx_reports_status
  ON install_reports (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS api_clients (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  last_used_at TEXT
);
`;

export function ensureSchema(connection: SqliteConnection): void {
  connection.exec(DDL);
}
