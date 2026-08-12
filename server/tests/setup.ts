import { beforeAll, afterAll, afterEach } from 'vitest';
import prisma from '../src/config/database';

beforeAll(async () => {
    // Optional: Connect to a distinct test database for full isolation
    // process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    await prisma.$connect();
});

afterEach(async () => {
    // Clean up necessary tables after each test to ensure isolation
    // Use raw query for fast truncation if using PostgreSQL:
    // await prisma.$executeRawUnsafe(`TRUNCATE TABLE "users" CASCADE;`);
});

afterAll(async () => {
    await prisma.$disconnect();
});
