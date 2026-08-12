import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { getIO } from '../utils/socket';

const connectionString = process.env.DATABASE_URL || 'postgresql://shrey@localhost:5432/placement_hub?schema=public';
const isDev = process.env.NODE_ENV === 'development';

// Optimized connection pooling for serverless (Vercel + Neon)
const pool = new pg.Pool({
    connectionString,
    max: 10, // Reduced from 50 to 10 for serverless safety
    min: 0,  // Reduced from 5 to 0 to prevent idle connection buildup in serverless
    idleTimeoutMillis: 10000, // Close idle connections faster (10s)
    connectionTimeoutMillis: 5000, // Fail fast if can't connect in 5s
});

// PERF-04: Only log connection events in development to avoid log spam at scale
if (isDev) {
    pool.on('connect', () => {
        console.log('New database connection established');
    });

    pool.on('acquire', () => {
        console.log('Database connection acquired from pool');
    });

    pool.on('release', (err) => {
        if (err) {
            console.error('Database connection release error:', err);
        }
    });
}

// Always log errors and removals regardless of environment
pool.on('error', (err) => {
    console.error('Database connection error:', err);
});

const adapter = new PrismaPg(pool);

const basePrisma = new PrismaClient({
    adapter,
    log: isDev ? ['error', 'warn', 'query'] : ['error'],
    // Connection limits are managed by the pg pool, not Prisma
});

const prisma = basePrisma.$extends({
    query: {
        $allModels: {
            async $allOperations({ operation, model, args, query }) {
                const result = await query(args);

                if (['create', 'update', 'createMany', 'updateMany'].includes(operation)) {
                    if (['Notification', 'Message', 'Application'].includes(model as string)) {
                        try {
                            const io = getIO();
                            if (io) {
                                // Extract target user IDs from args.data
                                const userIds = new Set<string>();

                                const extractUserId = (obj: any) => {
                                    if (obj?.userId) userIds.add(obj.userId);
                                    if (obj?.studentId) userIds.add(obj.studentId);
                                    if (obj?.receiverId) userIds.add(obj.receiverId);
                                };

                                const anyArgs = args as any;
                                if (anyArgs && anyArgs.data) {
                                    if (Array.isArray(anyArgs.data)) {
                                        anyArgs.data.forEach(extractUserId);
                                    } else {
                                        extractUserId(anyArgs.data);
                                    }
                                }

                                // Also try extracting from result if single operation
                                if (result && typeof result === 'object' && !Array.isArray(result)) {
                                    extractUserId(result);
                                }

                                // Emit to specific user rooms
                                userIds.forEach(id => {
                                    io.to(`user:${id}`).emit('refresh_badges');
                                });
                            }
                        } catch (e) {
                            // Socket.io might not be initialized yet, ignore
                        }
                    }
                }

                return result;
            }
        }
    }
}) as unknown as typeof basePrisma;

// DB-02: Shutdown handlers are consolidated in index.ts to avoid race conditions

export default prisma;
export { pool };

