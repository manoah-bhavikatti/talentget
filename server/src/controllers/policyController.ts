import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';

// Get college placement policy
export const getPolicy = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College not found' });
            return;
        }

        let policy = await prisma.placementPolicy.findUnique({
            where: { collegeId: college.id },
        });

        // If no policy exists, create default one
        if (!policy) {
            policy = await prisma.placementPolicy.create({
                data: {
                    collegeId: college.id,
                },
            });
        }

        res.json({
            success: true,
            data: policy,
        });
    } catch (error) {
        console.error('Get policy error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch policy' });
    }
};

// Update placement policy
export const updatePolicy = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ success: false, errors: errors.array() });
            return;
        }

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College not found' });
            return;
        }

        const policy = await prisma.placementPolicy.upsert({
            where: { collegeId: college.id },
            update: req.body,
            create: {
                collegeId: college.id,
                ...req.body,
            },
        });

        res.json({
            success: true,
            message: 'Placement policy updated successfully',
            data: policy,
        });
    } catch (error) {
        console.error('Update policy error:', error);
        res.status(500).json({ success: false, message: 'Failed to update policy' });
    }
};

// Get policy for students (published version)
export const getPublishedPolicy = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: { college: true },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student not found' });
            return;
        }

        const policy = await prisma.placementPolicy.findUnique({
            where: { collegeId: student.collegeId },
            select: {
                // Only public fields
                autoOptOutOnPlacement: true,
                allowHigherPackageApply: true,
                higherPackageMinDiff: true,
                dreamPackageThreshold: true,
                superDreamThreshold: true,
                allowDreamAfterNormal: true,
                allowSuperDreamAfterDream: true,
                minCGPA: true,
                minTenthPercent: true,
                minTwelfthPercent: true,
                maxBacklogs: true,
                maxActiveApplications: true,
                maxOffersHoldable: true,
                offerResponseDeadlineDays: true,
                allowedDepartments: true,
                allowedYears: true,
                policyDocument: true,
                customRules: true,
                isPublished: true,
            },
        });

        if (!policy || !policy.isPublished) {
            res.json({
                success: true,
                data: null,
                message: 'No published policy available',
            });
            return;
        }

        res.json({
            success: true,
            data: policy,
        });
    } catch (error) {
        console.error('Get published policy error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch policy' });
    }
};

// ============== STUDENT OVERRIDES ==============

// Get all overrides for college
export const getOverrides = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College not found' });
            return;
        }

        const { active } = req.query;
        const where: any = { collegeId: college.id };

        if (active === 'true') {
            where.isActive = true;
            where.OR = [
                { validUntil: null },
                { validUntil: { gte: new Date() } },
            ];
        }

        const overrides = await prisma.studentPolicyOverride.findMany({
            where,
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json({
            success: true,
            data: overrides,
        });
    } catch (error) {
        console.error('Get overrides error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch overrides' });
    }
};

// Create student override
export const createOverride = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ success: false, errors: errors.array() });
            return;
        }

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College not found' });
            return;
        }

        const {
            studentId,
            overrideType,
            reason,
            allowApplyAfterPlacement,
            customMinCGPA,
            customMaxBacklogs,
            allowSpecificDrive,
            blockFromDrives,
            validUntil,
        } = req.body;

        // Verify student belongs to this college
        const student = await prisma.student.findUnique({
            where: { id: studentId },
        });

        if (!student || student.collegeId !== college.id) {
            res.status(400).json({ success: false, message: 'Student not found in this college' });
            return;
        }

        const override = await prisma.studentPolicyOverride.create({
            data: {
                studentId,
                collegeId: college.id,
                overrideType,
                reason,
                allowApplyAfterPlacement,
                customMinCGPA,
                customMaxBacklogs,
                allowSpecificDrive,
                blockFromDrives: blockFromDrives || false,
                validUntil: validUntil ? new Date(validUntil) : null,
                createdBy: req.user.id,
            },
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true } },
                    },
                },
            },
        });

        // Notify student about the override
        await prisma.notification.create({
            data: {
                userId: student.userId,
                title: 'Policy Update',
                message: `Your placement policy has been updated: ${reason}`,
                type: 'INFO',
                link: '/student/profile',
            },
        });

        res.status(201).json({
            success: true,
            message: 'Override created successfully',
            data: override,
        });
    } catch (error) {
        console.error('Create override error:', error);
        res.status(500).json({ success: false, message: 'Failed to create override' });
    }
};

// Delete/Deactivate override
export const deleteOverride = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await prisma.college.findUnique({
            where: { userId: req.user.id },
        });

        const override = await prisma.studentPolicyOverride.findUnique({
            where: { id },
        });

        if (!override || override.collegeId !== college?.id) {
            res.status(404).json({ success: false, message: 'Override not found' });
            return;
        }

        // Soft delete - set isActive to false
        await prisma.studentPolicyOverride.update({
            where: { id },
            data: { isActive: false },
        });

        res.json({
            success: true,
            message: 'Override deactivated successfully',
        });
    } catch (error) {
        console.error('Delete override error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete override' });
    }
};

// ============== ELIGIBILITY CHECK ==============

// Check if student is eligible to apply for a drive
export const checkEligibility = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const driveId = req.params.driveId as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: {
                policyOverrides: {
                    where: {
                        isActive: true,
                        OR: [
                            { validUntil: null },
                            { validUntil: { gte: new Date() } },
                        ],
                    },
                },
            },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student not found' });
            return;
        }

        const policy = await prisma.placementPolicy.findUnique({
            where: { collegeId: student.collegeId },
        });

        const drive = await prisma.jobDrive.findUnique({
            where: { id: driveId },
            include: { roles: true },
        });

        if (!drive) {
            res.status(404).json({ success: false, message: 'Drive not found' });
            return;
        }

        const eligibilityResult = {
            isEligible: true,
            reasons: [] as string[],
            warnings: [] as string[],
            overrideApplied: false,
        };

        // Check for blocking override
        const blockOverride = student.policyOverrides.find(o => o.blockFromDrives);
        if (blockOverride) {
            eligibilityResult.isEligible = false;
            eligibilityResult.reasons.push(`Blocked from drives: ${blockOverride.reason}`);
            res.json({ success: true, data: eligibilityResult });
            return;
        }

        // Check for allow specific drive override
        const allowOverride = student.policyOverrides.find(o => o.allowSpecificDrive === driveId);
        if (allowOverride) {
            eligibilityResult.overrideApplied = true;
            eligibilityResult.warnings.push('Special permission granted by TPO');
        }

        if (policy && !eligibilityResult.overrideApplied) {
            // Check CGPA
            const customCGPA = student.policyOverrides.find(o => o.customMinCGPA !== null);
            const minCGPA = customCGPA?.customMinCGPA || policy.minCGPA;

            if (student.cgpa < minCGPA) {
                eligibilityResult.isEligible = false;
                eligibilityResult.reasons.push(`Minimum CGPA required: ${minCGPA}. Your CGPA: ${student.cgpa}`);
            }

            // Check backlogs
            const customBacklogs = student.policyOverrides.find(o => o.customMaxBacklogs !== null);
            const maxBacklogs = customBacklogs?.customMaxBacklogs ?? policy.maxBacklogs;

            if (student.backlogs > maxBacklogs) {
                eligibilityResult.isEligible = false;
                eligibilityResult.reasons.push(`Maximum backlogs allowed: ${maxBacklogs}. Your backlogs: ${student.backlogs}`);
            }

            // Check 10th/12th percentages
            if (student.tenthPercent && student.tenthPercent < policy.minTenthPercent) {
                eligibilityResult.isEligible = false;
                eligibilityResult.reasons.push(`Minimum 10th percentage required: ${policy.minTenthPercent}%`);
            }

            if (student.twelfthPercent && student.twelfthPercent < policy.minTwelfthPercent) {
                eligibilityResult.isEligible = false;
                eligibilityResult.reasons.push(`Minimum 12th percentage required: ${policy.minTwelfthPercent}%`);
            }

            // Check placement status
            if (student.isPlaced && policy.autoOptOutOnPlacement) {
                const allowAfterPlacement = student.policyOverrides.find(o => o.allowApplyAfterPlacement);

                if (!allowAfterPlacement) {
                    const maxPackage = Math.max(...drive.roles.map(r => r.package));

                    if (policy.allowHigherPackageApply && student.placedPackage) {
                        const minRequired = student.placedPackage + policy.higherPackageMinDiff;
                        if (maxPackage < minRequired) {
                            eligibilityResult.isEligible = false;
                            eligibilityResult.reasons.push(
                                `Already placed. Can only apply for packages >= ₹${minRequired} LPA`
                            );
                        } else {
                            eligibilityResult.warnings.push('Applying for higher package after placement');
                        }
                    } else {
                        eligibilityResult.isEligible = false;
                        eligibilityResult.reasons.push('Already placed. Auto opt-out is enabled.');
                    }
                } else {
                    eligibilityResult.overrideApplied = true;
                    eligibilityResult.warnings.push('Special permission to apply after placement');
                }
            }

            // Check department restrictions
            if (policy.allowedDepartments.length > 0) {
                if (!policy.allowedDepartments.includes(student.department)) {
                    eligibilityResult.isEligible = false;
                    eligibilityResult.reasons.push(`Your department (${student.department}) is not eligible`);
                }
            }

            // Check year restrictions
            if (policy.allowedYears.length > 0) {
                if (!policy.allowedYears.includes(student.year)) {
                    eligibilityResult.isEligible = false;
                    eligibilityResult.reasons.push(`Your year (${student.year}) is not eligible`);
                }
            }
        }

        // Check drive-specific eligibility
        if (student.cgpa < drive.minCGPA) {
            eligibilityResult.isEligible = false;
            eligibilityResult.reasons.push(`Drive requires minimum CGPA: ${drive.minCGPA}`);
        }

        if (drive.allowedDepartments.length > 0 && !drive.allowedDepartments.includes(student.department)) {
            eligibilityResult.isEligible = false;
            eligibilityResult.reasons.push('Your department is not eligible for this drive');
        }

        if (drive.allowedYears.length > 0 && !drive.allowedYears.includes(student.year)) {
            eligibilityResult.isEligible = false;
            eligibilityResult.reasons.push('Your year is not eligible for this drive');
        }

        if (student.backlogs > drive.maxBacklogs) {
            eligibilityResult.isEligible = false;
            eligibilityResult.reasons.push(`Maximum backlogs for this drive: ${drive.maxBacklogs}`);
        }

        res.json({
            success: true,
            data: eligibilityResult,
        });
    } catch (error) {
        console.error('Check eligibility error:', error);
        res.status(500).json({ success: false, message: 'Failed to check eligibility' });
    }
};
