const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkColumns() {
  try {
    console.log('Checking if email and name columns exist in users table...');
    
    // Try to query a user and see what fields are returned
    const user = await prisma.users.findFirst({
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true
      }
    });
    
    if (user) {
      console.log('✓ User found with fields:');
      console.log('  - id:', user.id);
      console.log('  - username:', user.username);
      console.log('  - email:', user.email);
      console.log('  - name:', user.name);
      console.log('  - role:', user.role);
      
      if (user.email !== undefined && user.name !== undefined) {
        console.log('\n✓ SUCCESS: email and name columns exist in database!');
      } else {
        console.log('\n✗ ERROR: email and/or name columns are missing!');
      }
    } else {
      console.log('No users found in database');
    }
    
  } catch (error) {
    console.error('✗ Error:', error.message);
    if (error.message.includes('Unknown field')) {
      console.log('\n✗ The email and/or name columns do NOT exist in the database');
      console.log('Need to apply the migration');
    }
  } finally {
    await prisma.$disconnect();
  }
}

checkColumns();
