import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { encrypt, decrypt, maskApiKey } from '../services/encryption.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

const apiKeySchema = z.object({
  provider: z.enum(['openai', 'gemini', 'replicate', 'elevenlabs']),
  key: z.string().min(1),
});

// Get API keys (masked)
router.get('/api-keys', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const apiKeys = await prisma.apiKey.findMany({
      where: { userId: req.userId },
      select: {
        id: true,
        provider: true,
        key: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: apiKeys.map((key) => ({
        id: key.id,
        provider: key.provider,
        maskedKey: maskApiKey(decrypt(key.key)),
        createdAt: key.createdAt.toISOString(),
        updatedAt: key.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Add or update API key
router.post('/api-keys', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { provider, key } = apiKeySchema.parse(req.body);

    // Encrypt the key
    const encryptedKey = encrypt(key);

    // Upsert the key
    const apiKey = await prisma.apiKey.upsert({
      where: {
        provider_userId: {
          provider,
          userId: req.userId!,
        },
      },
      update: {
        key: encryptedKey,
      },
      create: {
        provider,
        key: encryptedKey,
        userId: req.userId!,
      },
    });

    res.json({
      success: true,
      data: {
        id: apiKey.id,
        provider: apiKey.provider,
        maskedKey: maskApiKey(key),
        createdAt: apiKey.createdAt.toISOString(),
        updatedAt: apiKey.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete API key
router.delete('/api-keys/:provider', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const provider = req.params.provider;

    // Check if key exists
    const existing = await prisma.apiKey.findFirst({
      where: {
        provider,
        userId: req.userId,
      },
    });

    if (!existing) {
      throw new AppError('API key not found', 404);
    }

    await prisma.apiKey.delete({
      where: { id: existing.id },
    });

    res.json({
      success: true,
      message: 'API key deleted',
    });
  } catch (error) {
    next(error);
  }
});

// Helper function to get decrypted API key
export async function getApiKey(userId: string, provider: string): Promise<string | null> {
  const apiKey = await prisma.apiKey.findFirst({
    where: { userId, provider },
  });

  if (!apiKey) return null;

  return decrypt(apiKey.key);
}

export default router;
