import { Pool } from 'pg';
import config from '../config';

const pool = new Pool({
  connectionString: config.databaseUrl,
});

pool.on('error', (error) => {
  // An idle client hit an error (e.g. the database restarted). Log it so the
  // process does not crash; the pool replaces the client on the next query.
  console.error('Unexpected PostgreSQL pool error', error.message);
});

/**
 * Run a parameterised query. Always pass user input through `params`,
 * never by interpolating it into `text`.
 */
export const query = (text, params) => pool.query(text, params);

export const close = () => pool.end();

export default pool;
