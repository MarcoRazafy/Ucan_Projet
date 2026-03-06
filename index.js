require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 3000;

pool.connect()
  .then((client) => {
    client.release();
    console.log('Connected to database');
    app.listen(PORT, () => {
      console.log(`UCAN API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
