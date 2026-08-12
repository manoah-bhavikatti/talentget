import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import prisma from '../config/database';

export type UserRole = 'STUDENT' | 'COLLEGE' | 'COMPANY' | 'ALUMNI' | 'ADMIN';

const AUTH_CACHE_TTL_MS = 30_000;
const authCache = new Map<string, { user: { id: string; email: string; role: UserRole }; expiry: number }>();

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: UserRole;
    };
}

export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'No token provided' });
            return;
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, config.jwt.secret) as {
            id: string;
            email: string;
            role: UserRole;
        };

        const cached = authCache.get(decoded.id);
        if (cached && cached.expiry > Date.now()) {
            req.user = cached.user;
            next();
            return;
        }

        // Verify user exists and is active
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, email: true, role: true, isActive: true },
        });

        if (!user || !user.isActive) {
            res.status(401).json({ message: 'User not found or inactive' });
            return;
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role as UserRole,
        };

        authCache.set(decoded.id, {
            user: req.user,
            expiry: Date.now() + AUTH_CACHE_TTL_MS,
        });

        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// Role-based authorization middleware
export const authorize = (...roles: UserRole[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ message: 'Not authenticated' });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({ message: 'Not authorized to access this resource' });
            return;
        }

        next();
    };
};
