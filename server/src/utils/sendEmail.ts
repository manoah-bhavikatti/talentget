import nodemailer from 'nodemailer';
import { config } from '../config';

interface EmailOptions {
    email: string;
    subject: string;
    message: string;
    html?: string;
}

// Create a transporter once and reuse it for better performance
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
    },
    family: 4, // Force IPv4
} as nodemailer.TransportOptions);

export const sendEmail = async (options: EmailOptions): Promise<void> => {
    // 2) Define the email options
    const mailOptions = {
        from: `"Campus Connect" <${config.smtp.user}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html,
    };

    // 3) Actually send the email
    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${options.email}`);
    } catch (error) {
        console.error('Error sending email:', error);
        // We don't throw here to avoid failing the main request if email fails
        // But in production you might want to handle this differently
    }
};
