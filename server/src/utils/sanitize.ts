/**
 * Sanitization utilities to prevent XSS and injection attacks.
 */

/**
 * Escapes HTML special characters to prevent XSS in email templates.
 * Converts &, <, >, ", ' to their HTML entity equivalents.
 */
export const escapeHtml = (str: string | null | undefined): string => {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

/**
 * Sanitizes an object's string values (shallow) for safe HTML interpolation.
 */
export const sanitizeForHtml = <T extends Record<string, any>>(obj: T): T => {
    const sanitized = { ...obj };
    for (const key of Object.keys(sanitized)) {
        if (typeof sanitized[key] === 'string') {
            (sanitized as any)[key] = escapeHtml(sanitized[key]);
        }
    }
    return sanitized;
};
