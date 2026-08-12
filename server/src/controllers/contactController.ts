import { Request, Response } from 'express';
import prisma from '../config/database';

export const submitContactForm = async (req: Request, res: Response) => {
    try {
        const { name, email, phone, type, subject, message } = req.body;

        // Validate required fields
        if (!name || !email || !subject || !message) {
            res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
            return;
        }

        // Create contact submission in database
        const contactSubmission = await prisma.contactSubmission.create({
            data: {
                name,
                email,
                phone: phone || null,
                type: type || null,
                subject,
                message,
                status: 'PENDING'
            }
        });

        res.status(201).json({
            success: true,
            message: 'Thank you for contacting us! We will get back to you within 24 hours.',
            data: contactSubmission
        });
        return;
    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit contact form. Please try again later.'
        });
        return;
    }
};

export const getAllContactSubmissions = async (req: Request, res: Response) => {
    try {
        const { status } = req.query;

        const where = status ? { status: status as string } : {};

        const submissions = await prisma.contactSubmission.findMany({
            where,
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({
            success: true,
            data: submissions
        });
        return;
    } catch (error) {
        console.error('Error fetching contact submissions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contact submissions'
        });
        return;
    }
};

export const updateContactSubmissionStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const submission = await prisma.contactSubmission.update({
            where: { id: id as string },
            data: { status: status as string }
        });

        res.status(200).json({
            success: true,
            message: 'Status updated successfully',
            data: submission
        });
        return;
    } catch (error) {
        console.error('Error updating contact submission:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update status'
        });
        return;
    }
};
