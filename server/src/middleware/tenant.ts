import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { hybridCache } from '../utils/cache';

export interface TenantRequest extends Request {
    collegeId?: string;
    collegeSlug?: string;
}

/**
 * Middleware to identify the college (tenant) from the request URL or headers.
 * Uses in-memory cache to avoid DB query on every request.
 */
export const tenantHandler = async (req: TenantRequest, res: Response, next: NextFunction) => {
    try {
        // 1. Check for custom header first
        let slug = req.headers['x-college-slug'] as string;

        // 2. Extract subdomain if not provided in header
        if (!slug) {
            const host = req.headers.host || '';
            const parts = host.split('.');

            if (host.includes('localhost')) {
                if (parts.length >= 2) {
                    slug = parts[0];
                }
            } else {
                if (parts.length >= 3) {
                    slug = parts[0];
                }
            }
        }

        // Basic ignore list for system-level subdomains
        const reservedSubdomains = ['www', 'api', 'admin', 'app'];
        if (slug && reservedSubdomains.includes(slug.toLowerCase())) {
            slug = undefined;
        }

        if (slug) {
            const cacheKey = `tenant:${slug.toLowerCase()}`;

            // Check cache first
            const cached = await hybridCache.get<any>(cacheKey);

            let college: { id: string; slug: string | null } | undefined;

            if (cached) {
                college = cached;
            } else {
                // Cache miss — query DB and cache for 5 minutes
                college = await prisma.college.findFirst({
                    where: {
                        slug: {
                            equals: slug,
                            mode: 'insensitive'
                        }
                    },
                    select: { id: true, slug: true }
                }) as { id: string; slug: string | null } | undefined;

                if (college) {
                    await hybridCache.set(cacheKey, college, 300); // Cache 5 minutes
                }
            }

            if (college) {
                req.collegeId = college.id;
                req.collegeSlug = college.slug || undefined;
            }
        }

        next();
    } catch (error) {
        console.error('❌ Tenant Identification Error:', error);
        next();
    }
};
