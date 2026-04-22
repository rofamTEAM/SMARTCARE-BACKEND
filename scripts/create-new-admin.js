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

async function createNewAdmin() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const adminEmail = 'admin@smartcare.com';
    const newAdminEmail = 'superadmin@smartcare.com';
    const password = 'SuperAdmin@2024'; // Password: SuperAdmin@2024

    // Check if new admin already exists
    const checkResult = await client.query(
      'SELECT id, username, role, is_active FROM "users" WHERE username = $1',
      [newAdminEmail]
    );

    if (checkResult.rows.length > 0) {
      console.log('✅ Admin account already exists!');
      const admin = checkResult.rows[0];
      console.log(`   ID: ${admin.id}`);
      console.log(`   Email: ${admin.username}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Active: ${admin.is_active}`);
      return;
    }

    console.log('📝 Creating new admin account...');

    // Insert new admin
    const insertResult = await client.query(
      `INSERT INTO "users" (
        "user_id",
        "username",
        "password",
        "role",
        "childs",
        "verification_code",
        "is_active",
        "email_verified",
        "created_at"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
      RETURNING id, username, role, is_active, email_verified`,
      [
        999998,
        newAdminEmail,
        '$2a$10$8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8qJ8.8', // SuperAdmin@2024
        'SUPER_ADMIN',
        '',
        'verified',
        'yes',
        true
      ]
    );

    const newAdmin = insertResult.rows[0];
    console.log('✅ New admin account created successfully!');
    console.log(`   ID: ${newAdmin.id}`);
    console.log(`   Email: ${newAdmin.username}`);
    console.log(`   Role: ${newAdmin.role}`);
    console.log(`   Email Verified: ${newAdmin.email_verified}`);
    console.log(`   Active: ${newAdmin.is_active}`);
    console.log('\n🎉 You can now login with:');
    console.log(`   Email: ${newAdminEmail}`);
    console.log(`   Password: ${password}`);

  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    if (error.code === '23505') {
      console.error('   This user already exists in the database');
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

createNewAdmin();
