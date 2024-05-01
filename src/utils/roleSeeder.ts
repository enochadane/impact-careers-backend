import { PrismaClient, RoleName } from '@prisma/client';
const prisma = new PrismaClient();

const rolesData = [
  {
    name: RoleName.EMPLOYEE,
    description: 'Regular employee role',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: RoleName.EMPLOYER,
    description: 'Employer role',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

async function main() {
  try {
    await prisma.role.deleteMany();

    for (const roleData of rolesData) {
      await prisma.role.create({
        data: roleData,
      });
    }
    console.log('Roles seeded successfully.');
  } catch (error) {
    console.error('Error seeding roles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
