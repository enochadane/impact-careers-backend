import { PrismaClient } from '@prisma/client';

const skillsData = [
  {
    id: 'b40ca62f-f6f2-4387-9487-be358c45b22c',
    name: 'Finance/Accounting',
    createdAt: '2024-02-23T21:43:59.806Z',
    updatedAt: '2024-02-23T21:43:59.806Z',
  },
  {
    id: '50c9d78c-4024-47fc-8fee-b045468f8566',
    name: 'Career Paths',
    createdAt: '2024-02-23T21:44:26.618Z',
    updatedAt: '2024-02-23T21:44:26.618Z',
  },
  {
    id: '74df1063-e79c-448e-93b6-baa78f38ed7f',
    name: 'IT Technology',
    createdAt: '2024-02-23T21:44:53.243Z',
    updatedAt: '2024-02-23T21:44:53.243Z',
  },
  {
    id: '2cc9809a-8b64-4869-b357-fee2bdb1780e',
    name: 'Medical',
    createdAt: '2024-02-23T21:45:05.122Z',
    updatedAt: '2024-02-23T21:45:05.122Z',
  },
  {
    id: 'fd3614f3-d8f0-4472-a79f-3c6496b079c4',
    name: 'Sales Marketing',
    createdAt: '2024-02-23T21:45:34.512Z',
    updatedAt: '2024-02-23T21:45:34.512Z',
  },
];

async function main() {
  const prisma = new PrismaClient();

  try {
    await prisma.skill.deleteMany();

    for (const skillData of skillsData) {
      await prisma.skill.create({
        data: skillData,
      });
    }
    console.log('Skills seeded successfully.');
  } catch (error) {
    console.error('Error seeding skills:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
