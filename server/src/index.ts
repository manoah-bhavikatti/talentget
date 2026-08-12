import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import routes from './routes';
import { errorHandler, notFound } from './middleware/errorHandler';
import prisma from './config/database';
import { pool } from './config/database';
import bcrypt from 'bcryptjs';
import cron from 'node-cron';
import { refreshAllStudentStats } from './controllers/codingStatsController';
import http from 'http';
import { initSocket } from './utils/socket';

const app = express();
const server = http.createServer(app);
initSocket(server);

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        const allowedOrigins = [
            config.frontend.url,
            'http://localhost:5173'
        ];

        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
}));

// Gzip compression — reduces response size by ~10x
app.use(compression());

// Rate limiting — prevent API abuse (100 requests per minute per IP)
const limiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Increased body size for CSV imports
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static Files
import path from 'path';
import { tenantHandler } from './middleware/tenant';
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use(tenantHandler); // Identity the college before processing any route

// Health check endpoint (used by keep-alive cron and external monitors)
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

app.use('/api', routes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        // Test database connection
        await prisma.$connect();
        console.log('✅ Database connected successfully');


        // Seed Admin on startup (Inline Logic)
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (adminEmail && adminPassword) {
            const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

            if (!existingAdmin) {
                const hashedPassword = await bcrypt.hash(adminPassword, 12);
                await prisma.user.create({
                    data: {
                        email: adminEmail,
                        password: hashedPassword,
                        name: 'Super Admin',
                        role: 'ADMIN',
                        isVerified: true
                    }
                });
                console.log(`✅ Admin user created: ${adminEmail}`);
            }
        }

        if (process.env.VERCEL !== '1') {
            server.listen(config.port, () => {
                console.log(`🚀 Server running on http://localhost:${config.port}`);
                console.log(`📚 API available at http://localhost:${config.port}/api`);
                console.log(`🔧 Environment: ${config.nodeEnv}`);
            });
        }

        // Weekly cron — every Sunday at midnight: refresh all student LeetCode + GitHub stats
        cron.schedule('0 0 * * 0', () => {
            refreshAllStudentStats();
        }, { timezone: 'Asia/Kolkata' });
        console.log('🕐 Weekly coding stats refresh cron job scheduled (every Sunday 12:00 AM IST)');

        // Keep-alive cron to prevent Render free-tier from sleeping (pings every 14 mins)
        if (process.env.NODE_ENV === 'production') {
            const selfUrl = 'https://talentgate.onrender.com/api/health';
            cron.schedule('*/14 * * * *', () => {
                fetch(selfUrl)
                    .then(() => console.log('⚡ Keep-alive ping sent successfully'))
                    .catch((err) => console.error('Keep-alive ping failed:', err.message));
            });
            console.log('⚡ Keep-alive self-ping scheduled (every 14 minutes)');
        }
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// DB-02: Consolidated graceful shutdown (single handler for both Prisma and pg pool)
const shutdown = async (signal: string) => {
    console.log(`\n🛑 ${signal} received, shutting down gracefully...`);
    try {
        await prisma.$disconnect();
        await pool.end();
        console.log('✅ Database connections closed');
    } catch (err) {
        console.error('Error during shutdown:', err);
    }
    process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();

export default app;
