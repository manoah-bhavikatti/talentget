import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import prisma from '../config/database';
import { config } from '../config';
import { AuthRequest } from '../middleware/auth';
import { sendEmail } from '../utils/sendEmail';
import { TenantRequest } from '../middleware/tenant';
import { escapeHtml } from '../utils/sanitize';

export const getCollegeInfoBySlug = async (req: Request, res: Response): Promise<void> => {
    try {
        const slug = req.params.slug as string;
        const college = await prisma.college.findFirst({
            where: {
                slug: {
                    equals: slug,
                    mode: 'insensitive'
                }
            },
            select: { id: true, collegeName: true, university: true, logoUrl: true }
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College not found' });
            return;
        }

        res.json({ success: true, data: college });
    } catch (error) {
        console.error('Fetch college info error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

type UserRole = 'STUDENT' | 'COLLEGE' | 'COMPANY' | 'ALUMNI' | 'ADMIN';

// Generate JWT Token
const generateToken = (userId: string, email: string, role: string): string => {
    return jwt.sign(
        { id: userId, email, role },
        config.jwt.secret,
        { expiresIn: '7d' } as jwt.SignOptions
    );
};

// Request Access (For Colleges)
export const requestAccess = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, phone, collegeName, location, website } = req.body;

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'Email already registered' });
            return;
        }

        // Send Email to Admin (You) - Background
        const adminEmail = process.env.SMTP_USER || 'shreykoli04@gmail.com';

        const adminMessage = `
            New College Access Request:
            
            College Name: ${collegeName}
            TPO Name: ${name}
            Email: ${email}
            Phone: ${phone}
            Location: ${location}
            Website: ${website || 'N/A'}
            
            Please review this request and contact the college for payment/verification.
        `;

        // SEC-06: Sanitize user inputs before interpolating into HTML
        const adminHtml = `
            <h2>🚀 New College Access Request</h2>
            <p><strong>College Name:</strong> ${escapeHtml(collegeName)}</p>
            <p><strong>TPO Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
            <p><strong>Location:</strong> ${escapeHtml(location)}</p>
            <p><strong>Website:</strong> ${escapeHtml(website) || 'N/A'}</p>
            <br>
            <p>Please contact them for payment confirmation and account setup.</p>
        `;

        // Don't await email sending to avoid blocking response
        sendEmail({
            email: adminEmail,
            subject: `New College Request: ${collegeName}`,
            message: adminMessage,
            html: adminHtml,
        }).catch(err => console.error('Failed to send admin email:', err));

        // Optional: Send acknowledgement to College - Background
        const collegeHtml = `
            <h2>Request Received!</h2>
            <p>Dear ${escapeHtml(name)},</p>
            <p>Thank you for your interest in TalentGate. We have received your access request for <strong>${escapeHtml(collegeName)}</strong>.</p>
            <p>Our team will review your details and contact you shortly regarding the onboarding process and subscription plans.</p>
            <br>
            <p>Best Regards,</p>
            <p>TalentGate Team</p>
        `;

        sendEmail({
            email: email,
            subject: 'Access Request Received - TalentGate',
            message: `Dear ${name}, We have received your request for ${collegeName}. Our team will contact you shortly.`,
            html: collegeHtml,
        }).catch(err => console.error('Failed to send college email:', err));

        res.status(200).json({
            success: true,
            message: 'Access request sent successfully. We will contact you soon.',
        });

    } catch (error) {
        console.error('Request access error:', error);
        res.status(500).json({ success: false, message: 'Failed to submit request' });
    }
};

// Register User
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ success: false, errors: errors.array() });
            return;
        }

        const { email, password, name, phone, role, ...profileData } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'Email already registered' });
            return;
        }

        // Check for invite code (auto-verification and domain validation)
        let isAutoVerified = false;
        if (profileData.code) {
            const referringCollege = await prisma.college.findUnique({
                where: { inviteCode: profileData.code }
            });
            if (referringCollege) {
                // If it's a student, check for domain restriction
                if (role === 'STUDENT') {
                    const domains = (referringCollege as any).allowedDomains || [];
                    if (domains.length > 0) {
                        const emailDomain = email.split('@')[1]?.toLowerCase();
                        const isDomainAllowed = domains.some((d: string) => 
                            emailDomain === d.toLowerCase() || emailDomain.endsWith(`.${d.toLowerCase()}`)
                        );

                        if (!isDomainAllowed) {
                            res.status(400).json({
                                success: false,
                                message: `This invite link is only valid for emails from: ${domains.join(', ')}`
                            });
                            return;
                        }
                    }
                }
                isAutoVerified = true;
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user with role-specific profile
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,
                role: role as UserRole,
                isVerified: (role === 'COLLEGE' || role === 'COMPANY') ? false : (role === 'ALUMNI' ? true : isAutoVerified),
            },
        });

        // Create role-specific profile
        // Create role-specific profile
        if (role === 'STUDENT') {
            let collegeId = profileData.collegeId;

            // If college ID is missing but name is provided, try to find it
            if (!collegeId && profileData.college) {
                const college = await prisma.college.findFirst({
                    where: {
                        collegeName: {
                            equals: profileData.college,
                            mode: 'insensitive' // Case-insensitive search
                        }
                    }
                });

                if (college) {
                    collegeId = college.id;
                } else {
                    // Start transaction to delete user and fail
                    await prisma.user.delete({ where: { id: user.id } });
                    res.status(400).json({ success: false, message: 'College not found. Please ensure your college is registered.' });
                    return;
                }
            }

            if (collegeId) {
                await prisma.student.create({
                    data: {
                        userId: user.id,
                        collegeId: collegeId,
                        rollNumber: profileData.rollNumber || '',
                        department: profileData.department || '',
                        year: typeof profileData.year === 'string' ? parseInt(profileData.year) : (profileData.year || 4),
                        cgpa: typeof profileData.cgpa === 'string' ? parseFloat(profileData.cgpa) : (profileData.cgpa || 0),
                        tenthPercent: profileData.tenthPercent ? parseFloat(profileData.tenthPercent) : null,
                        twelfthPercent: profileData.twelfthPercent ? parseFloat(profileData.twelfthPercent) : null,
                        skills: profileData.skills || [],
                    },
                });

                // If manual registration (not auto-verified), notify TPO
                if (!isAutoVerified) {
                    const college = await prisma.college.findUnique({
                        where: { id: collegeId },
                        select: { userId: true }
                    });

                    if (college) {
                        await (prisma.notification as any).create({
                            data: {
                                userId: college.userId,
                                title: 'New Student Approval Request',
                                message: `${name} has registered and is waiting for your approval.`,
                                type: 'INFO',
                                metadata: {
                                    type: 'STUDENT_APPROVAL',
                                    studentId: user.id,
                                    studentName: name
                                }
                            }
                        });
                    }
                }
            }
        } else if (role === 'COLLEGE') {
            // Generate a unique 6-char alphanumeric invite code
            const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();

            await prisma.college.create({
                data: {
                    userId: user.id,
                    collegeName: profileData.collegeName || name,
                    city: profileData.city,
                    state: profileData.state,
                    tpoName: profileData.tpoName,
                    tpoEmail: profileData.tpoEmail || email,
                    inviteCode: inviteCode,
                },
            });
        } else if (role === 'COMPANY') {
            let referredByCollegeId = null;

            // Check for invite code
            if (profileData.code) {
                const referringCollege = await prisma.college.findUnique({
                    where: { inviteCode: profileData.code }
                });
                if (referringCollege) {
                    referredByCollegeId = referringCollege.id;
                }
            }

            const newCompany = await prisma.company.create({
                data: {
                    userId: user.id,
                    companyName: profileData.companyName || name,
                    industry: profileData.industry,
                    website: profileData.website,
                    hrName: profileData.hrName,
                    hrEmail: profileData.hrEmail || email,
                    referredByCollegeId: referredByCollegeId,
                },
            });

            // If referred, create an ACCEPTED invite entry
            if (referredByCollegeId) {
                await prisma.companyInvite.create({
                    data: {
                        companyId: newCompany.id,
                        collegeId: referredByCollegeId,
                        status: 'ACCEPTED',
                        message: 'Registered via referral link'
                    }
                });
            }
        } else if (role === 'ALUMNI') {
            let collegeId = profileData.collegeId;

            if (!collegeId && profileData.code) {
                const referringCollege = await prisma.college.findUnique({
                    where: { inviteCode: profileData.code }
                });
                if (referringCollege) collegeId = referringCollege.id;
            }

            if (!collegeId && profileData.college) {
                const college = await prisma.college.findFirst({
                    where: { collegeName: { equals: profileData.college, mode: 'insensitive' } }
                });
                if (college) collegeId = college.id;
            }

            if (collegeId) {
                await prisma.alumni.create({
                    data: {
                        userId: user.id,
                        collegeId,
                        company: profileData.companyName || '',
                        designation: profileData.designation || '',
                        batchYear: parseInt(profileData.batchYear) || new Date().getFullYear(),
                        department: profileData.department || '',
                        linkedinUrl: profileData.linkedinUrl || '',
                    },
                });
            } else {
                await prisma.user.delete({ where: { id: user.id } });
                res.status(400).json({ success: false, message: 'College not found. Please use a valid alumni invite link.' });
                return;
            }
        }

        // Generate token
        const token = generateToken(user.id, user.email, user.role);

        // Send welcome email (Background task - don't await)
        sendEmail({
            email: user.email,
            subject: 'Welcome to TalentGate',
            message: `Hi ${user.name},\n\nWelcome to TalentGate! We are excited to have you on board.\n\nBest regards,\nTalentGate Team`,
            html: `<h1>Welcome to TalentGate!</h1><p>Hi ${user.name},</p><p>We are excited to have you on board.</p><br><p>Best regards,</p><p>TalentGate Team</p>`
        }).catch(err => console.error('Background email failed:', err));

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
};

// Login User
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ success: false, errors: errors.array() });
            return;
        }

        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        // MIN-04: Removed PII logging — don't log emails in production

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: {
                student: {
                    include: {
                        college: {
                            include: { user: true }
                        }
                    },
                },
                college: true,
                company: true,
                alumni: { include: { college: { select: { collegeName: true } } } },
            },
        });

        if (!user) {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
            return;
        }

        // Check if user belongs to this tenant/college
        const tenantReq = req as TenantRequest;
        if (tenantReq.collegeId) {
            if (user.role === 'STUDENT' && user.student?.collegeId !== tenantReq.collegeId) {
                res.status(403).json({ success: false, message: 'Your account belongs to another college portal.' });
                return;
            }
            if (user.role === 'COLLEGE' && user.college?.id !== tenantReq.collegeId) {
                res.status(403).json({ success: false, message: 'Your staff account belongs to another college portal.' });
                return;
            }
        }

        // Check if user is active
        if (!user.isActive) {
            res.status(401).json({ success: false, message: 'Account is deactivated' });
            return;
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
            return;
        }

        // Check if College is approved
        if (user.role === 'COLLEGE' && !user.isVerified) {
            res.status(403).json({
                success: false,
                message: 'Your college account is pending approval. Please contact Admin.'
            });
            return;
        }

        // Check if Student is approved
        if (user.role === 'STUDENT' && !user.isVerified) {
            res.status(403).json({
                success: false,
                message: 'Your student account is pending approval from your college TPO.'
            });
            return;
        }

        // Check if Student's College is approved
        if (user.role === 'STUDENT') {
            const collegeUser = user.student?.college?.user;
            if (collegeUser && !collegeUser.isVerified) {
                res.status(403).json({
                    success: false,
                    message: 'Your college is not yet approved by the platform. Please contact your TPO.'
                });
                return;
            }
        }

        // Generate token
        const token = generateToken(user.id, user.email, user.role);

        // Get profile based on role
        let profile = null;
        if (user.role === 'STUDENT') profile = user.student;
        else if (user.role === 'COLLEGE') {
            profile = user.college;
            // Auto-generate invite code if missing
            if (profile && !profile.inviteCode) {
                const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
                const updatedCollege = await prisma.college.update({
                    where: { id: profile.id },
                    data: { inviteCode }
                });
                profile = updatedCollege;
            }
        }
        else if (user.role === 'COMPANY') profile = user.company;
        else if (user.role === 'ALUMNI') profile = user.alumni;

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    avatar: user.avatar,
                    profile,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};

// Get Current User
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                avatar: true,
                role: true,
                isVerified: true,
                createdAt: true,
                student: {
                    include: { college: { select: { collegeName: true, logoUrl: true } } },
                },
                college: true,
                company: true,
                alumni: { include: { college: { select: { collegeName: true, logoUrl: true } } } },
            },
        });

        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        // Get profile based on role
        let profile = null;
        if (user.role === 'STUDENT') profile = user.student;
        else if (user.role === 'COLLEGE') {
            profile = user.college;
            // Auto-generate invite code if missing
            if (profile && !profile.inviteCode) {
                const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
                const updatedCollege = await prisma.college.update({
                    where: { id: profile.id },
                    data: { inviteCode }
                });
                profile = updatedCollege;
            }
        }
        else if (user.role === 'COMPANY') profile = user.company;
        else if (user.role === 'ALUMNI') profile = user.alumni;

        res.json({
            success: true,
            data: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                avatar: user.avatar,
                role: user.role,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                profile,
            },
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ success: false, message: 'Failed to get user' });
    }
};

// Change Password
export const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const { currentPassword, newPassword } = req.body;

        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            res.status(400).json({ success: false, message: 'Current password is incorrect' });
            return;
        }

        // AUTH-01: Validate new password strength
        if (!newPassword || newPassword.length < 8) {
            res.status(400).json({ success: false, message: 'New password must be at least 8 characters long' });
            return;
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update password
        await prisma.user.update({
            where: { id: req.user.id },
            data: { password: hashedPassword },
        });

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, message: 'Failed to change password' });
    }
};

// Demo Login (for testing) — AUTH-04: Disabled in production
export const demoLogin = async (req: Request, res: Response): Promise<void> => {
    try {
        if (config.nodeEnv === 'production') {
            res.status(403).json({ success: false, message: 'Demo login is disabled in production' });
            return;
        }

        const { role } = req.body;

        // Create or find demo user
        const email = `demo_${role.toLowerCase()}@placementhub.in`;

        let user = await prisma.user.findUnique({
            where: { email },
            include: {
                student: { include: { college: true } },
                college: true,
                company: true,
            },
        });

        if (!user) {
            // Create demo user
            const hashedPassword = await bcrypt.hash('demo123', 12);

            user = await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    name: `Demo ${role.charAt(0) + role.slice(1).toLowerCase()}`,
                    role: role as UserRole,
                    isVerified: true,
                },
                include: {
                    student: { include: { college: true } },
                    college: true,
                    company: true,
                },
            });

            // Create role-specific profile for demo users
            if (role === 'COLLEGE') {
                const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
                await prisma.college.create({
                    data: {
                        userId: user.id,
                        collegeName: 'Demo Engineering College',
                        city: 'Delhi',
                        state: 'Delhi',
                        totalStudents: 500,
                        inviteCode: inviteCode,
                    },
                });
            } else if (role === 'COMPANY') {
                await prisma.company.create({
                    data: {
                        userId: user.id,
                        companyName: 'Demo Tech Company',
                        industry: 'Information Technology',
                        headquarters: 'Bangalore',
                    },
                });
            }
        } else {
            // Fix existing demo colleges missing invite codes
            if (role === 'COLLEGE' && user.college && !user.college.inviteCode) {
                const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
                const updatedCollege = await prisma.college.update({
                    where: { id: user.college.id },
                    data: { inviteCode }
                });
                user.college = updatedCollege;
            }
        }

        const token = generateToken(user.id, user.email, user.role);

        // Get profile based on role
        let profile = null;
        if (user.role === 'STUDENT') profile = user.student;
        else if (user.role === 'COLLEGE') profile = user.college;
        else if (user.role === 'COMPANY') profile = user.company;

        res.json({
            success: true,
            message: 'Demo login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    avatar: user.avatar,
                    profile,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Demo login error:', error);
        res.status(500).json({ success: false, message: 'Demo login failed' });
    }
};

// Forgot Password
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // AUTH-03: Don't reveal whether the email exists — always return success
            res.json({ success: true, message: 'If an account with that email exists, a reset link has been sent.' });
            return;
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        const resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Update user
        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken,
                resetPasswordExpires,
            },
        });

        // Create reset URL
        const resetUrl = `${config.frontend.url}/reset-password/${resetToken}`;

        // Send email
        const message = `Forgot your password? Reset it here: ${resetUrl}. \nIf you didn't forget your password, please ignore this email!`;
        const html = `
            <h1>Password Reset Request</h1>
            <p>You requested a password reset. Please click the link below to reset your password:</p>
            <a href="${resetUrl}" target="_blank">Reset Password</a>
            <p>This link is valid for 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset Token (Valid for 10 min)',
                message,
                html,
            });

            res.json({ success: true, message: 'Token sent to email!' });
        } catch (err) {
            // Reset fields on user if email fails
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    resetPasswordToken: null,
                    resetPasswordExpires: null,
                },
            });

            res.status(500).json({ success: false, message: 'There was an error sending the email. Try again later!' });
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ success: false, message: 'Failed to process forgot password' });
    }
};

// Reset Password
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const token = req.params.token as string;
        const { password } = req.body;

        // Hash the token from params to compare with DB
        const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await prisma.user.findFirst({
            where: {
                resetPasswordToken,
                resetPasswordExpires: { gt: new Date() },
            },
        });

        if (!user) {
            res.status(400).json({ success: false, message: 'Token is invalid or has expired' });
            return;
        }

        // AUTH-02: Validate new password strength
        if (!password || password.length < 8) {
            res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
            return;
        }

        // Set new password
        const hashedPassword = await bcrypt.hash(password, 12);
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpires: null,
            },
        });

        res.json({ success: true, message: 'Password has been reset successfully!' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ success: false, message: 'Failed to reset password' });
    }
};

// Verify Invite Code
export const verifyInvite = async (req: Request, res: Response): Promise<void> => {
    try {
        const { code } = req.params;

        const college = await prisma.college.findUnique({
            where: { inviteCode: code as string },
            select: {
                id: true,
                collegeName: true,
                collegeCode: true
            }
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'Invalid invite code' });
            return;
        }

        res.json({
            success: true,
            data: college
        });
    } catch (error) {
        console.error('Verify invite error:', error);
        res.status(500).json({ success: false, message: 'Failed to verify invite code' });
    }
};
