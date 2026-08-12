import { Request, Response } from 'express';
import prisma from '../config/database';
import bcrypt from 'bcryptjs';
import { hybridCache } from '../utils/cache';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

export async function getCollegeFromUser(userId: string) {
    const cacheKey = `college:user:${userId}`;
    let college = await hybridCache.get<any>(cacheKey);
    if (college) return college;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { college: true }
    });
    if (!user?.college) return null;

    await hybridCache.set(cacheKey, user.college, 300); // Cache 5 min
    return user.college;
}

export const importStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { csvData } = req.body;

        if (!Array.isArray(csvData) || csvData.length === 0) {
            res.status(400).json({ success: false, message: 'Invalid or empty data provided' });
            return;
        }

        const results = {
            success: 0,
            failed: 0,
            errors: [] as string[]
        };

        // For each student in CSV
        for (const data of csvData) {
            try {
                const { name, email, rollNumber, department, year, cgpa, phone } = data;

                if (!email) {
                    results.failed++;
                    results.errors.push(`Missing email for roll ${rollNumber || 'unknown'}`);
                    continue;
                }

                // Check if user exists
                const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
                if (existing) {
                    results.failed++;
                    results.errors.push(`User with email ${email} already exists`);
                    continue;
                }

                // Default password is rollNumber or a standard welcome password
                const pass = rollNumber ? String(rollNumber) : 'Welcome@123';
                const hashedPassword = await bcrypt.hash(pass, 12);

                await prisma.$transaction(async (tx) => {
                    const user = await tx.user.create({
                        data: {
                            email: email.toLowerCase().trim(),
                            password: hashedPassword,
                            name: name || 'Student',
                            phone: phone ? String(phone) : null,
                            role: 'STUDENT',
                            isVerified: true
                        }
                    });

                    await tx.student.create({
                        data: {
                            userId: user.id,
                            collegeId: college.id,
                            rollNumber: String(rollNumber || ''),
                            department: String(department || 'General'),
                            year: parseInt(year) || 4,
                            cgpa: parseFloat(cgpa) || 0,
                        }
                    });
                });

                results.success++;
            } catch (err: any) {
                results.failed++;
                results.errors.push(`Failed to import ${data.email || 'unknown'}: ${err.message}`);
            }
        }

        res.json({
            success: true,
            message: `Import completed: ${results.success} success, ${results.failed} failed`,
            data: results
        });

    } catch (error) {
        console.error('Import students error:', error);
        res.status(500).json({ success: false, message: 'Failed to import students' });
    }
};

export const getCollegeStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        // Pagination
        const pagination = getPaginationParams(req, 25, 100);

        // Build where clause with DB-level filtering
        const where: any = { collegeId: college.id };

        const { search, department, placed } = req.query;

        if (department && department !== 'all') {
            where.department = department;
        }

        if (placed === 'true') {
            where.isPlaced = true;
        } else if (placed === 'false') {
            where.isPlaced = false;
        }

        // DB-level search instead of loading all then filtering in JS
        if (search) {
            where.OR = [
                { user: { name: { contains: search as string, mode: 'insensitive' } } },
                { user: { email: { contains: search as string, mode: 'insensitive' } } },
                { rollNumber: { contains: search as string, mode: 'insensitive' } },
            ];
        }

        // Run count and data query in parallel
        const [total, students] = await Promise.all([
            prisma.student.count({ where }),
            prisma.student.findMany({
                where,
                select: {
                    id: true,
                    rollNumber: true,
                    department: true,
                    year: true,
                    cgpa: true,
                    tenthPercent: true,
                    twelfthPercent: true,
                    skills: true,
                    isPlaced: true,
                    placedCompany: true,
                    placedPackage: true,
                    resumeUrl: true,
                    user: {
                        select: { name: true, email: true, phone: true, avatar: true }
                    },
                    _count: {
                        select: { applications: { where: { status: 'SELECTED' } } }
                    }
                },
                orderBy: { user: { name: 'asc' } },
                take: pagination.limit,
                skip: pagination.skip,
            }),
        ]);

        const transformed = students.map(student => ({
            id: student.id,
            name: student.user.name,
            email: student.user.email,
            phone: student.user.phone,
            avatar: student.user.avatar,
            rollNumber: student.rollNumber,
            department: student.department || 'N/A',
            year: student.year,
            cgpa: student.cgpa || 0,
            tenthPercent: student.tenthPercent,
            twelfthPercent: student.twelfthPercent,
            skills: student.skills || [],
            isPlaced: student.isPlaced,
            placedCompany: student.placedCompany,
            placedPackage: student.placedPackage,
            offers: student._count.applications,
            resumeUrl: student.resumeUrl
        }));

        const response = buildPaginatedResponse(transformed, total, pagination);
        res.json({ success: true, ...response });
    } catch (error) {
        console.error('Get college students error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
};

export const addSingleStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { name, email, rollNumber, department, year, cgpa, phone } = req.body;

        if (!email || !name) {
            res.status(400).json({ success: false, message: 'Name and Email are required' });
            return;
        }

        const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
        if (existing) {
            res.status(400).json({ success: false, message: 'User with this email already exists' });
            return;
        }

        const pass = rollNumber ? String(rollNumber) : 'Welcome@123';
        const hashedPassword = await bcrypt.hash(pass, 12);

        const newStudent = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: email.toLowerCase().trim(),
                    password: hashedPassword,
                    name: name,
                    phone: phone ? String(phone) : null,
                    role: 'STUDENT',
                    isVerified: true
                }
            });

            return await tx.student.create({
                data: {
                    userId: user.id,
                    collegeId: college.id,
                    rollNumber: String(rollNumber || ''),
                    department: String(department || 'General'),
                    year: parseInt(year) || 4,
                    cgpa: parseFloat(cgpa) || 0,
                },
                include: {
                    user: { select: { name: true, email: true, phone: true, avatar: true } }
                }
            });
        });

        res.status(201).json({ success: true, message: 'Student created successfully', data: newStudent });
    } catch (error) {
        console.error('Add single student error:', error);
        res.status(500).json({ success: false, message: 'Failed to add student' });
    }
};

export const approveStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const studentId = req.params.id as string; // Student's USER ID
        
        const college = await prisma.college.findUnique({
            where: { userId: userId },
            select: { id: true }
        });
        
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        // Verify student belongs to this college
        const student = await prisma.student.findUnique({
            where: { userId: studentId },
            include: { user: true }
        });

        if (!student || student.collegeId !== college.id) {
            res.status(404).json({ success: false, message: 'Student not found in your college' });
            return;
        }

        // Update student verification
        await prisma.user.update({
            where: { id: studentId },
            data: { isVerified: true }
        });

        // Update the related notification to marked as read
        await (prisma.notification as any).updateMany({
            where: {
                userId: userId,
                isRead: false,
                metadata: {
                    path: ['studentId'],
                    equals: studentId
                }
            },
            data: { isRead: true }
        });

        res.json({ success: true, message: 'Student approved successfully' });
    } catch (error) {
        console.error('Approve student error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve student' });
    }
};

export const rejectStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const studentId = req.params.id as string; // Student's USER ID
        
        const college = await prisma.college.findUnique({
            where: { userId: userId },
            select: { id: true }
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: studentId }
        });

        if (!student || student.collegeId !== college.id) {
            res.status(404).json({ success: false, message: 'Student not found in your college' });
            return;
        }

        // Delete the user (this will cascade to student profile)
        await prisma.user.delete({
            where: { id: studentId }
        });

        // Clean up notifications
        await (prisma.notification as any).deleteMany({
            where: {
                userId: userId,
                metadata: {
                    path: ['studentId'],
                    equals: studentId
                }
            }
        });

        res.json({ success: true, message: 'Student request rejected and removed' });
    } catch (error) {
        console.error('Reject student error:', error);
        res.status(500).json({ success: false, message: 'Failed to reject student' });
    }
};

