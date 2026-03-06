const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false, // désactiver SSL pour PostgreSQL local
});

pool.on('error', (err) => {
  console.error('Unexpected DB error:', err);
});

module.exports = pool;