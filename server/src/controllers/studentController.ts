import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';
import { hybridCache } from '../utils/cache';

// Get students list (College only) — Paginated + DB search
export const getCollegeStudents = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        const pagination = getPaginationParams(req, 25, 100);
        const { department, placed, search } = req.query;
        const where: any = { collegeId: college.id };

        if (department && department !== 'all') {
            where.department = department;
        }

        if (placed === 'true') {
            where.isPlaced = true;
        } else if (placed === 'false') {
            where.isPlaced = false;
        }

        // DB-level search instead of loading all and filtering in JS
        if (search) {
            where.OR = [
                { user: { name: { contains: search as string, mode: 'insensitive' } } },
                { user: { email: { contains: search as string, mode: 'insensitive' } } },
                { rollNumber: { contains: search as string, mode: 'insensitive' } },
            ];
        }

        const [total, students] = await Promise.all([
            prisma.student.count({ where }),
            prisma.student.findMany({
                where,
                select: {
                    id: true,
                    userId: true,
                    rollNumber: true,
                    department: true,
                    year: true,
                    cgpa: true,
                    backlogs: true,
                    skills: true,
                    isPlaced: true,
                    placedCompany: true,
                    placedPackage: true,
                    user: {
                        select: { name: true, email: true, phone: true, avatar: true },
                    },
                    _count: {
                        select: { applications: true },
                    },
                },
                orderBy: { cgpa: 'desc' },
                take: pagination.limit,
                skip: pagination.skip,
            }),
        ]);

        const transformedStudents = students.map(s => ({
            id: s.id,
            userId: s.userId,
            name: s.user.name,
            email: s.user.email,
            phone: s.user.phone,
            avatar: s.user.avatar,
            rollNumber: s.rollNumber,
            department: s.department,
            year: s.year,
            cgpa: s.cgpa,
            backlogs: s.backlogs,
            skills: s.skills,
            isPlaced: s.isPlaced,
            placedCompany: s.placedCompany,
            placedPackage: s.placedPackage,
            applicationsCount: s._count.applications,
        }));

        const response = buildPaginatedResponse(transformedStudents, total, pagination);
        res.json({ success: true, ...response });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
};

// Get placement statistics (College only) — Cached + Optimized
export const getPlacementStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        // Check cache
        const cacheKey = `placementStats:${college.id}`;
        const cached = await hybridCache.get<any>(cacheKey);
        if (cached) {
            res.json({ success: true, data: cached });
            return;
        }

        // Parallel queries
        const [totalStudents, placedStudents, studentsByDept, placedByDept, selectedApps] = await Promise.all([
            prisma.student.count({ where: { collegeId: college.id } }),
            prisma.student.count({ where: { collegeId: college.id, isPlaced: true } }),
            prisma.student.groupBy({
                by: ['department'],
                where: { collegeId: college.id },
                _count: { id: true },
            }),
            prisma.student.groupBy({
                by: ['department'],
                where: { collegeId: college.id, isPlaced: true },
                _count: { id: true },
            }),
            prisma.application.findMany({
                where: { student: { collegeId: college.id }, status: 'SELECTED' },
                select: { drive: { select: { companyId: true } }, student: { select: { placedPackage: true } } },
            }),
        ]);

        const packages = selectedApps
            .map(a => a.student.placedPackage)
            .filter((p): p is number => p !== null && p !== undefined);

        const averagePackage = packages.length > 0
            ? packages.reduce((a, b) => a + b, 0) / packages.length
            : 0;
        const highestPackage = packages.length > 0 ? Math.max(...packages) : 0;

        const placedDeptMap = new Map(placedByDept.map(d => [d.department, d._count.id]));
        const departmentWise = studentsByDept.map(dept => ({
            department: dept.department,
            totalStudents: dept._count.id,
            placedStudents: placedDeptMap.get(dept.department) || 0,
            averagePackage: 0, // Simplified — detailed in dashboard
        }));

        const uniqueCompanies = new Set(selectedApps.map(a => a.drive.companyId));

        const result = {
            totalStudents,
            placedStudents,
            placementPercentage: totalStudents > 0
                ? Math.round((placedStudents / totalStudents) * 100 * 10) / 10
                : 0,
            averagePackage: Math.round(averagePackage * 10) / 10,
            highestPackage,
            totalOffers: selectedApps.length,
            totalCompanies: uniqueCompanies.size,
            departmentWise,
        };

        await hybridCache.set(cacheKey, result, 120); // Cache 2 min
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
    }
};

// Update student profile (Student only)
export const updateStudentProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const {
            name,
            avatar,
            phone,
            department,
            year,
            cgpa,
            skills,
            about,
            tenthPercent,
            twelfthPercent,
            resumeUrl,
            linkedinUrl,
            githubUrl,
            portfolioUrl,
            address,
            city,
            state,
            pincode,
        } = req.body;
        // Update User info if fields are provided
        if (phone !== undefined || name !== undefined || avatar !== undefined) {
            await prisma.user.update({
                where: { id: req.user.id },
                data: {
                    phone: phone || undefined,
                    name: name || undefined,
                    avatar: avatar || undefined
                }
            });
        }
        const updatedStudent = await prisma.student.update({
            where: { id: student.id },
            data: {
                department: department || undefined,
                year: year ? parseInt(year.toString()) : undefined,
                cgpa: cgpa ? parseFloat(cgpa.toString()) : undefined,
                about: about || undefined,
                skills: skills || undefined,
                tenthPercent: tenthPercent ? parseFloat(tenthPercent.toString()) : undefined,
                twelfthPercent: twelfthPercent ? parseFloat(twelfthPercent.toString()) : undefined,
                resumeUrl: resumeUrl || undefined,
                linkedinUrl: linkedinUrl || undefined,
                githubUrl: githubUrl || undefined,
                portfolioUrl: portfolioUrl || undefined,
                address: address || undefined,
                city: city || undefined,
                state: state || undefined,
                pincode: pincode || undefined,
            },
            include: {
                user: {
                    select: { name: true, email: true, phone: true, avatar: true },
                },
                college: {
                    select: { collegeName: true },
                },
            },
        });

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedStudent,
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
};

// Get student profile
export const getStudentProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: {
                user: {
                    select: { name: true, email: true, phone: true, avatar: true },
                },
                college: {
                    select: { collegeName: true, city: true },
                },
                _count: {
                    select: { applications: true },
                },
            },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        res.json({
            success: true,
            data: {
                ...student,
                applicationsCount: student._count.applications,
            },
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
};
