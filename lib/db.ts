import mysql from 'mysql2/promise';

let pool: mysql.Pool | undefined;

export function getPool() {
  if (!process.env.DB_HOST || !process.env.DB_NAME || !process.env.DB_USER) return null;
  pool ??= mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === '1' ? {} : undefined,
    connectionLimit: 5,
    dateStrings: true,
  });
  return pool;
}
