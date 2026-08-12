
import { PrismaClient, UserRole, DriveStatus, DriveMode, JobType, ApplicationStatus, OfferLetterStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_UuFiwVxP75oz@ep-fancy-hall-a1imkaac-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const firstNames = ['Aarav', 'Aditya', 'Ajay', 'Akash', 'Amit', 'Anjali', 'Ankit', 'Arjun', 'Deepak', 'Deepika', 'Gaurav', 'Isha', 'Karan', 'Kavita', 'Manish', 'Megha', 'Neha', 'Nikhil', 'Pankaj', 'Pooja', 'Prakash', 'Prasanna', 'Priya', 'Rahul', 'Rajesh', 'Rakesh', 'Rani', 'Rohan', 'Sandeep', 'Sanjay', 'Saritha', 'Shikha', 'Shivani', 'Siddharth', 'Sneha', 'Sunil', 'Suresh', 'Swati', 'Tarun', 'Vikram', 'Vivek', 'Yogesh', 'Zoya'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Chatterjee', 'Mishra', 'Yadav', 'Joshi', 'Patil', 'Deshmukh', 'Koli', 'Chauhan', 'Pandey', 'Malhotra', 'Aggarwal', 'Bansal', 'Chopra', 'Kapoor', 'Mehta', 'Shah', 'Trivedi', 'Dubey', 'Saxena', 'Desai', 'Rao', 'Menon', 'Pillai', 'Sinha', 'Mukherjee'];
const realCompanies = ['Google India', 'Microsoft India', 'Amazon India', 'TCS', 'Infosys', 'Wipro', 'HCLTech', 'Tech Mahindra', 'LTIMindtree', 'Oracle', 'Cisco', 'Cognizant', 'Accenture', 'Capgemini', 'IBM India', 'Zomato', 'Swiggy', 'Ola Electric', 'Uber India', 'PhonePe', 'Paytm', 'Razorpay', 'CRED', 'Flipkart', 'Zeta', 'Groww', 'Delhivery', 'MakeMyTrip', 'Byju\'s', 'Unacademy', 'Dream11', 'Lenskart', 'Reliance Jio', 'Airtel', 'Adani Digital', 'Tata Digital', 'ICICI Bank', 'HDFC Bank', 'Axis Bank', 'Morgan Stanley', 'Goldman Sachs', 'JP Morgan Chase', 'Adobe', 'Salesforce', 'Intel', 'AMD', 'NVIDIA', 'Qualcomm', 'Samsung R&D', 'Sony India', 'Walmart Global Tech', 'Target India', 'Atlassian', 'ServiceNow', 'FalconX', 'Postman', 'BrowserStack', 'Freshworks', 'Chargebee', 'Standard Chartered', 'HSBC', 'DBS Bank', 'Societe Generale', 'Barclays', 'NatWest Group'];
const departments = ['CMPN', 'IT', 'EXTC', 'ELEC', 'MECH', 'AIML'];

function getRandomName() {
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

async function main() {
    console.log('🚀 MEGA DATABASE OVERHAUL: Resetting and Seeding 10,000+ Records...');

    const password = await bcrypt.hash('Password@123', 12);

    // 1. CLEANUP
    console.log('🗑️ Cleaning Table Data...');
    await prisma.notification.deleteMany();
    await prisma.groupMessage.deleteMany();
    await prisma.groupChat.deleteMany();
    await prisma.offerLetter.deleteMany();
    await prisma.application.deleteMany();
    await prisma.collegeBroadcast.deleteMany();
    await prisma.broadcast.deleteMany();
    await prisma.jobRole.deleteMany();
    await prisma.jobDrive.deleteMany();
    await prisma.collegeDrive.deleteMany();
    await prisma.prepResource.deleteMany();
    await prisma.mockSession.deleteMany();
    await prisma.student.deleteMany();
    await prisma.alumni.deleteMany();
    await prisma.company.deleteMany();
    await prisma.college.deleteMany();
    await prisma.user.deleteMany();

    // 2. CREATE ADMIN
    console.log('👑 Creating Admin...');
    await prisma.user.create({
        data: {
            email: 'shreykoli04@gmail.com',
            password,
            name: 'Manoah Bhavikatti',
            role: 'ADMIN',
            isVerified: true
        }
    });

    // 3. CREATE COLLEGE
    console.log('🏫 Creating College...');
    const collegeUser = await prisma.user.create({
        data: {
            email: 'tpo.demo1@college.edu',
            password,
            name: 'Dr. Vivek Koli (TPO)',
            role: 'COLLEGE',
            isVerified: true
        }
    });

    const college = await prisma.college.create({
        data: {
            userId: collegeUser.id,
            collegeName: 'Don Bosco Institute of Technology',
            website: 'https://dbit.in',
            address: 'Kurla West, Mumbai',
            tpoName: 'Dr. Vivek Koli',
            tpoEmail: 'tpo.demo1@college.edu',
            totalStudents: 1000
        }
    });

    // 4. CREATE 20 COMPANIES
    console.log('🏢 Creating 20 Companies...');
    const companies = [];
    for (let i = 1; i <= 20; i++) {
        const companyName = realCompanies[i - 1];
        const user = await prisma.user.create({
            data: {
                email: `hr.company${i}@test.com`,
                password,
                name: `${companyName} HR`,
                role: 'COMPANY',
                isVerified: true
            }
        });

        const company = await prisma.company.create({
            data: {
                userId: user.id,
                companyName: companyName,
                industry: i % 3 === 0 ? 'Consulting' : (i % 2 === 0 ? 'FinTech' : 'Software Services'),
                website: `https://${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
                employeeCount: '10000+',
                headquarters: i % 2 === 0 ? 'Bangalore' : 'Mumbai'
            }
        });
        companies.push(company);
    }

    // 5. CREATE 1000 STUDENTS
    console.log('👨‍🎓 Creating 1000 Students...');
    const studentsArr = [];
    const batchSize = 100;
    for (let b = 0; b < 1000; b += batchSize) {
        const studentBatch = [];
        for (let i = b + 1; i <= b + batchSize; i++) {
            const email = `student1_${i}@test.edu`;
            const name = getRandomName();
            studentBatch.push((async () => {
                const user = await prisma.user.create({
                    data: {
                        email,
                        password,
                        name,
                        role: 'STUDENT',
                        isVerified: true
                    }
                });

                const studentRecord = await prisma.student.create({
                    data: {
                        userId: user.id,
                        collegeId: college.id,
                        rollNumber: `2024${i.toString().padStart(4, '0')}`,
                        department: departments[i % departments.length],
                        year: 4,
                        cgpa: Number((6.5 + (Math.random() * 3.0)).toFixed(2)),
                        tenthPercent: Number((75 + Math.random() * 20).toFixed(2)),
                        twelfthPercent: Number((70 + Math.random() * 25).toFixed(2)),
                        skills: ['React', 'Node.js', 'Python', 'Java', 'SQL', 'Git', 'Docker'].sort(() => 0.5 - Math.random()).slice(0, 4),
                        leetcodeUsername: i % 2 === 0 ? `user_${i}` : null,
                        githubUsername: i % 3 === 0 ? `gh_${i}` : null,
                        codeforcesUsername: i % 4 === 0 ? `cf_${i}` : null,
                        codechefUsername: i % 5 === 0 ? `cc_${i}` : null,
                        hackerrankUsername: i % 2 !== 0 ? `hr_${i}` : null,
                        leetcodeSolved: Math.floor(Math.random() * 500),
                        githubRepos: Math.floor(Math.random() * 30),
                        codeforcesRating: i % 4 === 0 ? Math.floor(900 + Math.random() * 1900) : 0,
                        codeforcesContests: i % 4 === 0 ? Math.floor(Math.random() * 60) : 0,
                        codechefStars: i % 5 === 0 ? Math.floor(1 + Math.random() * 5) : 0,
                        hackerrankBadges: i % 2 !== 0 ? Math.floor(Math.random() * 20) : 0,
                        hackerrankCertificates: i % 2 !== 0 ? Math.floor(Math.random() * 6) : 0
                    }
                });

                // Calculate readinessScore
                let rScore = 0;
                if (studentRecord.leetcodeUsername) rScore += Math.min((studentRecord.leetcodeSolved / 150) * 35, 35);
                if (studentRecord.githubUsername) rScore += Math.min((studentRecord.githubRepos / 15) * 25, 25);
                if (studentRecord.codeforcesUsername) {
                    let cfBase = 0;
                    if (studentRecord.codeforcesRating >= 2100) cfBase = 20;
                    else if (studentRecord.codeforcesRating >= 1900) cfBase = 16;
                    else if (studentRecord.codeforcesRating >= 1600) cfBase = 12;
                    else if (studentRecord.codeforcesRating >= 1400) cfBase = 8;
                    else if (studentRecord.codeforcesRating >= 1200) cfBase = 5;
                    else if (studentRecord.codeforcesRating > 0) cfBase = 2;
                    rScore += Math.min(cfBase + Math.min(studentRecord.codeforcesContests * 0.5, 5), 20);
                }
                if (studentRecord.codechefUsername) {
                    if (studentRecord.codechefStars >= 5) rScore += 10;
                    else if (studentRecord.codechefStars === 4) rScore += 8;
                    else if (studentRecord.codechefStars === 3) rScore += 6;
                    else if (studentRecord.codechefStars === 2) rScore += 4;
                    else if (studentRecord.codechefStars === 1) rScore += 2;
                }
                if (studentRecord.hackerrankUsername) {
                    rScore += Math.min(studentRecord.hackerrankBadges, 5);
                    rScore += Math.min(studentRecord.hackerrankCertificates * 2.5, 5);
                }
                rScore = Math.min(Math.round(rScore), 100);

                return await prisma.student.update({
                    where: { id: studentRecord.id },
                    data: { readinessScore: rScore }
                });
            })());
        }
        const results = await Promise.all(studentBatch);
        studentsArr.push(...results);
        console.log(`✅ Progress: Loaded ${studentsArr.length} students...`);
    }

    // 6. CREATE 2000 ALUMNI
    console.log('🤝 Creating 2000 Alumni...');
    const alumniArr = [];
    const aBatchSize = 200;
    const designations = ['SDE', 'SDE 2', 'Senior Engineer', 'Team Lead', 'Manager', 'Product Analyst', 'Data Engineer'];
    for (let b = 0; b < 2000; b += aBatchSize) {
        const alumniBatch = [];
        for (let i = b + 1; i <= b + aBatchSize; i++) {
            const email = `alumni_${i}@test.com`;
            const name = getRandomName();
            alumniBatch.push((async () => {
                const user = await prisma.user.create({
                    data: {
                        email,
                        password,
                        name,
                        role: 'ALUMNI',
                        isVerified: true
                    }
                });

                return await prisma.alumni.create({
                    data: {
                        userId: user.id,
                        collegeId: college.id,
                        company: realCompanies[i % realCompanies.length],
                        designation: designations[i % designations.length],
                        batchYear: 2012 + (i % 12),
                        department: departments[i % departments.length],
                        currentCity: i % 3 === 0 ? 'Bangalore' : (i % 3 === 1 ? 'Pune' : 'Mumbai'),
                        linkedinUrl: `https://linkedin.com/in/${name.toLowerCase().replace(/\s/g, '')}`
                    }
                });
            })());
        }
        const results = await Promise.all(alumniBatch);
        alumniArr.push(...results);
        console.log(`✅ Progress: Loaded ${alumniArr.length} alumni...`);
    }

    // 7. CREATE 50 JOB DRIVES
    console.log('📋 Creating 50 Job Drives...');
    const drives = [];
    for (let i = 1; i <= 50; i++) {
        const company = companies[i % companies.length];
        const status = i <= 10 ? 'ONGOING' : (i <= 30 ? 'UPCOMING' : 'COMPLETED');
        const driveDate = new Date();
        driveDate.setDate(driveDate.getDate() + (i - 20) * 2);

        const drive = await prisma.jobDrive.create({
            data: {
                companyId: company.id,
                title: `${company.companyName} Hiring Cycle ${i}`,
                description: `Apply for various technical roles at ${company.companyName}. Looking for candidates with strong problem-solving skills.`,
                minCGPA: 6.0 + (Math.random() * 1.5),
                allowedDepartments: departments.slice(0, 3 + Math.floor(Math.random() * 3)),
                driveDate: driveDate,
                lastDateToApply: new Date(driveDate.getTime() - 7 * 86400000),
                status: status as DriveStatus,
                driveMode: i % 2 === 0 ? 'ONLINE' : 'OFFLINE',
                roles: {
                    create: {
                        title: i % 2 === 0 ? 'Software Engineer' : 'Full Stack Developer',
                        package: Number((5 + Math.random() * 15).toFixed(2)),
                        jobType: 'FULL_TIME',
                        openings: 5 + Math.floor(Math.random() * 20),
                        description: 'Responsible for building robust applications.'
                    }
                }
            },
            include: { roles: true }
        });

        await prisma.collegeDrive.create({
            data: { collegeId: college.id, driveId: drive.id, isApproved: true }
        });
        drives.push(drive);
    }

    // 8. DISTRIBUTE APPLICATIONS (~3-4 per student = ~3500 apps)
    console.log('🔗 Distributing Applications...');
    const placedStudents = new Set<string>();

    for (let i = 0; i < studentsArr.length; i++) {
        const student = studentsArr[i];
        const numApps = 3 + (i % 3); // 3, 4, or 5 apps
        const studentDrives = [...drives].sort(() => 0.5 - Math.random()).slice(0, numApps);

        for (const drive of studentDrives) {
            const role = drive.roles[0];
            const rand = Math.random();
            let status: ApplicationStatus = 'APPLIED';
            if (rand < 0.12) status = 'SELECTED';
            else if (rand < 0.4) status = 'REJECTED';

            await prisma.application.create({
                data: {
                    studentId: student.id,
                    driveId: drive.id,
                    roleId: role.id,
                    status,
                    appliedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000)
                }
            });

            if (status === 'SELECTED' && !placedStudents.has(student.id)) {
                const company = companies.find(c => c.id === drive.companyId);
                await prisma.student.update({
                    where: { id: student.id },
                    data: {
                        isPlaced: true,
                        placedCompany: company?.companyName || 'Unknown Corp',
                        placedPackage: role.package
                    }
                });
                placedStudents.add(student.id);

                // Create Offer Letter (limit to some)
                if (placedStudents.size <= 250) {
                    await prisma.offerLetter.create({
                        data: {
                            applicationId: (await prisma.application.findFirst({
                                where: { studentId: student.id, driveId: drive.id, status: 'SELECTED' },
                                select: { id: true }
                            }))!.id,
                            companyId: drive.companyId,
                            studentId: student.id,
                            roleTitle: role.title,
                            packageLPA: role.package,
                            status: Math.random() < 0.8 ? 'ACCEPTED' : 'PENDING',
                            acceptedAt: new Date()
                        }
                    });
                }
            }
        }
        if (i % 100 === 0) console.log(`✅ Progress: Distributed apps for ${i} students...`);
    }

    // 9. CREATE 500 MOCK SESSIONS (Interviews)
    console.log('🎤 Creating 500 Interview Slots...');
    const topics = ['DSA Selection', 'System Design Round', 'HR Interview', 'Managerial Round', 'Technical Screening'];
    for (let i = 0; i < 500; i++) {
        await prisma.mockSession.create({
            data: {
                collegeId: college.id,
                mentor: getRandomName(),
                topic: topics[i % topics.length],
                date: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0],
                time: `${10 + (i % 8)}:00 AM`,
                status: i % 3 === 0 ? 'AVAILABLE' : 'BOOKED'
            }
        });
    }

    // 10. COMMUNICATIONS
    console.log('📢 Creating Broadcasts and Messages...');
    await prisma.collegeBroadcast.create({
        data: {
            collegeId: college.id,
            title: 'Welcome to Drive Season 2024!',
            content: 'Please ensure your coding profiles are updated for better visibility to companies.',
            priority: 'HIGH',
            targetYears: [4],
            sentCount: 1000
        }
    });

    for (let i = 0; i < 10; i++) {
        const comp = companies[i % companies.length];
        await prisma.broadcast.create({
            data: {
                companyId: comp.id,
                driveId: drives.find(d => d.companyId === comp.id)?.id,
                title: 'Update on Recruitment Process',
                content: 'The next round of interviews will be conducted online next week.',
                targetStatus: 'APPLIED'
            }
        });
    }

    // 11. RESOURCES
    console.log('📚 Adding Prep Resources (Videos, Tests, Materials)...');
    const resCategories = ['DSA', 'System Design', 'Behavioral', 'Resume Building', 'Competitive Programming', 'Core Subjects'];
    const types = ['VIDEO', 'TEST', 'MATERIAL'];

    // Use the existing alumniArr for linking

    for (let i = 0; i < 40; i++) {
        const type = i < 15 ? 'VIDEO' : (i < 30 ? 'TEST' : 'MATERIAL');
        const isAlumni = i % 4 === 0;

        await prisma.prepResource.create({
            data: {
                collegeId: college.id,
                title: `${resCategories[i % resCategories.length]} Mastery Guide ${i + 1}`,
                category: resCategories[i % resCategories.length],
                type: type,
                description: `Comprehensive ${type.toLowerCase()} guide for ${resCategories[i % resCategories.length]}. Highly recommended for placements.`,
                status: 'APPROVED',
                url: type === 'VIDEO' ? 'https://www.youtube.com/watch?v=0IAPZzGSbME' : 'https://google.com',
                instructor: type === 'VIDEO' ? 'Expert Mentor' : undefined,
                duration: type === 'VIDEO' ? '45 min' : (type === 'TEST' ? '60 min' : undefined),
                questions: type === 'TEST' ? 30 : undefined,
                difficulty: type === 'TEST' ? (i % 2 === 0 ? 'Medium' : 'Hard') : undefined,
                alumniId: isAlumni ? alumniArr[i % alumniArr.length].id : null
            }
        });
    }

    // 12. SOCIAL (All Chat)
    console.log('💬 Setting up Group Chat...');
    const groupChat = await prisma.groupChat.create({
        data: {
            collegeId: college.id,
            name: 'DBIT Placements Help',
            type: 'ALL_CHAT'
        }
    });

    const studentUsers = await prisma.user.findMany({ where: { role: 'STUDENT' }, take: 20 });
    const alumniUsers = await prisma.user.findMany({ where: { role: 'ALUMNI' }, take: 10 });
    const msgContents = ['Hi everyone!', 'When is the Google drive?', 'Updated my resume today!', 'Thanks for the referral!', 'Best of luck for the interviews!'];
    for (let i = 0; i < 50; i++) {
        const sender = i % 2 === 0 ? studentUsers[i % 20] : alumniUsers[i % 10];
        await prisma.groupMessage.create({
            data: {
                groupChatId: groupChat.id,
                senderId: sender.id,
                content: msgContents[i % msgContents.length]
            }
        });
    }

    // 13. NOTIFICATIONS for demo users
    console.log('🔔 Sending initial notifications...');
    const demoStudent = await prisma.user.findUnique({ where: { email: 'student1_1@test.edu' } });
    if (demoStudent) {
        await prisma.notification.create({
            data: {
                userId: demoStudent.id,
                title: 'New Drive Invitation',
                message: 'Google India has invited you to apply.',
                type: 'SUCCESS'
            }
        });
    }

    console.log('✨ MEGA SEED COMPLETE! DB is now fully populated. ✨');
}

main().catch(console.error).finally(async () => {
    await prisma.$disconnect();
    await pool.end();
});
