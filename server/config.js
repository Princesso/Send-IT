import "@babel/polyfill"
import pool from './db'
import migrate from './db/schema'

migrate()
  .then(() => console.log('All tables created'))
  .catch((error) => console.error('An error occured while creating tables:', error.message))

export default pool
