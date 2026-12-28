// Runs the numbered SQL files in this folder that the database has not had yet, each one completely or not at all.
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

// On Vercel this runs in every build, but only a production build may change the site's database.
if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
  console.log('Not a production build: database left as it is');
  process.exit();
}
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL first');
// Two builds at the same time run one after the other: the second waits, then finds the files already noted
const TAKE_TURNS = 'SELECT pg_advisory_xact_lock(20261228)';
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query('BEGIN');
  await client.query(TAKE_TURNS);
  await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamp(0) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'))");
  await client.query('COMMIT');
  const files = (await readdir(import.meta.dirname)).filter((name) => /^\d+_.*\.sql$/.test(name)).sort();
  let applied = 0;
  for (const name of files) {
    const sql = await readFile(new URL(name, import.meta.url), 'utf8');
    await client.query('BEGIN');
    await client.query(TAKE_TURNS);
    if ((await client.query('SELECT 1 FROM schema_migrations WHERE name = $1', [name])).rowCount) {
      await client.query('COMMIT');
      continue;
    }
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
    await client.query('COMMIT');
    applied += 1;
    console.log(`Applied ${name}`);
  }
  if (!applied) console.log('Nothing to apply');
} finally {
  await client.end();
}
