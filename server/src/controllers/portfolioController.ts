import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';

// ============== SKILLS ==============

// Get all skills for student
export const getSkills = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const skills = await prisma.studentSkill.findMany({
            where: { studentId: student.id },
            orderBy: { createdAt: 'desc' },
        });

        res.json({
            success: true,
            data: skills,
        });
    } catch (error) {
        console.error('Get skills error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch skills' });
    }
};

// Add new skill
export const addSkill = async (req: AuthRequest, res: Response): Promise<void> => {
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

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const { name, level, yearsOfExp } = req.body;

        // Check if skill already exists
        const existingSkill = await prisma.studentSkill.findUnique({
            where: { studentId_name: { studentId: student.id, name } },
        });

        if (existingSkill) {
            res.status(400).json({ success: false, message: 'Skill already exists' });
            return;
        }

        const skill = await prisma.studentSkill.create({
            data: {
                studentId: student.id,
                name,
                level: level || 'INTERMEDIATE',
                yearsOfExp: yearsOfExp || null,
            },
        });

        // Also update the skills array in student profile
        await prisma.student.update({
            where: { id: student.id },
            data: {
                skills: { push: name },
            },
        });

        res.status(201).json({
            success: true,
            message: 'Skill added successfully',
            data: skill,
        });
    } catch (error) {
        console.error('Add skill error:', error);
        res.status(500).json({ success: false, message: 'Failed to add skill' });
    }
};

// Update skill
export const updateSkill = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const skill = await prisma.studentSkill.findUnique({ where: { id } });

        if (!skill || skill.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Skill not found' });
            return;
        }

        const { level, yearsOfExp } = req.body;

        const updatedSkill = await prisma.studentSkill.update({
            where: { id },
            data: {
                level: level || undefined,
                yearsOfExp: yearsOfExp !== undefined ? yearsOfExp : undefined,
            },
        });

        res.json({
            success: true,
            message: 'Skill updated successfully',
            data: updatedSkill,
        });
    } catch (error) {
        console.error('Update skill error:', error);
        res.status(500).json({ success: false, message: 'Failed to update skill' });
    }
};

// Delete skill
export const deleteSkill = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const skill = await prisma.studentSkill.findUnique({ where: { id } });

        if (!skill || skill.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Skill not found' });
            return;
        }

        // Remove from skills array
        const updatedSkills = student.skills.filter(s => s !== skill.name);
        await prisma.student.update({
            where: { id: student.id },
            data: { skills: updatedSkills },
        });

        await prisma.studentSkill.delete({ where: { id } });

        res.json({
            success: true,
            message: 'Skill deleted successfully',
        });
    } catch (error) {
        console.error('Delete skill error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete skill' });
    }
};

// ============== CERTIFICATIONS ==============

// Get all certifications
export const getCertifications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const certifications = await prisma.certification.findMany({
            where: { studentId: student.id },
            orderBy: { issueDate: 'desc' },
        });

        res.json({
            success: true,
            data: certifications,
        });
    } catch (error) {
        console.error('Get certifications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch certifications' });
    }
};

// Add certification
export const addCertification = async (req: AuthRequest, res: Response): Promise<void> => {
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

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const {
            title,
            issuingOrg,
            issueDate,
            expiryDate,
            credentialId,
            credentialUrl,
            certificateUrl,
            description,
        } = req.body;

        const certification = await prisma.certification.create({
            data: {
                studentId: student.id,
                title,
                issuingOrg,
                issueDate: issueDate ? new Date(issueDate) : null,
                expiryDate: expiryDate ? new Date(expiryDate) : null,
                credentialId,
                credentialUrl,
                certificateUrl,
                description,
            },
        });

        res.status(201).json({
            success: true,
            message: 'Certification added successfully',
            data: certification,
        });
    } catch (error) {
        console.error('Add certification error:', error);
        res.status(500).json({ success: false, message: 'Failed to add certification' });
    }
};

// Update certification
export const updateCertification = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const certification = await prisma.certification.findUnique({ where: { id } });

        if (!certification || certification.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Certification not found' });
            return;
        }

        const updatedCertification = await prisma.certification.update({
            where: { id },
            data: req.body,
        });

        res.json({
            success: true,
            message: 'Certification updated successfully',
            data: updatedCertification,
        });
    } catch (error) {
        console.error('Update certification error:', error);
        res.status(500).json({ success: false, message: 'Failed to update certification' });
    }
};

// Delete certification
export const deleteCertification = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const certification = await prisma.certification.findUnique({ where: { id } });

        if (!certification || certification.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Certification not found' });
            return;
        }

        await prisma.certification.delete({ where: { id } });

        res.json({
            success: true,
            message: 'Certification deleted successfully',
        });
    } catch (error) {
        console.error('Delete certification error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete certification' });
    }
};

// ============== DOCUMENTS ==============

// Get all documents
export const getDocuments = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const { type, activeOnly = 'true' } = req.query;
        const where: any = { studentId: student.id };

        if (type) {
            where.type = type;
        }

        if (activeOnly === 'true') {
            where.isActive = true;
        }

        const documents = await prisma.document.findMany({
            where,
            orderBy: [{ type: 'asc' }, { uploadedAt: 'desc' }],
        });

        res.json({
            success: true,
            data: documents,
        });
    } catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch documents' });
    }
};

// Upload / Add document
export const addDocument = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const { name, type, fileUrl, fileSize, mimeType, isPrimary } = req.body;

        // If this is a primary resume, unset other primary resumes
        if (isPrimary && type === 'RESUME') {
            await prisma.document.updateMany({
                where: { studentId: student.id, type: 'RESUME', isPrimary: true },
                data: { isPrimary: false },
            });
        }

        // Check for existing document of same type to increment version
        const existingDocs = await prisma.document.findMany({
            where: { studentId: student.id, type, isActive: true },
            orderBy: { version: 'desc' },
        });

        let version = 1;
        if (existingDocs.length > 0 && type === 'RESUME') {
            // Deactivate old versions for resumes
            await prisma.document.updateMany({
                where: { studentId: student.id, type: 'RESUME', isActive: true },
                data: { isActive: false },
            });
            version = existingDocs[0].version + 1;
        }

        const document = await prisma.document.create({
            data: {
                studentId: student.id,
                name,
                type,
                fileUrl,
                fileSize: fileSize || null,
                mimeType: mimeType || null,
                version,
                isActive: true,
                isPrimary: isPrimary || (type === 'RESUME' && existingDocs.length === 0),
            },
        });

        // Update student's resumeUrl if this is primary resume
        if (document.isPrimary && type === 'RESUME') {
            await prisma.student.update({
                where: { id: student.id },
                data: { resumeUrl: fileUrl },
            });
        }

        res.status(201).json({
            success: true,
            message: 'Document uploaded successfully',
            data: document,
        });
    } catch (error) {
        console.error('Add document error:', error);
        res.status(500).json({ success: false, message: 'Failed to upload document' });
    }
};

// Set document as primary (for resumes)
export const setPrimaryDocument = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const document = await prisma.document.findUnique({ where: { id } });

        if (!document || document.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Document not found' });
            return;
        }

        if (document.type !== 'RESUME') {
            res.status(400).json({ success: false, message: 'Only resumes can be set as primary' });
            return;
        }

        // Unset other primary resumes
        await prisma.document.updateMany({
            where: { studentId: student.id, type: 'RESUME', isPrimary: true },
            data: { isPrimary: false },
        });

        // Set this as primary
        await prisma.document.update({
            where: { id },
            data: { isPrimary: true },
        });

        // Update student's resume URL
        await prisma.student.update({
            where: { id: student.id },
            data: { resumeUrl: document.fileUrl },
        });

        res.json({
            success: true,
            message: 'Primary resume updated successfully',
        });
    } catch (error) {
        console.error('Set primary document error:', error);
        res.status(500).json({ success: false, message: 'Failed to update primary document' });
    }
};

// Delete document
export const deleteDocument = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const document = await prisma.document.findUnique({ where: { id } });

        if (!document || document.studentId !== student?.id) {
            res.status(404).json({ success: false, message: 'Document not found' });
            return;
        }

        await prisma.document.delete({ where: { id } });

        // If this was primary resume, update student profile
        if (document.isPrimary && document.type === 'RESUME') {
            // Find another active resume to set as primary
            const otherResume = await prisma.document.findFirst({
                where: { studentId: student.id, type: 'RESUME', isActive: true },
                orderBy: { version: 'desc' },
            });

            await prisma.student.update({
                where: { id: student.id },
                data: { resumeUrl: otherResume?.fileUrl || null },
            });

            if (otherResume) {
                await prisma.document.update({
                    where: { id: otherResume.id },
                    data: { isPrimary: true },
                });
            }
        }

        res.json({
            success: true,
            message: 'Document deleted successfully',
        });
    } catch (error) {
        console.error('Delete document error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete document' });
    }
};

// ============== PORTFOLIO OVERVIEW ==============

// Get complete portfolio for student
export const getPortfolio = async (req: AuthRequest, res: Response): Promise<void> => {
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
                studentSkills: {
                    orderBy: { level: 'desc' },
                },
                certifications: {
                    orderBy: { issueDate: 'desc' },
                },
                documents: {
                    where: { isActive: true },
                    orderBy: { uploadedAt: 'desc' },
                },
            },
        });

        if (!student) {
            res.status(404).json({ success: false, message: 'Student profile not found' });
            return;
        }

        // Calculate profile completeness
        const completeness = calculateProfileCompleteness(student);

        res.json({
            success: true,
            data: {
                profile: {
                    id: student.id,
                    name: student.user.name,
                    email: student.user.email,
                    phone: student.user.phone,
                    avatar: student.user.avatar,
                    rollNumber: student.rollNumber,
                    department: student.department,
                    year: student.year,
                    cgpa: student.cgpa,
                    college: student.college.collegeName,
                    city: student.college.city,
                    linkedinUrl: student.linkedinUrl,
                    githubUrl: student.githubUrl,
                    portfolioUrl: student.portfolioUrl,
                    isPlaced: student.isPlaced,
                },
                skills: student.studentSkills,
                certifications: student.certifications,
                documents: student.documents,
                completeness,
            },
        });
    } catch (error) {
        console.error('Get portfolio error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch portfolio' });
    }
};

// Helper function to calculate profile completeness
function calculateProfileCompleteness(student: any): {
    percentage: number;
    missing: string[];
} {
    const missing: string[] = [];
    let score = 0;
    const total = 10;

    // Basic info (2 points)
    if (student.user.phone) score++;
    else missing.push('Phone number');

    if (student.user.avatar) score++;
    else missing.push('Profile photo');

    // Academic info (2 points)
    if (student.tenthPercent && student.twelfthPercent) score++;
    else missing.push('Academic marks (10th & 12th)');

    if (student.cgpa > 0) score++;

    // Professional links (2 points)
    if (student.linkedinUrl) score++;
    else missing.push('LinkedIn profile');

    if (student.githubUrl || student.portfolioUrl) score++;
    else missing.push('GitHub or Portfolio');

    // Skills (2 points)
    if (student.studentSkills.length >= 3) score += 2;
    else if (student.studentSkills.length >= 1) score++;
    else missing.push('At least 3 skills');

    // Resume (1 point)
    const hasResume = student.documents.some((d: any) => d.type === 'RESUME');
    if (hasResume) score++;
    else missing.push('Resume');

    // Certifications (1 point)
    if (student.certifications.length >= 1) score++;
    else missing.push('At least 1 certification');

    return {
        percentage: Math.round((score / total) * 100),
        missing,
    };
}
