import prisma from './src/config/database';
import bcrypt from 'bcryptjs';

async function main() {
    const college = await prisma.college.findFirst();
    if (!college) {
        console.log("No college found, cannot seed alumni.");
        return;
    }

    const testEmail = "alumnitest@gmail.com";
    const password = await bcrypt.hash("password123", 10);

    // Clean up if exists
    await prisma.user.deleteMany({ where: { email: testEmail } });

    const newAlumniUser = await prisma.user.create({
        data: {
            name: "Rahul Khanna",
            email: testEmail,
            password: password,
            role: "ALUMNI",
            phone: "9876543210",
            alumni: {
                create: {
                    collegeId: college.id,
                    company: "Google",
                    designation: "Software Engineer",
                    batchYear: 2021,
                    department: "Computer Science",
                    linkedinUrl: "https://linkedin.com/in/rahul-test"
                }
            }
        }
    });

    console.log("SUCCESS! Alumni created:", newAlumniUser.email);
}

main()
    .catch(e => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
