import 'dotenv/config';
import prisma from './src/config/database';
import bcrypt from 'bcryptjs';

const firstNames = ["Aarav", "Rohan", "Sneha", "Priya", "Vikram", "Neha", "Aditya", "Karan", "Anjali", "Pooja", "Rahul", "Aryan", "Isha", "Riya", "Kavya", "Siddharth", "Nisha", "Tanya", "Meghna", "Rishabh"];
const lastNames = ["Sharma", "Verma", "Singh", "Gupta", "Patel", "Reddy", "Rao", "Nair", "Iyer", "Jain", "Deshmukh", "Chauhan", "Bhatia", "Malhotra", "Kapoor"];
const depts = ["CMPN", "IT", "EXTC", "ELEC", "MECH", "AIML"];
const companiesList = ["TCS", "Infosys", "Wipro", "Cognizant", "Accenture", "IBM", "Tech Mahindra", "Capgemini", "HCL", "L&T Infotech", "Amazon", "Microsoft", "Google", "Facebook", "Apple", "Netflix", "Adobe", "Oracle", "SAP", "Cisco", "Deloitte", "Goldman Sachs", "Morgan Stanley", "JP Morgan", "Barclays"];
const skillsList = ["React", "Node.js", "Python", "Java", "C++", "SQL", "MongoDB", "AWS", "Docker", "Machine Learning", "Data Analysis", "Communication", "Leadership", "Git", "TypeScript"];

function rand(arr: any[]) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
    console.log("Cleaning old seed data...");
    // Clear demo users to be safe if they exist
    await prisma.attendance.deleteMany({});
    await prisma.application.deleteMany({});
    await prisma.jobRole.deleteMany({});
    await prisma.collegeDrive.deleteMany({});
    await prisma.jobDrive.deleteMany({});
    await prisma.student.deleteMany({});
    await prisma.company.deleteMany({});
    await prisma.college.deleteMany({});
    await prisma.user.deleteMany({
        where: { email: { contains: 'demo', mode: 'insensitive' } }
    });
    await prisma.user.deleteMany({
        where: { email: { contains: 'test.com', mode: 'insensitive' } }
    });
    await prisma.user.deleteMany({
        where: { email: { contains: 'test.edu', mode: 'insensitive' } }
    });

    console.log("Seeding Database...");
    const password = await bcrypt.hash('Password@123', 10);

    // 1. College 1
    const college1User = await prisma.user.create({
        data: {
            email: 'tpo.demo1@college.edu',
            password,
            name: 'Demo College 1 TPO',
            role: 'COLLEGE',
            isVerified: true,
        }
    });
    await prisma.college.create({
        data: {
            userId: college1User.id,
            collegeName: 'Tech Institute of Excellence',
            tpoName: 'Mr. Sharma',
            totalStudents: 100
        }
    });
    const c1 = await prisma.college.findUnique({ where: { userId: college1User.id } });

    console.log("Created College 1: tpo.demo1@college.edu / Password@123");

    // 2. College 2
    const college2User = await prisma.user.create({
        data: {
            email: 'tpo.demo2@college.edu',
            password,
            name: 'Demo College 2 TPO',
            role: 'COLLEGE',
            isVerified: true,
        }
    });
    await prisma.college.create({
        data: {
            userId: college2User.id,
            collegeName: 'Global Engineering College',
            tpoName: 'Mrs. Verma',
            totalStudents: 120
        }
    });
    const c2 = await prisma.college.findUnique({ where: { userId: college2User.id } });

    console.log("Created College 2: tpo.demo2@college.edu / Password@123");

    // Create 45 Companies
    const companyObjects = [];
    for (let i = 1; i <= 45; i++) {
        const cName = i <= companiesList.length ? `${companiesList[i - 1]} ${i > 25 ? 'Global' : 'India'}` : `Company ${i} Ltd`;
        const cUser = await prisma.user.create({
            data: {
                email: `hr.company${i}@test.com`,
                password,
                name: `HR ${cName}`,
                role: 'COMPANY',
                isVerified: true,
            }
        });
        const cProfile = await prisma.company.create({
            data: {
                userId: cUser.id,
                companyName: cName,
                industry: 'IT Services',
            }
        });
        companyObjects.push({ user: cUser, profile: cProfile });
    }
    console.log("Created 45 Companies.");

    // Function to generate students
    async function generateStudents(collegeId: string, count: number, prefix: string) {
        const studentProfiles = [];
        for (let i = 1; i <= count; i++) {
            const fname = rand(firstNames);
            const lname = rand(lastNames);
            const user = await prisma.user.create({
                data: {
                    email: `student${prefix}${i}@test.edu`,
                    password,
                    name: `${fname} ${lname}`,
                    role: 'STUDENT',
                    isVerified: true,
                }
            });
            const numSkills = randInt(2, 5);
            const studentSkills = [...skillsList].sort(() => 0.5 - Math.random()).slice(0, numSkills);

            const profile = await prisma.student.create({
                data: {
                    userId: user.id,
                    collegeId,
                    rollNumber: `ROLL${prefix}${1000 + i}`,
                    department: rand(depts),
                    year: randInt(3, 4),
                    cgpa: randInt(60, 99) / 10,
                    skills: studentSkills,
                    leetcodeUsername: Math.random() > 0.3 ? `user_${i}` : null,
                    githubUsername: Math.random() > 0.4 ? `github_${i}` : null,
                    codeforcesUsername: Math.random() > 0.5 ? `cf_${i}` : null,
                    codechefUsername: Math.random() > 0.5 ? `chef_${i}` : null,
                    hackerrankUsername: Math.random() > 0.3 ? `hr_${i}` : null,
                    leetcodeSolved: randInt(0, 400),
                    githubRepos: randInt(0, 30),
                    codeforcesRating: randInt(800, 2200),
                    codeforcesContests: randInt(0, 50),
                    codechefStars: randInt(1, 5),
                    hackerrankBadges: randInt(0, 20),
                    hackerrankCertificates: randInt(0, 6),
                    readinessScore: 0 // Calculated below
                }
            });

            // Calculate realistic score
            let score = 0;
            if (profile.leetcodeUsername) score += Math.min((profile.leetcodeSolved / 150) * 35, 35);
            if (profile.githubUsername) score += Math.min((profile.githubRepos / 15) * 25, 25);

            if (profile.codeforcesUsername) {
                let cfBase = 0;
                if (profile.codeforcesRating >= 2100) cfBase = 20;
                else if (profile.codeforcesRating >= 1900) cfBase = 16;
                else if (profile.codeforcesRating >= 1600) cfBase = 12;
                else if (profile.codeforcesRating >= 1400) cfBase = 8;
                else if (profile.codeforcesRating >= 1200) cfBase = 5;
                else if (profile.codeforcesRating > 0) cfBase = 2;
                score += Math.min(cfBase + Math.min(profile.codeforcesContests * 0.5, 5), 20);
            }

            if (profile.codechefUsername) {
                if (profile.codechefStars >= 5) score += 10;
                else if (profile.codechefStars === 4) score += 8;
                else if (profile.codechefStars === 3) score += 6;
                else if (profile.codechefStars === 2) score += 4;
                else if (profile.codechefStars === 1) score += 2;
            }

            if (profile.hackerrankUsername) {
                score += Math.min(profile.hackerrankBadges, 5);
                score += Math.min(profile.hackerrankCertificates * 2.5, 5);
            }

            score = Math.min(Math.round(score), 100);

            const updatedProfile = await prisma.student.update({
                where: { id: profile.id },
                data: { readinessScore: score }
            });

            studentProfiles.push(updatedProfile);
        }
        return studentProfiles;
    }

    const studentsC1 = await generateStudents(c1!.id, 100, '1_');
    console.log("Created 100 students for College 1");

    const studentsC2 = await generateStudents(c2!.id, 120, '2_');
    console.log("Created 120 students for College 2");

    const companiesC1 = companyObjects.slice(0, 20);
    const companiesC2 = companyObjects.slice(20, 45);

    async function createDrivesAndApplications(collegeId: string, students: any[], companyData: any[]) {
        for (const data of companyData) {
            const drDate = new Date();
            drDate.setDate(drDate.getDate() + randInt(-30, 30));

            const drive = await prisma.jobDrive.create({
                data: {
                    companyId: data.profile.id,
                    title: `${data.profile.companyName} Recruitment ${drDate.getFullYear()}`,
                    driveDate: drDate,
                    lastDateToApply: new Date(drDate.getTime() - 5 * 24 * 3600 * 1000),
                    status: drDate > new Date() ? 'UPCOMING' : 'COMPLETED',
                }
            });

            const role = await prisma.jobRole.create({
                data: {
                    driveId: drive.id,
                    title: 'Software Developer',
                    package: randInt(4, 25),
                }
            });

            await prisma.collegeDrive.create({
                data: {
                    collegeId: collegeId,
                    driveId: drive.id,
                    isApproved: true
                }
            });

            const numApplicants = randInt(10, 30);
            const shuffled = students.sort(() => 0.5 - Math.random());
            const selectedStudents = shuffled.slice(0, numApplicants);

            for (const profile of selectedStudents) {
                const statuses = ['APPLIED', 'SHORTLISTED', 'REJECTED', 'SELECTED'];
                let appStatus = statuses[0];
                if (drive.status === 'COMPLETED') {
                    appStatus = rand(statuses);
                } else {
                    appStatus = Math.random() > 0.5 ? 'SHORTLISTED' : 'APPLIED';
                }

                await prisma.application.create({
                    data: {
                        studentId: profile.id,
                        driveId: drive.id,
                        roleId: role.id,
                        status: appStatus as any,
                        appliedAt: new Date(drDate.getTime() - randInt(6, 15) * 24 * 3600 * 1000)
                    }
                });

                if (appStatus === 'SELECTED') {
                    await prisma.student.update({
                        where: { id: profile.id },
                        data: {
                            isPlaced: true,
                            placedCompany: data.profile.companyName,
                            placedPackage: role.package
                        }
                    });
                }

                if (drive.status === 'COMPLETED') {
                    const isPresent = Math.random() > 0.1;
                    if (isPresent) {
                        await prisma.attendance.create({
                            data: {
                                studentId: profile.id,
                                collegeId: collegeId,
                                driveId: drive.id,
                                status: 'PRESENT',
                                type: 'PPT',
                                checkInTime: new Date(drDate.getTime() + randInt(0, 30) * 60 * 1000)
                            }
                        });
                    }
                }
            }
        }
    }

    await createDrivesAndApplications(c1!.id, studentsC1, companiesC1);
    console.log("Created 20 drives, applications, and attendances for College 1");

    await createDrivesAndApplications(c2!.id, studentsC2, companiesC2);
    console.log("Created 25 drives, applications, and attendances for College 2");

    console.log("DB Seed Completed Successfully.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
