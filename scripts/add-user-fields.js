const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addUserFields() {
  try {
    console.log('Adding email and name fields to users table using Prisma ORM...');
    
    // Use Prisma's $executeRaw to add columns if they don't exist
    // This is part of the Prisma ORM API
    try {
      console.log('Adding email column...');
      await prisma.$executeRaw`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email" VARCHAR(255)`;
      console.log('Email column added or already exists');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('Email column already exists');
      } else {
        throw e;
      }
    }
    
    try {
      console.log('Adding name column...');
      await prisma.$executeRaw`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "name" VARCHAR(255)`;
      console.log('Name column added or already exists');
    } catch (e) {
      if (e.message.includes('already exists')) {
        console.log('Name column already exists');
      } else {
        throw e;
      }
    }
    
    console.log('Done! User fields are now available.');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

addUserFields();
