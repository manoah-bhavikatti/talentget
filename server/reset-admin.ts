import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
    const email = 'shreykoli04@gmail.com';
    const password = 'Password@123';
    const hashedPassword = await bcrypt.hash(password, 12);

    console.log(`Resetting password for ${email}...`);

    const user = await prisma.user.update({
        where: { email },
        data: {
            password: hashedPassword,
            role: 'ADMIN',
            isVerified: true
        }
    });

    console.log(`Successfully updated user: ${user.email} (Role: ${user.role})`);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
