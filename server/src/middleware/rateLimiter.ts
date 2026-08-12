import rateLimit from 'express-rate-limit';

// General API rate limiter (applied in index.ts)
// 100 requests per minute

// Strict rate limiter for authentication routes (login, register, forgot password)
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per `window` (here, per 15 minutes)
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts, please try again after 15 minutes.' },
});

// Strict rate limiter for contact form submissions
export const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // Limit each IP to 5 requests per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many contact requests sent, please try again later.' },
});
