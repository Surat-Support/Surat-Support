import pg from 'pg';
import fs from 'fs';

const envPath = '.env';
let databaseUrl = '';
try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/DATABASE_URL=(.+)/);
  if (match) {
    databaseUrl = match[1].trim();
  }
} catch (e) {
  console.error("Failed to read .env file:", e);
}

if (!databaseUrl) {
  console.error("DATABASE_URL not found");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: databaseUrl,
});

async function run() {
  try {
    const res = await pool.query('SELECT * FROM settings;');
    console.log("Settings in Database:");
    res.rows.forEach(r => console.log(`- Key: ${r.key}, Value: ${r.value}`));
  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    await pool.end();
  }
}

run();
