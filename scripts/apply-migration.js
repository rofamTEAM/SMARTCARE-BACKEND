#!/usr/bin/env node

const pg = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ DATABASE_URL not found in .env file');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

async function applyMigration() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Apply the migration
    console.log('📝 Applying migration: adding temporary admin fields...');
    
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_temporary_admin BOOLEAN DEFAULT false;
    `);
    console.log('✅ Added is_temporary_admin column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS first_login_at TIMESTAMP;
    `);
    console.log('✅ Added first_login_at column');

    console.log('\n✅ Migration applied successfully!');

  } catch (error) {
    console.error('❌ Error applying migration:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

applyMigration();
