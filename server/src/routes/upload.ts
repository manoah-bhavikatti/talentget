import { Router } from 'express';
import { upload } from '../middleware/upload';

const router = Router();

// Resume Upload
router.post('/resume', upload.single('resume'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    // Cloudinary path is the full URL
    res.json({
        success: true,
        url: req.file.path,
        data: {
            url: req.file.path,
            filename: req.file.filename,
            originalName: req.file.originalname
        }
    });
});

// Document Upload
router.post('/document', upload.single('document'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    res.json({
        success: true,
        url: req.file.path,
        data: {
            url: req.file.path,
            filename: req.file.filename,
            originalName: req.file.originalname
        }
    });
});

// General Image/Logo Upload
router.post('/image', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    res.json({
        success: true,
        url: req.file.path,
        data: {
            url: req.file.path,
            filename: req.file.filename,
            originalName: req.file.originalname
        }
    });
});

export default router;
