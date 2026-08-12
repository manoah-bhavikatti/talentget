import { Router } from 'express';

const router = Router();

router.get('/mock-sessions', (req, res) => {
    res.json({
        success: true,
        data: [
            { id: 1, mentor: 'Siddharth (Ex-Google)', topic: 'System Design', date: 'Oct 25, 2024', time: '6:00 PM', status: 'BOOKED', rating: 4.8 },
            { id: 2, mentor: 'Ananya (Microsoft)', topic: 'DSA Brainstorming', date: 'Oct 26, 2024', time: '8:00 PM', status: 'AVAILABLE', rating: 4.9 },
            { id: 3, mentor: 'Karan (Goldman Sachs)', topic: 'HR & Behavioral', date: 'Oct 27, 2024', time: '5:30 PM', status: 'AVAILABLE', rating: 4.7 },
        ]
    });
});

export default router;
