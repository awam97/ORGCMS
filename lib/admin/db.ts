import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../db';
import { sqlNow } from '../request';

/** A database row. Columns are read by name in the control panel screens. */
export type Row = RowDataPacket;
export type Value = string | number | null;
export type Values = Record<string, Value>;

export function pool() {
  const connection = getPool();
  if (!connection) throw new Error('Database is not configured');
  return connection;
}

type Runner = Pick<ReturnType<typeof pool>, 'query'>;

export async function rows(sql: string, params: unknown[] = [], runner: Runner = pool()): Promise<Row[]> {
  return (await runner.query<Row[]>(sql, params))[0];
}

export async function first(sql: string, params: unknown[] = [], runner: Runner = pool()): Promise<Row | null> {
  return (await rows(sql, params, runner))[0] ?? null;
}

/** Table names below are always fixed in code, never taken from a request. */
export function find(table: string, id: number): Promise<Row | null> {
  return first(`SELECT * FROM ${table} WHERE id = ?`, [id]);
}

export async function insert(table: string, values: Values, runner: Runner = pool()): Promise<number> {
  return (await runner.query<ResultSetHeader>(`INSERT INTO ${table} SET ?`, [values]))[0].insertId;
}

export async function update(table: string, id: number, values: Values, runner: Runner = pool()): Promise<void> {
  await runner.query(`UPDATE ${table} SET ? WHERE id = ?`, [values, id]);
}

export async function remove(table: string, id: number): Promise<void> {
  await pool().query(`DELETE FROM ${table} WHERE id = ?`, [id]);
}

/** Creates or updates a row, keeping the created and updated times. */
export async function save(table: string, id: number | null, values: Values, runner: Runner = pool()): Promise<number> {
  const now = sqlNow();
  if (id) {
    await update(table, id, { ...values, updated_at: now }, runner);
    return id;
  }
  return insert(table, { ...values, created_at: now, updated_at: now }, runner);
}

export async function nextSortOrder(table: string): Promise<number> {
  return Number((await first(`SELECT MAX(sort_order) AS last FROM ${table}`))?.last ?? 0) + 1;
}

export async function translations(table: string, foreignKey: string, id: number): Promise<Record<string, Row | undefined>> {
  const found = await rows(`SELECT * FROM ${table} WHERE ${foreignKey} = ?`, [id]);
  return Object.fromEntries(found.map((row) => [row.locale, row]));
}

/** Saves a record together with its Arabic and English texts, or nothing at all. */
export async function saveTranslated(
  table: string,
  translationTable: string,
  foreignKey: string,
  id: number | null,
  values: Values,
  texts: Record<'ar' | 'en', Values>,
): Promise<number> {
  const connection = await pool().getConnection();
  try {
    await connection.beginTransaction();
    const savedId = await save(table, id, values, connection);
    for (const [locale, fields] of Object.entries(texts)) {
      const existing = await first(`SELECT id FROM ${translationTable} WHERE ${foreignKey} = ? AND locale = ?`, [savedId, locale], connection);
      if (existing) await update(translationTable, existing.id, fields, connection);
      else await insert(translationTable, { ...fields, [foreignKey]: savedId, locale }, connection);
    }
    await connection.commit();
    return savedId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function removeTranslated(table: string, translationTable: string, foreignKey: string, id: number): Promise<void> {
  await remove(table, id);
  await pool().query(`DELETE FROM ${translationTable} WHERE ${foreignKey} = ?`, [id]);
}
