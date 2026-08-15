import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/wav',
      'audio/ogg',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

// All routes require authentication
router.use(authMiddleware);

// Upload file
router.post('/upload', upload.single('file'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }

    const file = req.file;
    const type = file.mimetype.startsWith('image/')
      ? 'image'
      : file.mimetype.startsWith('video/')
      ? 'video'
      : 'audio';

    // Save file record to database
    const generatedFile = await prisma.generatedFile.create({
      data: {
        type,
        path: file.filename,
        fileName: file.originalname,
        size: file.size,
        userId: req.userId!,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        id: generatedFile.id,
        url: `/api/files/${generatedFile.id}`,
        type: generatedFile.type,
        fileName: generatedFile.fileName,
        size: generatedFile.size,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get file
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const file = await prisma.generatedFile.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    const filePath = path.join(uploadsDir, file.path);

    if (!fs.existsSync(filePath)) {
      throw new AppError('File not found on disk', 404);
    }

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

// Delete file
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const file = await prisma.generatedFile.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    // Delete from disk
    const filePath = path.join(uploadsDir, file.path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.generatedFile.delete({
      where: { id: file.id },
    });

    res.json({
      success: true,
      message: 'File deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
