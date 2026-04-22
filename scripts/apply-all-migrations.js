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

async function applyMigrations() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Apply auth fields migration
    console.log('\n📝 Applying migration: add_auth_fields...');
    
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS login_attempts INT DEFAULT 0;
    `);
    console.log('✅ Added login_attempts column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMP NULL;
    `);
    console.log('✅ Added locked_until column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP NULL;
    `);
    console.log('✅ Added last_login column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255) NULL;
    `);
    console.log('✅ Added password_reset_token column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_expiry TIMESTAMP NULL;
    `);
    console.log('✅ Added password_reset_expiry column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false;
    `);
    console.log('✅ Added email_verified column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255) NULL;
    `);
    console.log('✅ Added email_verification_token column');

    // Apply temporary admin fields migration
    console.log('\n📝 Applying migration: add_temporary_admin_fields...');
    
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_temporary_admin BOOLEAN DEFAULT false;
    `);
    console.log('✅ Added is_temporary_admin column');

    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS first_login_at TIMESTAMP;
    `);
    console.log('✅ Added first_login_at column');

    // Check for RBAC tables
    console.log('\n📝 Checking RBAC tables...');
    
    const rolePermissionsExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'role_permissions'
      );
    `);

    if (!rolePermissionsExists.rows[0].exists) {
      console.log('📝 Creating role_permissions table...');
      await client.query(`
        CREATE TABLE IF NOT EXISTS role_permissions (
          id SERIAL PRIMARY KEY,
          role VARCHAR(50) NOT NULL,
          feature VARCHAR(100) NOT NULL,
          can_view BOOLEAN DEFAULT false,
          can_create BOOLEAN DEFAULT false,
          can_edit BOOLEAN DEFAULT false,
          can_delete BOOLEAN DEFAULT false,
          can_approve BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW(),
          updated_by INT,
          UNIQUE(role, feature)
        );
      `);
      console.log('✅ Created role_permissions table');
    } else {
      console.log('✅ role_permissions table already exists');
    }

    const userFeatureAccessExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'user_feature_access'
      );
    `);

    if (!userFeatureAccessExists.rows[0].exists) {
      console.log('📝 Creating user_feature_access table...');
      await client.query(`
        CREATE TABLE IF NOT EXISTS user_feature_access (
          id SERIAL PRIMARY KEY,
          user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          feature VARCHAR(100) NOT NULL,
          created_at TIMESTAMP DEFAULT NOW(),
          UNIQUE(user_id, feature)
        );
      `);
      console.log('✅ Created user_feature_access table');
    } else {
      console.log('✅ user_feature_access table already exists');
    }

    console.log('\n✅ All migrations applied successfully!');

  } catch (error) {
    console.error('❌ Error applying migrations:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

applyMigrations();
