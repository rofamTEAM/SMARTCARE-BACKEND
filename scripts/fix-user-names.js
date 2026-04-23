const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixUserNames() {
  try {
    console.log('Fetching all users...');
    const users = await prisma.users.findMany();
    
    console.log(`Found ${users.length} users`);
    
    for (const user of users) {
      console.log(`\nUser ${user.id}:`);
      console.log(`  - username: ${user.username}`);
      console.log(`  - email: ${user.email}`);
      console.log(`  - name: ${user.name}`);
      console.log(`  - role: ${user.role}`);
      
      // If name is empty but email exists, use email as name
      if (!user.name && user.email) {
        console.log(`  -> Updating name to: ${user.email}`);
        await prisma.users.update({
          where: { id: user.id },
          data: { name: user.email }
        });
      }
    }
    
    console.log('\n✅ User names fixed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixUserNames();
