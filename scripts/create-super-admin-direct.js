#!/usr/bin/env node

/**
 * Direct Database Connection Script
 * This script connects directly to PostgreSQL and inserts the super admin account
 * Run with: node create-super-admin-direct.js
 */

const pg = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ DATABASE_URL not found in .env file');
  process.exit(1);
}

console.log('🔄 Connecting to database...');
console.log(`   Connection: ${connectionString.substring(0, 50)}...`);

const client = new pg.Client({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

async function createSuperAdmin() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Check if super admin already exists
    const checkResult = await client.query(
      'SELECT id, username, role, is_active FROM "users" WHERE username = $1',
      ['admin@smartcare.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('✅ Super admin account already exists!');
      const admin = checkResult.rows[0];
      console.log(`   ID: ${admin.id}`);
      console.log(`   Username: ${admin.username}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Active: ${admin.is_active}`);
      return;
    }

    console.log('📝 Creating super admin account...');

    // Insert super admin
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
        999999,
        'admin@smartcare.com',
        '$2a$10$KCgH.7qmTdUOHEcTfEvpSOh5qOgul11S48ZaksoxmrjpVj4YMj53u', // Admin@123456
        'SUPER_ADMIN',
        '',
        'verified',
        'yes',
        true
      ]
    );

    const newAdmin = insertResult.rows[0];
    console.log('✅ Super admin account created successfully!');
    console.log(`   ID: ${newAdmin.id}`);
    console.log(`   Username: ${newAdmin.username}`);
    console.log(`   Role: ${newAdmin.role}`);
    console.log(`   Email Verified: ${newAdmin.email_verified}`);
    console.log(`   Active: ${newAdmin.is_active}`);
    console.log('\n🎉 You can now login with:');
    console.log('   Email: admin@smartcare.com');
    console.log('   Password: Admin@123456');

  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    if (error.code === '23505') {
      console.error('   This user already exists in the database');
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

createSuperAdmin();
