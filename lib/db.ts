import { attachDatabasePool } from '@vercel/functions';
import { Pool, types, type PoolClient } from 'pg';

/** A database row. Columns are read by name. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
export type Runner = Pool | PoolClient;

// Dates stay the text that is stored, without a time zone conversion; ids and counts are numbers.
types.setTypeParser(types.builtins.TIMESTAMP, (value) => value);
types.setTypeParser(types.builtins.DATE, (value) => value);
types.setTypeParser(types.builtins.INT8, Number);

let pool: Pool | undefined;

export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 15000 });
    pool.on('error', (error) => console.error('Database connection lost', error));
    attachDatabasePool(pool);
  }
  return pool;
}

/** Runs one statement. Each ? stands for the next parameter; a list goes in as = ANY(?). */
export async function query(runner: Runner, sql: string, params: unknown[] = []): Promise<Row[]> {
  let position = 0;
  // PostgreSQL text cannot hold the NUL character
  const values = params.map((value) => (typeof value === 'string' ? value.replaceAll('\0', '') : value));
  return (await runner.query<Row>(sql.replace(/\?/g, () => `$${++position}`), values)).rows;
}
