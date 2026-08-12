import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Setup Cloudinary Storage
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req: any, file: Express.Multer.File) => {
        let folder = 'talentgate/others';

        if (file.fieldname === 'resume') {
            folder = 'talentgate/resumes';
        } else if (file.fieldname === 'document') {
            folder = 'talentgate/documents';
        } else if (file.fieldname === 'logo' || file.fieldname === 'image') {
            folder = 'talentgate/logos';
        }

        return {
            folder: folder,
            resource_type: 'auto', // Important for PDFs (resumes)
            allowed_formats: ['jpg', 'png', 'pdf', 'doc', 'docx'],
        };
    },
});

// Allowed MIME types
const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // docx
];

export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type. Allowed types: JPG, PNG, WEBP, PDF, DOC, DOCX. Got: ${file.mimetype}`));
        }
    }
});
