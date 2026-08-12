import prisma from './src/config/database';

async function main() {
    const userEmail = 'c5@gmail.com';
    const user = await prisma.user.findUnique({
        where: { email: userEmail },
        include: { company: true }
    });

    if (!user) {
        console.log('User not found');
        return;
    }

    if (!user.company) {
        console.log('Company profile not found for user');
        return;
    }

    console.log(`User ID: ${user.id}`);
    console.log(`Company ID: ${user.company.id}`);

    const drives = await prisma.jobDrive.findMany({
        where: { companyId: user.company.id },
        include: { collegeDrives: true }
    });

    console.log(`Found ${drives.length} drives:`);
    drives.forEach(d => {
        console.log(`- ID: ${d.id}, Title: ${d.title}, Status: ${d.status}, CollegeDrives: ${d.collegeDrives.length}`);
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
