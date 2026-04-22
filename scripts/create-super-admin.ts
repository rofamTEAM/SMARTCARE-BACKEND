import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    console.log('🔄 Connecting to database...');

    // Check if super admin already exists
    const existingAdmin = await prisma.$queryRaw`
      SELECT id, username, role, is_active FROM "users" WHERE username = 'admin@smartcare.com'
    `;

    if (Array.isArray(existingAdmin) && existingAdmin.length > 0) {
      const admin = existingAdmin[0] as any;
      console.log('✅ Super admin account already exists!');
      console.log(`   ID: ${admin.id}`);
      console.log(`   Username: ${admin.username}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Active: ${admin.is_active}`);
      return;
    }

    console.log('📝 Creating super admin account...');

    // Insert super admin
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

    if (Array.isArray(newAdmin) && newAdmin.length > 0) {
      const admin = newAdmin[0] as any;
      console.log('✅ Super admin account created successfully!');
      console.log(`   ID: ${admin.id}`);
      console.log(`   Username: ${admin.username}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Email Verified: ${admin.email_verified}`);
      console.log(`   Active: ${admin.is_active}`);
      console.log('\n🎉 You can now login with:');
      console.log('   Email: admin@smartcare.com');
      console.log('   Password: Admin@123456');
    }
  } catch (error: any) {
    console.error('❌ Error creating super admin:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();
