#!/usr/bin/env node

/**
 * Execute Super Admin Insert Script
 * This script connects to the database and inserts the super admin account
 * Run with: node execute-insert-super-admin.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    console.log('🔄 Connecting to database...');
    
    // Check if super admin already exists using raw SQL
    const existingAdmin = await prisma.$queryRaw`
      SELECT id, username, role, is_active FROM "users" WHERE username = 'admin@smartcare.com'
    `;

    if (existingAdmin && existingAdmin.length > 0) {
      console.log('✅ Super admin account already exists!');
      console.log(`   ID: ${existingAdmin[0].id}`);
      console.log(`   Username: ${existingAdmin[0].username}`);
      console.log(`   Role: ${existingAdmin[0].role}`);
      console.log(`   Active: ${existingAdmin[0].is_active}`);
      return;
    }

    console.log('📝 Creating super admin account...');
    
    // Insert using raw SQL
    await prisma.$executeRaw`
      INSERT INTO "users" (
        "user_id",
        "username",
        "password",
        "role",
        "childs",
        "verification_code",
        "is_active",
        "email_verified",
        "created_at"
      ) VALUES (
        999999,
        'admin@smartcare.com',
        '$2a$10$KCgH.7qmTdUOHEcTfEvpSOh5qOgul11S48ZaksoxmrjpVj4YMj53u',
        'SUPER_ADMIN',
        '',
        'verified',
        'yes',
        true,
        NOW()
      )
    `;

    // Verify the account was created
    const newAdmin = await prisma.$queryRaw`
      SELECT id, username, role, is_active, email_verified FROM "users" WHERE username = 'admin@smartcare.com'
    `;

    if (newAdmin && newAdmin.length > 0) {
      console.log('✅ Super admin account created successfully!');
      console.log(`   ID: ${newAdmin[0].id}`);
      console.log(`   Username: ${newAdmin[0].username}`);
      console.log(`   Role: ${newAdmin[0].role}`);
      console.log(`   Email Verified: ${newAdmin[0].email_verified}`);
      console.log(`   Active: ${newAdmin[0].is_active}`);
      console.log('\n🎉 You can now login with:');
      console.log('   Email: admin@smartcare.com');
      console.log('   Password: Admin@123456');
    }

  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    if (error.code === 'P2002') {
      console.error('   This user already exists in the database');
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();
