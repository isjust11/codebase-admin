/**
 * One-off helper — load DB credentials from env, do not hardcode secrets.
 * Usage: node --env-file=.env scripts/seed-plan-features.mjs
 */
import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

console.log('Connected. Prefer editing plans in admin UI: /manager/subscription-plans');
await c.end();
