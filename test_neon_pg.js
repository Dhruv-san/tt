const { Client } = require('pg');
const url = 'postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-dawn-grass-ai6d7ev1-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

async function run() {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const res = await client.query('SELECT 1');
    console.log('PG_OK:', res.rows);
  } catch (e) {
    console.error('PG_FAIL:', e.message);
  } finally {
    await client.end();
  }
}
run();
