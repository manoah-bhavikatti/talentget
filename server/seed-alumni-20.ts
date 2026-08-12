import 'dotenv/config'; // CRITICAL: loads DATABASE_URL from .env
import prisma from './src/config/database';
import bcrypt from 'bcryptjs';

const alumniData = [
    { name: "Ananya Sharma", email: "alumni1@techie.edu", company: "Google", designation: "Software Engineer", department: "COMPUTER_SCIENCE", batchYear: 2020, currentCity: "Bangalore" },
    { name: "Rohan Mehta", email: "alumni2@techie.edu", company: "Microsoft", designation: "SDE II", department: "INFORMATION_TECHNOLOGY", batchYear: 2019, currentCity: "Hyderabad" },
    { name: "Priya Patel", email: "alumni3@techie.edu", company: "Amazon", designation: "Product Manager", department: "COMPUTER_SCIENCE", batchYear: 2018, currentCity: "Bangalore" },
    { name: "Vikram Singh", email: "alumni4@techie.edu", company: "Infosys", designation: "Senior Consultant", department: "INFORMATION_TECHNOLOGY", batchYear: 2017, currentCity: "Pune" },
    { name: "Kavita Reddy", email: "alumni5@techie.edu", company: "TCS", designation: "Tech Lead", department: "ELECTRONICS", batchYear: 2019, currentCity: "Chennai" },
    { name: "Aarav Gupta", email: "alumni6@techie.edu", company: "Wipro", designation: "Software Developer", department: "COMPUTER_SCIENCE", batchYear: 2021, currentCity: "Mumbai" },
    { name: "Sneha Nair", email: "alumni7@techie.edu", company: "Accenture", designation: "Business Analyst", department: "INFORMATION_TECHNOLOGY", batchYear: 2020, currentCity: "Bangalore" },
    { name: "Arjun Joshi", email: "alumni8@techie.edu", company: "IBM", designation: "Cloud Architect", department: "COMPUTER_SCIENCE", batchYear: 2018, currentCity: "Delhi" },
    { name: "Meghana Iyer", email: "alumni9@techie.edu", company: "Deloitte", designation: "ML Engineer", department: "COMPUTER_SCIENCE", batchYear: 2021, currentCity: "Hyderabad" },
    { name: "Rahul Verma", email: "alumni10@techie.edu", company: "HCL Technologies", designation: "Java Developer", department: "INFORMATION_TECHNOLOGY", batchYear: 2022, currentCity: "Noida" },
    { name: "Tanvi Bhatia", email: "alumni11@techie.edu", company: "Adobe", designation: "UI Engineer", department: "COMPUTER_SCIENCE", batchYear: 2021, currentCity: "Bangalore" },
    { name: "Siddharth Kapoor", email: "alumni12@techie.edu", company: "Oracle", designation: "Database Administrator", department: "INFORMATION_TECHNOLOGY", batchYear: 2019, currentCity: "Bangalore" },
    { name: "Neha Deshmukh", email: "alumni13@techie.edu", company: "SAP", designation: "ERP Consultant", department: "MECHANICAL", batchYear: 2020, currentCity: "Pune" },
    { name: "Karthik Rao", email: "alumni14@techie.edu", company: "Cognizant", designation: "Full Stack Developer", department: "COMPUTER_SCIENCE", batchYear: 2022, currentCity: "Chennai" },
    { name: "Deepika Malhotra", email: "alumni15@techie.edu", company: "Capgemini", designation: "Data Scientist", department: "COMPUTER_SCIENCE", batchYear: 2021, currentCity: "Mumbai" },
    { name: "Aditya Chauhan", email: "alumni16@techie.edu", company: "JP Morgan", designation: "Quantitative Developer", department: "INFORMATION_TECHNOLOGY", batchYear: 2019, currentCity: "Mumbai" },
    { name: "Riya Singh", email: "alumni17@techie.edu", company: "Goldman Sachs", designation: "Technology Analyst", department: "COMPUTER_SCIENCE", batchYear: 2020, currentCity: "Bangalore" },
    { name: "Pooja Sharma", email: "alumni18@techie.edu", company: "Tech Mahindra", designation: "DevOps Engineer", department: "ELECTRONICS", batchYear: 2022, currentCity: "Pune" },
    { name: "Ishaan Kumar", email: "alumni19@techie.edu", company: "L&T Infotech", designation: "Systems Engineer", department: "ELECTRONICS", batchYear: 2021, currentCity: "Mumbai" },
    { name: "Tanya Jain", email: "alumni20@techie.edu", company: "Cisco", designation: "Network Engineer", department: "ELECTRONICS", batchYear: 2020, currentCity: "Bangalore" },
];

async function main() {
    console.log("🔍 Finding college for tpo.demo1@college.edu...");

    const tpoUser = await prisma.user.findUnique({
        where: { email: 'tpo.demo1@college.edu' },
        include: { college: true }
    });

    if (!tpoUser || !tpoUser.college) {
        console.error("❌ College for tpo.demo1@college.edu not found! Did you run seed-demo.ts first?");
        process.exit(1);
    }

    const college = tpoUser.college;
    console.log(`✅ Found college: ${college.collegeName} (ID: ${college.id})`);

    const password = await bcrypt.hash('Password@123', 10);

    // Delete any existing alumni from previous seeding attempts
    console.log("🧹 Cleaning up old seed alumni...");
    await prisma.user.deleteMany({
        where: { email: { endsWith: '@techie.edu' } }
    });

    console.log(`🚀 Creating 20 alumni for ${college.collegeName}...`);

    let created = 0;
    for (const a of alumniData) {
        try {
            const user = await prisma.user.create({
                data: {
                    email: a.email,
                    password,
                    name: a.name,
                    role: 'ALUMNI',
                    isVerified: true,
                    alumni: {
                        create: {
                            collegeId: college.id,
                            company: a.company,
                            designation: a.designation,
                            department: a.department,
                            batchYear: a.batchYear,
                            currentCity: a.currentCity,
                            bio: `${a.name} is a ${a.designation} at ${a.company}, batch of ${a.batchYear} from ${college.collegeName}. Open to mentoring juniors!`
                        }
                    }
                }
            });
            created++;
            console.log(`  ✅ [${created}/20] ${a.name} → ${a.company} (${a.designation})`);
        } catch (err: any) {
            console.error(`  ❌ Failed for ${a.name}: ${err.message}`);
        }
    }

    console.log(`\n🎉 Done! Created ${created}/20 alumni accounts.`);
    console.log(`\n📧 Login with any alumni email (e.g., alumni1@techie.edu)`);
    console.log(`🔑 Password: Password@123`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
