// Runs the numbered SQL files in this folder that the database has not had yet, each one completely or not at all.
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL first');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamp(0) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'))");
  const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((row) => row.name));
  const files = (await readdir(import.meta.dirname)).filter((name) => /^\d+_.*\.sql$/.test(name) && !done.has(name)).sort();
  for (const name of files) {
    const sql = await readFile(new URL(name, import.meta.url), 'utf8');
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
    await client.query('COMMIT');
    console.log(`Applied ${name}`);
  }
  if (!files.length) console.log('Nothing to apply');
} finally {
  await client.end();
}
