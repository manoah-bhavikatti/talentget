import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    const email = 'demo_student@placementhub.in';
    const password = 'demo123';

    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        console.log('User not found in DB');
        return;
    }

    console.log('User found:', user.email);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
