import dotenv from 'dotenv';
dotenv.config();

// SEC-02: Validate critical secrets at startup
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('FATAL: JWT_SECRET must be set and at least 32 characters in production. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"');
    }
    console.warn('⚠️  WARNING: JWT_SECRET is missing or weak. Set a strong secret before deploying to production.');
}

export const config = {
    port: parseInt(process.env.PORT || '5001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',

    jwt: {
        secret: jwtSecret || 'dev-only-fallback-not-for-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    frontend: {
        url: process.env.FRONTEND_URL || 'http://localhost:8080',
    },

    smtp: {
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
};

