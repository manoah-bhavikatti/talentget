import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import Razorpay from 'razorpay';
import crypto from 'crypto';

// SEC-07: Fail-safe Razorpay initialization — never use dummy secrets
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const isPaymentConfigured = !!(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);

if (!isPaymentConfigured) {
    console.warn('⚠️  Razorpay keys not configured. Payment endpoints will return errors.');
}

const razorpay = isPaymentConfigured
    ? new Razorpay({ key_id: RAZORPAY_KEY_ID!, key_secret: RAZORPAY_KEY_SECRET! })
    : null;

// Create Order
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        if (!razorpay) {
            res.status(503).json({ success: false, message: 'Payment system is not configured. Please contact support.' });
            return;
        }

        const { amount, currency = 'INR', purpose } = req.body;

        const options = {
            amount: amount * 100, // amount in smallest currency unit
            currency,
            receipt: `order_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        // Create pending payment record
        await prisma.payment.create({
            data: {
                amount: amount,
                currency,
                orderId: order.id,
                status: 'PENDING',
                userId: req.user.id,
                purpose: purpose || 'GENERAL',
            },
        });

        res.json({
            success: true,
            order,
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ success: false, message: 'Failed to create payment order' });
    }
};

// Verify Payment
export const verifyPayment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!RAZORPAY_KEY_SECRET) {
            res.status(503).json({ success: false, message: 'Payment system is not configured. Please contact support.' });
            return;
        }

        const generated_signature = crypto
            .createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        if (generated_signature === razorpay_signature) {
            // Update payment record
            await prisma.payment.updateMany({
                where: { orderId: razorpay_order_id },
                data: {
                    status: 'COMPLETED',
                    paymentId: razorpay_payment_id,
                    signature: razorpay_signature,
                },
            });

            res.json({ success: true, message: 'Payment verified successfully' });
        } else {
            // Update payment record as failed
            await prisma.payment.updateMany({
                where: { orderId: razorpay_order_id },
                data: { status: 'FAILED' },
            });

            res.status(400).json({ success: false, message: 'Invalid signature' });
        }
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ success: false, message: 'Payment verification failed' });
    }
};

// Get My Payments
export const getMyPayments = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const payments = await prisma.payment.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: payments });
    } catch (error) {
        console.error('Get payments error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch payments' });
    }
};
