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

async function updateAdminPassword() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const adminEmail = 'superadmin@smartcare.com';
    const properHash = '$2b$10$hqr2v5ndMCk2alm8CQFkV.HrS2vhZ.0dxHFw4xNCPuR1IElm0tDq.';

    console.log('📝 Updating admin password...');

    const updateResult = await client.query(
      'UPDATE "users" SET password = $1 WHERE username = $2 RETURNING id, username, role',
      [properHash, adminEmail]
    );

    if (updateResult.rows.length === 0) {
      console.error('❌ Admin account not found');
      process.exit(1);
    }

    const admin = updateResult.rows[0];
    console.log('✅ Admin password updated successfully!');
    console.log(`   ID: ${admin.id}`);
    console.log(`   Email: ${admin.username}`);
    console.log(`   Role: ${admin.role}`);
    console.log('\n🎉 You can now login with:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: SuperAdmin@2024`);

  } catch (error) {
    console.error('❌ Error updating password:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

updateAdminPassword();
